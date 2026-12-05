# Step 3: resolve every team (name, league, national/youth flag) and every country/position label.
# Output: tools/cache/teams_NNNN.json, tools/cache/labels.json
param([int]$Batch = 300, [int]$Parallel = 3)
. "$PSScriptRoot\wd.ps1"
$cache = Join-Path $PSScriptRoot 'cache'
$teams = [System.Collections.Generic.HashSet[string]]::new(); $other = [System.Collections.Generic.HashSet[string]]::new()
foreach ($f in Get-ChildItem $cache -Filter 'p_*.json') {
  $j = Get-Content $f.FullName -Raw | ConvertFrom-Json
  foreach ($m in $j.m) { [void]$teams.Add($m.t) }
  foreach ($p in $j.p) { foreach ($k in 's','c','o') { if ($p.$k) { [void]$other.Add($p.$k) } } }
}
Write-Host "$($teams.Count) teams, $($other.Count) countries/positions"

# countries + positions: one small query
$lbl = @{}
$o = @($other)
for ($i = 0; $i -lt $o.Count; $i += 400) {
  $vals = ($o[$i..([Math]::Min($i + 400, $o.Count) - 1)] | ForEach-Object { "wd:$_" }) -join ' '
  $res = Invoke-Wikidata "SELECT ?x ?xLabel WHERE { VALUES ?x { $vals } SERVICE wikibase:label { bd:serviceParam wikibase:language `"en,mul`" } }"
  foreach ($r in $res) { $lbl[(QidOf $r.x.value)] = $r.xLabel.value }
}
$lbl | ConvertTo-Json -Compress | Set-Content (Join-Path $cache 'labels.json')

$t = @($teams); $chunks = for ($i = 0; $i -lt $t.Count; $i += $Batch) { [pscustomobject]@{ n = [int]($i / $Batch); ids = $t[$i..([Math]::Min($i + $Batch, $t.Count) - 1)] } }
$todo = $chunks | Where-Object { -not (Test-Path (Join-Path $cache ('teams_{0:D4}.json' -f $_.n))) }
Write-Host "$(@($chunks).Count) team batches, $(@($todo).Count) to fetch"
$wd = Join-Path $PSScriptRoot 'wd.ps1'
$todo | ForEach-Object -ThrottleLimit $Parallel -Parallel {
  . $using:wd
  $vals = ($_.ids | ForEach-Object { "wd:$_" }) -join ' '
  $q = @"
SELECT ?t ?tLabel ?nat ?league ?leagueLabel ?country WHERE {
  VALUES ?t { $vals }
  OPTIONAL { ?t wdt:P31/wdt:P279* wd:Q6979593 . BIND(1 AS ?nat) }
  OPTIONAL { ?t p:P118 ?ls . ?ls ps:P118 ?league . FILTER NOT EXISTS { ?ls pq:P582 ?le } }
  OPTIONAL { ?t wdt:P17 ?country }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,es,pt,fr,de,it,nl" }
}
"@
  $res = Invoke-Wikidata $q
  $out = @($res | ForEach-Object { @{ t = QidOf $_.t.value; n = $_.tLabel.value; x = [bool]$_.nat; l = $(if ($_.league) { QidOf $_.league.value }); ln = $_.leagueLabel.value; c = $(if ($_.country) { QidOf $_.country.value }) } })
  $out | ConvertTo-Json -Depth 3 -Compress | Set-Content (Join-Path $using:cache ('teams_{0:D4}.json' -f $_.n))
  Write-Host ("team batch {0}: {1} rows" -f $_.n, $res.Count)
}
Write-Host "done"
