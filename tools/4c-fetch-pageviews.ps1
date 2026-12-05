# Step 4c: measure how famous each player is right now: English Wikipedia page views over the last 12 months.
# This is the ranking used for the daily-answer difficulties (Easy = most viewed ... Impossible = rarely viewed).
# Output: tools/cache/enwiki_NNNN.json (English article titles), tools/cache/pv_NNNN.csv (qid,views), tools/cache/pv.csv (all)
param([int]$Batch = 400, [int]$Parallel = 3, [int]$PvParallel = 8)
. "$PSScriptRoot\wd.ps1"
$cache = Join-Path $PSScriptRoot 'cache'
$ids = @(Get-Content (Join-Path $cache 'ids.csv') | ForEach-Object { ($_ -split ',')[0] })
Write-Host "$($ids.Count) players"

# 1) English Wikipedia article title for each player
$chunks = for ($i = 0; $i -lt $ids.Count; $i += $Batch) { [pscustomobject]@{ n = [int]($i / $Batch); ids = $ids[$i..([Math]::Min($i + $Batch, $ids.Count) - 1)] } }
$wd = Join-Path $PSScriptRoot 'wd.ps1'
$chunks | Where-Object { -not (Test-Path (Join-Path $cache ('enwiki_{0:D4}.json' -f $_.n))) } | ForEach-Object -ThrottleLimit $Parallel -Parallel {
  . $using:wd
  $vals = ($_.ids | ForEach-Object { "wd:$_" }) -join ' '
  $res = Invoke-Wikidata "SELECT ?p ?t WHERE { VALUES ?p { $vals } ?a schema:about ?p ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t . }"
  @($res | ForEach-Object { @{ q = QidOf $_.p.value; t = $_.t.value } }) | ConvertTo-Json -Compress | Set-Content (Join-Path $using:cache ('enwiki_{0:D4}.json' -f $_.n))
  Write-Host ("titles batch {0}: {1}" -f $_.n, $res.Count)
}
$titles = [System.Collections.Generic.List[object]]::new()
foreach ($f in Get-ChildItem $cache -Filter 'enwiki_*.json' | Sort-Object Name) { foreach ($r in @(Get-Content $f.FullName -Raw | ConvertFrom-Json)) { if ($r.q) { $titles.Add($r) } } }
Write-Host "$($titles.Count) players have an English Wikipedia article"

# 2) page views, last 12 full months, one request per article (Wikimedia REST API)
$end = (Get-Date -Day 1).AddDays(-1); $start = $end.AddMonths(-11)
$range = '{0:yyyyMM}0100/{1:yyyyMMdd}00' -f $start, $end
$pchunks = for ($i = 0; $i -lt $titles.Count; $i += 1000) { [pscustomobject]@{ n = [int]($i / 1000); rows = $titles[$i..([Math]::Min($i + 1000, $titles.Count) - 1)] } }
foreach ($c in $pchunks) {
  $file = Join-Path $cache ('pv_{0:D4}.csv' -f $c.n)
  if (Test-Path $file) { continue }
  $res = $c.rows | ForEach-Object -ThrottleLimit $PvParallel -Parallel {
    $t = [uri]::EscapeDataString(($_.t -replace ' ', '_'))
    $u = "https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/$t/monthly/$using:range"
    $v = 0
    for ($k = 0; $k -lt 4; $k++) {
      try { $j = Invoke-RestMethod $u -UserAgent 'PulsePlay-dataset-builder/1.0' -TimeoutSec 30; $v = ($j.items | Measure-Object views -Sum).Sum; break }
      catch { $code = $_.Exception.Response.StatusCode.value__; if ($code -eq 404) { break }; Start-Sleep -Seconds (2 * ($k + 1)) }
    }
    "$($_.q),$([int64]$v)"
  }
  $res | Set-Content $file
  Write-Host ("page views {0}/{1}" -f ($c.n + 1), @($pchunks).Count)
}
$all = foreach ($f in Get-ChildItem $cache -Filter 'pv_*.csv' | Sort-Object Name) { Get-Content $f.FullName }
$all | Set-Content (Join-Path $cache 'pv.csv')
Write-Host "page views for $(@($all).Count) players ($range)"
