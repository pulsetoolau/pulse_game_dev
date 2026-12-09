# Step 2: player details + club memberships, in resumable batches.
# Output: tools/cache/p_NNNN.json (one per batch)
param([int]$Batch = 400, [int]$Parallel = 3)
$cache = Join-Path $PSScriptRoot 'cache'
$ids = Get-Content (Join-Path $cache 'ids.csv') | ForEach-Object { ($_ -split ',')[0] }
$chunks = [System.Collections.Generic.List[object]]::new()
for ($i = 0; $i -lt $ids.Count; $i += $Batch) { $chunks.Add([pscustomobject]@{ n = [int]($i / $Batch); ids = $ids[$i..([Math]::Min($i + $Batch, $ids.Count) - 1)] }) }
$todo = $chunks | Where-Object { -not (Test-Path (Join-Path $cache ('p_{0:D4}.json' -f $_.n))) }
Write-Host "$($chunks.Count) batches, $($todo.Count) to fetch"
$wd = Join-Path $PSScriptRoot 'wd.ps1'
$todo | ForEach-Object -ThrottleLimit $Parallel -Parallel {
  . $using:wd
  $c = $_; $vals = ($c.ids | ForEach-Object { "wd:$_" }) -join ' '
  $qp = @"
SELECT ?p ?pLabel ?birth ?sport ?cit ?pos WHERE {
  VALUES ?p { $vals }
  OPTIONAL { ?p wdt:P569 ?birth }
  OPTIONAL { ?p wdt:P1532 ?sport }
  OPTIONAL { ?p wdt:P27 ?cit }
  OPTIONAL { ?p wdt:P413 ?pos }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,es,pt,fr,de,it,nl" }
}
"@
  $qm = @"
SELECT ?p ?team ?start ?end ?apps WHERE {
  VALUES ?p { $vals }
  ?p p:P54 ?st . ?st ps:P54 ?team .
  OPTIONAL { ?st pq:P580 ?start } OPTIONAL { ?st pq:P582 ?end } OPTIONAL { ?st pq:P1350 ?apps }
}
"@
  $P = Invoke-Wikidata $qp; $M = Invoke-Wikidata $qm
  $out = @{
    p = @($P | ForEach-Object { @{ q = QidOf $_.p.value; n = $_.pLabel.value; b = $_.birth.value; s = $(if ($_.sport) { QidOf $_.sport.value }); c = $(if ($_.cit) { QidOf $_.cit.value }); o = $(if ($_.pos) { QidOf $_.pos.value }) } })
    m = @($M | ForEach-Object { @{ q = QidOf $_.p.value; t = QidOf $_.team.value; s = $_.start.value; e = $_.end.value; a = $_.apps.value } })
  }
  $out | ConvertTo-Json -Depth 4 -Compress | Set-Content (Join-Path $using:cache ('p_{0:D4}.json' -f $c.n))
  Write-Host ("batch {0}: {1} rows, {2} memberships" -f $c.n, $P.Count, $M.Count)
}
Write-Host "done"
