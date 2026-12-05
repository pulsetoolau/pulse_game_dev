# Step 5: choose 366 daily answers per difficulty from the fame-ranked candidates.
# Easy = the most famous players, Medium = the next band, Hard = deeper cuts. Each tier mixes active and retired players.
# Players in tools/exclude.txt (one Wikidata id per line, # comments allowed) are never picked.
# Output: guess-the-player/daily.js, tools/review-<tier>.txt
param([int]$Days = 366)
$root = Split-Path $PSScriptRoot -Parent
$cache = Join-Path $PSScriptRoot 'cache'
$exclude = @{}; $ex = Join-Path $PSScriptRoot 'exclude.txt'
if (Test-Path $ex) { foreach ($l in Get-Content $ex) { $q = ($l -split '#')[0].Trim(); if ($q) { $exclude[$q] = 1 } } }
# Coaches without senior caps are usually famous as managers (Mourinho, Klopp...): skip them unless listed in keep.txt.
$keep = @{}; $kf = Join-Path $PSScriptRoot 'keep.txt'
if (Test-Path $kf) { foreach ($l in Get-Content $kf) { $q = ($l -split '#')[0].Trim(); if ($q) { $keep[$q] = 1 } } }
$occ = @{}; $of = Join-Path $cache 'occ.json'
if (Test-Path $of) { $occ = Get-Content $of -Raw | ConvertFrom-Json -AsHashtable }
$coach = 0

# row index in players.js = fame rank - 1 (same sort order)
$C = foreach ($l in Get-Content (Join-Path $cache 'candidates.tsv')) {
  $a = $l -split "`t"
  [pscustomobject]@{ row = [int]$a[0] - 1; f = [int]$a[1]; q = $a[2]; n = $a[3]; nat = $a[4]; club = $a[5]; lg = $a[6]; pos = $a[7]; b = [int]$a[8]; ret = $a[9] -eq '1'; sport = $a[10] -eq '1'; nt = $a[11] -eq '1' }
}
$ok = @($C | Where-Object {
  $isCoach = -not $_.nt -and -not $keep.ContainsKey($_.q) -and ($occ[$_.q] -match 'coach|manager')
  if ($isCoach) { $script:coach++ }
  -not $isCoach -and -not $exclude.ContainsKey($_.q) -and $_.n -notmatch '\(|#' -and $_.b -ge 1925 -and -not ($_.nat -eq 'England' -and -not $_.sport)
})
Write-Host "eligible: $($ok.Count) (skipped $coach managers without caps)"

# Tiers: split eligible players into "modern" (born 1980+) and "classic" and walk each by fame.
$modern = @($ok | Where-Object { $_.b -ge 1980 }); $classic = @($ok | Where-Object { $_.b -lt 1980 })
function Take($list, [int]$from, [int]$count) { @($list[$from..([Math]::Min($from + $count, $list.Count) - 1)]) }
# share of modern players per tier, and how far down each list a tier reaches
$plan = [ordered]@{
  easy   = @{ m = 0.62; step = 1 }
  medium = @{ m = 0.60; step = 2 }
  hard   = @{ m = 0.55; step = 4 }
}
$used = @{}; $iM = 0; $iC = 0; $out = [ordered]@{}
foreach ($tier in $plan.Keys) {
  $nm = [int][Math]::Round($Days * $plan[$tier].m); $nc = $Days - $nm; $st = $plan[$tier].step
  $pick = [System.Collections.Generic.List[object]]::new()
  $k = 0; while ($pick.Count -lt $nm -and $iM -lt $modern.Count) { $p = $modern[$iM]; $iM++; if ($k++ % $st -eq 0) { $pick.Add($p) } }
  $k = 0; $cc = 0; while ($cc -lt $nc -and $iC -lt $classic.Count) { $p = $classic[$iC]; $iC++; if ($k++ % $st -eq 0) { $pick.Add($p); $cc++ } }
  # fixed shuffle so the year's order is mixed but stable between rebuilds
  $rnd = [System.Random]::new(20261205 + $tier.Length)
  $arr = $pick.ToArray(); for ($i = $arr.Count - 1; $i -gt 0; $i--) { $j = $rnd.Next($i + 1); $t = $arr[$i]; $arr[$i] = $arr[$j]; $arr[$j] = $t }
  $out[$tier] = $arr
  $arr | Sort-Object f -Descending | ForEach-Object { "{0,4}  {1,-32} {2,-18} {3,-28} {4,-28} {5} {6}{7}" -f $_.f, $_.n, $_.nat, $_.club, $_.lg, $_.pos, $_.b, $(if ($_.ret) { ' R' } else { '' }) + "  $($_.q)" } |
    Set-Content (Join-Path $PSScriptRoot "review-$tier.txt")
  Write-Host ("{0}: {1} players (fame {2}-{3}), {4} active" -f $tier, $arr.Count, ($arr.f | Measure-Object -Minimum).Minimum, ($arr.f | Measure-Object -Maximum).Maximum, @($arr | Where-Object { -not $_.ret }).Count)
}
$js = "/* Daily answers for Guess the Player: index = day of the year (0 = 1 January), values = row numbers in players.js. Built by tools/5-pick-daily.ps1. */`n" +
  "const DAILY_PLAYERS={" + (($out.Keys | ForEach-Object { "${_}:[" + (($out[$_] | ForEach-Object { $_.row }) -join ',') + "]" }) -join ",`n") + "};`n"
[IO.File]::WriteAllText((Join-Path $root 'guess-the-player\daily.js'), $js, [Text.UTF8Encoding]::new($false))
Write-Host "daily.js written"
