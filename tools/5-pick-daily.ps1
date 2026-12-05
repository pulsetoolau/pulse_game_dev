# Step 5: choose 366 daily answers per difficulty, using one fame ranking: English Wikipedia page views over the last 12 months.
# Easy = the very top of the ranking, then each harder tier reaches further down it. See the plan below.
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
  [pscustomobject]@{ row = [int]$a[0] - 1; f = [int]$a[1]; q = $a[2]; n = $a[3]; nat = $a[4]; club = $a[5]; lg = $a[6]; pos = $a[7]; b = [int]$a[8]; ret = $a[9] -eq '1'; sport = $a[10] -eq '1'; nt = $a[11] -eq '1'; v = [int64]$a[12] }
}
$ok = @($C | Where-Object {
  $isCoach = -not $_.nt -and -not $keep.ContainsKey($_.q) -and ($occ[$_.q] -match 'coach|manager')
  if ($isCoach) { $script:coach++ }
  -not $isCoach -and -not $exclude.ContainsKey($_.q) -and $_.n -notmatch '\(|#' -and $_.b -ge 1925 -and -not ($_.nat -eq 'England' -and -not $_.sport)
})
Write-Host "eligible: $($ok.Count) (skipped $coach managers without caps)"


# ---------- the four difficulties ----------
# Easy:       the most famous players still playing (Messi, Ronaldo, Neymar, Mbappé, Kane...). No retired players.
# Medium:     the next band: well-known players a casual fan has heard of (Cubarsí, Dimarco...), plus retired legends.
# Hard:       players a regular watcher should know; half from the top-5 leagues, half from outside (Pio Esposito...).
# Impossible: anyone, any league in the world: J.League, Ukraine, Serbia, Egypt...
# Tiers never share a player. Ranks below count only eligible players, sorted by page views.
$TOP5 = 'Premier League','La Liga','Bundesliga','Serie A','Ligue 1'
$rank = 0; foreach ($p in $ok) { $p | Add-Member r ($rank++) }
$used = @{}; $out = [ordered]@{}
function Pick-Band($list, [int]$count, [int]$step) {
  $res = [System.Collections.Generic.List[object]]::new(); $k = 0
  foreach ($p in $list) { if ($res.Count -ge $count) { break }; if ($used.ContainsKey($p.q)) { continue }; if ($k++ % $step -eq 0) { $res.Add($p) } }
  $res
}
$plan = [ordered]@{
  easy       = { Pick-Band @($ok | Where-Object { -not $_.ret }) $Days 1 }                # still playing only
  medium     = { Pick-Band $ok $Days 2 }                                               # next most famous, incl. retired legends
  hard       = {
    $band = @($ok | Where-Object { $_.r -ge $Days * 3 })
    $half = [int][Math]::Floor($Days / 2)
    @(Pick-Band @($band | Where-Object { $TOP5 -contains $_.lg }) $half 3) + @(Pick-Band @($band | Where-Object { $TOP5 -notcontains $_.lg }) ($Days - $half) 3)
  }
  impossible = {
    # spread evenly over everyone below the hard band who still has some page views
    $deep = @($ok | Where-Object { $_.r -ge $Days * 12 -and $_.v -ge 1500 })
    Pick-Band $deep $Days ([Math]::Max(1, [int][Math]::Floor($deep.Count / $Days)))
  }
}
foreach ($tier in $plan.Keys) {
  $pick = @(& $plan[$tier])
  if ($pick.Count -lt $Days) { Write-Warning "$tier only has $($pick.Count) players" }
  foreach ($p in $pick) { $used[$p.q] = 1 }
  # fixed shuffle so the year's order is mixed but stable between rebuilds
  $rnd = [System.Random]::new(20261205 + $tier.Length)
  $arr = $pick; for ($i = $arr.Count - 1; $i -gt 0; $i--) { $j = $rnd.Next($i + 1); $t = $arr[$i]; $arr[$i] = $arr[$j]; $arr[$j] = $t }
  $out[$tier] = $arr
  $arr | Sort-Object v -Descending | ForEach-Object { "{0,8:N0}  #{1,-5} {2,-30} {3,-16} {4,-24} {5,-26} {6} {7}{8}" -f $_.v, ($_.r + 1), $_.n, $_.nat, $_.club, $_.lg, $_.pos, $_.b, $(if ($_.ret) { ' R' } else { '' }) + "  $($_.q)" } |
    Set-Content (Join-Path $PSScriptRoot "review-$tier.txt") -Encoding utf8
  Write-Host ("{0}: {1} players, fame ranks {2}-{3}, {4:N0}-{5:N0} views/yr, {6} still playing, {7} outside the top 5 leagues" -f $tier, $arr.Count, (($arr.r | Measure-Object -Minimum).Minimum + 1), (($arr.r | Measure-Object -Maximum).Maximum + 1), ($arr.v | Measure-Object -Minimum).Minimum, ($arr.v | Measure-Object -Maximum).Maximum, @($arr | Where-Object { -not $_.ret }).Count, @($arr | Where-Object { $TOP5 -notcontains $_.lg }).Count)
}
$js = "/* Daily answers for Guess the Player: index = day of the year (0 = 1 January), values = row numbers in players.js. Built by tools/5-pick-daily.ps1. */`n" +
  "const DAILY_PLAYERS={" + (($out.Keys | ForEach-Object { "${_}:[" + (($out[$_] | ForEach-Object { $_.row }) -join ',') + "]" }) -join ",`n") + "};`n"
[IO.File]::WriteAllText((Join-Path $root 'guess-the-player\daily.js'), $js, [Text.UTF8Encoding]::new($false))
Write-Host "daily.js written"
