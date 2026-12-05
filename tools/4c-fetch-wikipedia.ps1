# Step 4c: read English Wikipedia for every player, 50 players per request, one request at a time.
#   - page views over the last 60 days: the fame ranking used for the daily-answer difficulties
#   - the infobox: current club (Wikipedia is updated much faster than Wikidata after transfers), still playing or retired, position
# Then resolve each infobox club link to its Wikidata team, and fetch any team the earlier steps did not have.
# Output: tools/cache/wp_NNNN.json (per 1,000 players), tools/cache/wp_clubs.json, tools/cache/teams_9NNN.json
# Safe to stop and rerun: finished chunks are kept, and a chunk is only written once every request in it succeeded.
param([int]$Chunk = 1000, [double]$Pause = 1.0)
. "$PSScriptRoot\wd.ps1"
$cache = Join-Path $PSScriptRoot 'cache'
$UA = 'PulsePlay-dataset-builder/1.0'

function Invoke-Wiki($params) {
  $u = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&maxlag=5&' + $params
  for ($k = 0; $k -lt 12; $k++) {
    try {
      $r = Invoke-WebRequest $u -UserAgent $UA -TimeoutSec 60
      $j = $r.Content | ConvertFrom-Json
      if ($j.error.code -eq 'maxlag') { Start-Sleep -Seconds 10; continue }
      Start-Sleep -Seconds $Pause
      return $j
    } catch {
      $code = $_.Exception.Response.StatusCode.value__
      $wait = 30 * ($k + 1); $ra = $_.Exception.Response.Headers.RetryAfter
      if ($ra -and $ra.Delta) { $wait = [Math]::Max($wait, [int]$ra.Delta.TotalSeconds) }
      Write-Host "  HTTP $code, waiting $wait s"; Start-Sleep -Seconds $wait
    }
  }
  throw "Wikipedia API keeps failing"
}
# first link target in an infobox value: "[[A.C. Milan|Milan]]" -> "A.C. Milan"
function Get-Link($v) { if ($v -match '\[\[([^\]|#]+)') { $Matches[1].Trim() } else { $null } }
function Get-Text($v) { ($v -replace '<ref[^>]*/>', '' -replace '(?s)<ref.*?</ref>', '' -replace '\{\{[^}]*\}\}', '' -replace '\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', '$1' -replace '<[^>]+>', '').Trim() }
function Read-Infobox($w) {
  if (-not $w) { return $null }
  $f = @{}
  foreach ($m in [regex]::Matches($w, '(?m)^\s*\|\s*([a-z_]+\d*)\s*=\s*(.*)$')) { $k = $m.Groups[1].Value; if (-not $f.ContainsKey($k)) { $f[$k] = $m.Groups[2].Value } }
  # playing career rows yearsN / clubsN (manager rows are "manageryearsN", so they are not counted).
  # A row with an open range ("2022–") means the player is still at that club; the latest open row wins
  # (an older open row is the parent club while the last row is a finished loan, e.g. Inter then a loan at Spezia).
  $n = 0; $openN = 0
  foreach ($k in $f.Keys) {
    if ($k -match '^years(\d+)$' -and $f["clubs$($Matches[1])"]) {
      $i = [int]$Matches[1]; if ($i -gt $n) { $n = $i }
      $y = Get-Text $f[$k]; if (($y -match '[–-]\s*$' -or $y -match '(?i)present') -and $i -gt $openN) { $openN = $i }
    }
  }
  $last = if ($openN) { Get-Link $f["clubs$openN"] } elseif ($n) { Get-Link $f["clubs$n"] } else { $null }
  $cur = Get-Link "$($f['current_club'])$($f['currentclub'])"
  @{ pos = (Get-Text "$($f['position'])"); cur = $(if ($openN) { $cur } else { $null }); last = $last; open = [bool]$openN }
}

