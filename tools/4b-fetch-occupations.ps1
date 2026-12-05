# Step 4b: fetch occupations (P106) for the most famous answer candidates, so step 5 can skip people
# who are famous mainly as managers or for something other than football.
# Output: tools/cache/occ.json  { qid: ["occupation label", ...] }
param([int]$Top = 20000, [int]$Batch = 400, [int]$Parallel = 3)
. "$PSScriptRoot\wd.ps1"
$cache = Join-Path $PSScriptRoot 'cache'
$ids = @(Get-Content (Join-Path $cache 'candidates.tsv') | Select-Object -First $Top | ForEach-Object { ($_ -split "`t")[2] })
$chunks = for ($i = 0; $i -lt $ids.Count; $i += $Batch) { [pscustomobject]@{ n = [int]($i / $Batch); ids = $ids[$i..([Math]::Min($i + $Batch, $ids.Count) - 1)] } }
$wd = Join-Path $PSScriptRoot 'wd.ps1'
$chunks | Where-Object { -not (Test-Path (Join-Path $cache ('occ_{0:D4}.json' -f $_.n))) } | ForEach-Object -ThrottleLimit $Parallel -Parallel {
  . $using:wd
  $vals = ($_.ids | ForEach-Object { "wd:$_" }) -join ' '
  $res = Invoke-Wikidata "SELECT ?p ?oLabel WHERE { VALUES ?p { $vals } ?p wdt:P106 ?o . SERVICE wikibase:label { bd:serviceParam wikibase:language `"en,mul`" } }"
  @($res | ForEach-Object { @{ q = QidOf $_.p.value; o = $_.oLabel.value } }) | ConvertTo-Json -Compress | Set-Content (Join-Path $using:cache ('occ_{0:D4}.json' -f $_.n))
  Write-Host ("occupation batch {0}: {1} rows" -f $_.n, $res.Count)
}
$occ = @{}
foreach ($f in Get-ChildItem $cache -Filter 'occ_*.json') {
  foreach ($r in @(Get-Content $f.FullName -Raw | ConvertFrom-Json)) { if (-not $occ[$r.q]) { $occ[$r.q] = [System.Collections.Generic.List[string]]::new() }; $occ[$r.q].Add($r.o) }
}
$occ | ConvertTo-Json -Compress | Set-Content (Join-Path $cache 'occ.json')
Write-Host "occupations for $($occ.Count) players"
