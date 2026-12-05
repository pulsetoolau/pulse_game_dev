# Step 1: every association football player (P106 = Q937857) with 5+ Wikipedia/Wikimedia sitelinks.
# Output: tools/cache/ids.csv (qid,sitelinks)
param([int]$Min = 5)
. "$PSScriptRoot\wd.ps1"
$cache = Join-Path $PSScriptRoot 'cache'; New-Item -ItemType Directory -Force $cache | Out-Null
$bands = @()
for ($s = $Min; $s -lt 30; $s++) { $bands += ,@($s, $s) }
$bands += ,@(30, 39); $bands += ,@(40, 59); $bands += ,@(60, 99); $bands += ,@(100, 100000)
$rows = [System.Collections.Generic.List[string]]::new()
foreach ($b in $bands) {
  $q = "SELECT ?p ?s WHERE { ?p wdt:P106 wd:Q937857 . ?p wikibase:sitelinks ?s . FILTER(?s >= $($b[0]) && ?s <= $($b[1])) }"
  $res = Invoke-Wikidata $q
  foreach ($x in $res) { $rows.Add("$(QidOf $x.p.value),$($x.s.value)") }
  Write-Host "sitelinks $($b[0])-$($b[1]): $($res.Count)  (total $($rows.Count))"
}
$rows | Sort-Object -Unique | Set-Content (Join-Path $cache 'ids.csv')
Write-Host "Saved $((Get-Content (Join-Path $cache 'ids.csv')).Count) ids"