# ---------- players ----------
$titles = [System.Collections.Generic.List[object]]::new()
foreach ($f in Get-ChildItem $cache -Filter 'enwiki_*.json' | Sort-Object Name) { foreach ($r in @(Get-Content $f.FullName -Raw | ConvertFrom-Json)) { if ($r.q) { $titles.Add($r) } } }
Write-Host "$($titles.Count) players have an English Wikipedia article"
$nChunks = [Math]::Ceiling($titles.Count / $Chunk)
for ($c = 0; $c -lt $nChunks; $c++) {
  $file = Join-Path $cache ('wp_{0:D4}.json' -f $c)
  if (Test-Path $file) { continue }
  $rows = $titles[($c * $Chunk)..([Math]::Min(($c + 1) * $Chunk, $titles.Count) - 1)]
  $out = [System.Collections.Generic.List[object]]::new()
  for ($i = 0; $i -lt $rows.Count; $i += 50) {
    $grp = $rows[$i..([Math]::Min($i + 50, $rows.Count) - 1)]
    $byTitle = @{}; foreach ($g in $grp) { $byTitle[$g.t] = $g.q }
    $base = 'action=query&prop=pageviews|revisions|pageprops&pvipdays=60&ppprop=wikibase_item&rvprop=content&rvslots=main&rvsection=0&redirects=1&titles=' + [uri]::EscapeDataString((($grp | ForEach-Object t) -join '|'))
    # a big answer can come in several parts ("continue"): merge them per page
    $pages = @{}; $back = @{}; $cont = ''
    do {
      $j = Invoke-Wiki ($base + $cont)
      foreach ($x in @($j.query.normalized) + @($j.query.redirects)) { if ($x) { $back[$x.to] = $x.from } }
      foreach ($p in $j.query.pages) {
        if (-not $pages[$p.title]) { $pages[$p.title] = @{ q = $p.pageprops.wikibase_item; v = 0; w = $null; seenPv = $false } }
        $e = $pages[$p.title]
        if ($p.pageprops.wikibase_item) { $e.q = $p.pageprops.wikibase_item }
        if ($p.pageviews -and -not $e.seenPv) { $e.seenPv = $true; foreach ($pp in $p.pageviews.psobject.Properties) { if ($pp.Value) { $e.v += [int64]$pp.Value } } }
        if ($p.revisions) { $e.w = $p.revisions[0].slots.main.content }
      }
      $cont = if ($j.continue) { '&' + (($j.continue.psobject.Properties | ForEach-Object { "$($_.Name)=$([uri]::EscapeDataString([string]$_.Value))" }) -join '&') } else { '' }
    } while ($cont)
    foreach ($t0 in $pages.Keys) {
      $e = $pages[$t0]; $q = $e.q
      if (-not $q) { $t = $t0; while ($back[$t]) { $t = $back[$t] }; $q = $byTitle[$t] }
      if (-not $q) { continue }
      $ib = Read-Infobox $e.w
      $out.Add(@{ q = $q; v = $e.v; pos = $ib.pos; cur = $ib.cur; last = $ib.last; open = $ib.open })
    }
  }
  $out | ConvertTo-Json -Compress | Set-Content $file -Encoding utf8
  Write-Host ("chunk {0}/{1}: {2} players" -f ($c + 1), $nChunks, $out.Count)
}

# ---------- club links -> Wikidata teams ----------
$clubs = @{}; $cf = Join-Path $cache 'wp_clubs.json'
if (Test-Path $cf) { $clubs = Get-Content $cf -Raw | ConvertFrom-Json -AsHashtable }
$need = [System.Collections.Generic.HashSet[string]]::new()
foreach ($f in Get-ChildItem $cache -Filter 'wp_0*.json') { foreach ($r in @(Get-Content $f.FullName -Raw | ConvertFrom-Json)) { foreach ($t in $r.cur, $r.last) { if ($t -and -not $clubs.ContainsKey($t)) { [void]$need.Add($t) } } } }
Write-Host "$($need.Count) club links to resolve"
$nl = @($need)
for ($i = 0; $i -lt $nl.Count; $i += 50) {
  $grp = $nl[$i..([Math]::Min($i + 50, $nl.Count) - 1)]
  $j = Invoke-Wiki ('action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=' + [uri]::EscapeDataString(($grp -join '|')))
  $back = @{}; foreach ($x in @($j.query.normalized) + @($j.query.redirects)) { if ($x) { $back[$x.to] = $x.from } }
  foreach ($p in $j.query.pages) { $t = $p.title; $orig = @($t); while ($back[$t]) { $t = $back[$t]; $orig += $t }; foreach ($o in $orig) { $clubs[$o] = $p.pageprops.wikibase_item } }
  foreach ($t in $grp) { if (-not $clubs.ContainsKey($t)) { $clubs[$t] = $null } }
  if (($i / 50) % 20 -eq 0) { $clubs | ConvertTo-Json -Compress | Set-Content $cf -Encoding utf8; Write-Host "  clubs $i / $($nl.Count)" }
}
$clubs | ConvertTo-Json -Compress | Set-Content $cf -Encoding utf8

# teams the earlier steps never saw (e.g. a club a player only just joined): fetch name, league, national flag
$known = [System.Collections.Generic.HashSet[string]]::new()
foreach ($f in Get-ChildItem $cache -Filter 'teams_*.json') { foreach ($r in @(Get-Content $f.FullName -Raw | ConvertFrom-Json)) { [void]$known.Add($r.t) } }
$new = @($clubs.Values | Where-Object { $_ -and -not $known.Contains($_) } | Select-Object -Unique)
Write-Host "$($new.Count) new teams to fetch from Wikidata"
for ($i = 0; $i -lt $new.Count; $i += 300) {
  $file = Join-Path $cache ('teams_9{0:D3}.json' -f [int]($i / 300))
  $vals = ($new[$i..([Math]::Min($i + 300, $new.Count) - 1)] | ForEach-Object { "wd:$_" }) -join ' '
  $res = Invoke-Wikidata @"
SELECT ?t ?tLabel ?nat ?league ?leagueLabel ?country WHERE {
  VALUES ?t { $vals }
  OPTIONAL { ?t wdt:P31/wdt:P279* wd:Q6979593 . BIND(1 AS ?nat) }
  OPTIONAL { ?t p:P118 ?ls . ?ls ps:P118 ?league . FILTER NOT EXISTS { ?ls pq:P582 ?le } }
  OPTIONAL { ?t wdt:P17 ?country }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,es,pt,fr,de,it,nl" }
}
"@
  @($res | ForEach-Object { @{ t = QidOf $_.t.value; n = $_.tLabel.value; x = [bool]$_.nat; l = $(if ($_.league) { QidOf $_.league.value }); ln = $_.leagueLabel.value; c = $(if ($_.country) { QidOf $_.country.value }) } }) |
    ConvertTo-Json -Depth 3 -Compress | Set-Content $file
}
Write-Host "done"
