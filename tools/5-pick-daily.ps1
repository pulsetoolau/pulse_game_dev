# Step 5: choose 366 daily answers per difficulty from the fame-ranked candidates.
# Four difficulties (Easy, Medium, Hard, Impossible): see the plan further down.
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


# ---------- the four difficulties ----------
# Easy:       the most famous players.
# Medium:     players whose club is one of the big, popular teams.
# Hard:       players from popular leagues outside the top 5 (Eredivisie, Primeira Liga, MLS, Saudi Pro League, ...).
# Impossible: deep cuts: retired players outside the top-5 leagues (J.League, smaller European leagues, ...).
# Tiers are filled in that order and never share a player.
$TOP5 = 'Premier League','La Liga','Bundesliga','Serie A','Ligue 1'
$POPCLUBS = 'Real Madrid','Barcelona','Atlético Madrid','Sevilla','Valencia','Manchester United','Manchester City','Liverpool','Chelsea','Arsenal',
  'Tottenham Hotspur','Newcastle United','Aston Villa','Everton','West Ham United','Bayern Munich','Borussia Dortmund','Bayer 04 Leverkusen','Schalke 04',
  'Borussia Mönchengladbach','Juventus','AC Milan','Inter Milan','AS Roma','SSC Napoli','SS Lazio','ACF Fiorentina','Atalanta BC','Paris Saint-Germain',
  'Olympique de Marseille','Olympique Lyonnais','AS Monaco','AFC Ajax','PSV Eindhoven','Feyenoord Rotterdam','Porto','S.L. Benfica','Sporting CP',
  'Celtic','Rangers','Galatasaray','Fenerbahçe Istanbul','Beşiktaş','Boca Juniors','River Plate','Flamengo','Santos','Al-Nassr','Al Hilal SFC','Inter Miami'
$HARDLG = 'Eredivisie','Primeira Liga','Belgian Pro League','Süper Lig','Scottish Premiership','Scottish Football League','Major League Soccer',
  'Saudi Pro League','Campeonato Brasileiro Série A','Argentine Primera División','Liga MX','Russian Premier League','Swiss Super League',
  'Super League Greece','Bundesliga (Austria)','Austrian Football Bundesliga','Danish Superliga','Eliteserien','Allsvenskan','Croatian Football League',
  'Serbian SuperLiga','Premier League (Ukraine)','Ukrainian Premier League','Czech First League','Ekstraklasa','Chinese Super League','Qatar Stars League',
  'UAE Pro League','A-League Men','K League 1','EFL Championship','Categoría Primera A','Uruguayan Primera División','Chilean Primera División','Liga I'
$plan = [ordered]@{
  easy       = @{ f = { $true };                                                        act = 0.62 }
  medium     = @{ f = { $POPCLUBS -contains $_.club };                                 act = 0.55 }
  hard       = @{ f = { $HARDLG -contains $_.lg -and $TOP5 -notcontains $_.lg };       act = 0.65 }
  impossible = @{ f = { $_.ret -and $TOP5 -notcontains $_.lg -and $_.f -le 50 };       act = 0; step = 2 }
}
$used = @{}; $out = [ordered]@{}
foreach ($tier in $plan.Keys) {
  $pl = $plan[$tier]; $st = if ($pl.step) { $pl.step } else { 1 }
  $pool = @($ok | Where-Object $pl.f | Where-Object { -not $used.ContainsKey($_.q) })
  # Easy mixes by era (born 1980+ vs earlier); the other tiers mix still-playing and retired players.
  if ($tier -eq 'easy') { $A = @($pool | Where-Object { $_.b -ge 1980 }); $B = @($pool | Where-Object { $_.b -lt 1980 }) }
  else { $A = @($pool | Where-Object { -not $_.ret }); $B = @($pool | Where-Object { $_.ret }) }
  $na = [int][Math]::Round($Days * $pl.act); $nb = $Days - $na
  if ($A.Count -lt $na) { $na = $A.Count; $nb = $Days - $na }
  $pick = [System.Collections.Generic.List[object]]::new()
  $k = 0; foreach ($p in $A) { if ($pick.Count -ge $na) { break }; if ($k++ % $st -eq 0) { $pick.Add($p) } }
  $k = 0; $cb = 0; foreach ($p in $B) { if ($cb -ge $nb) { break }; if ($k++ % $st -eq 0) { $pick.Add($p); $cb++ } }
  if ($pick.Count -lt $Days) { Write-Warning "$tier only has $($pick.Count) players" }
  foreach ($p in $pick) { $used[$p.q] = 1 }
  # fixed shuffle so the year's order is mixed but stable between rebuilds
  $rnd = [System.Random]::new(20261205 + $tier.Length)
  $arr = $pick.ToArray(); for ($i = $arr.Count - 1; $i -gt 0; $i--) { $j = $rnd.Next($i + 1); $t = $arr[$i]; $arr[$i] = $arr[$j]; $arr[$j] = $t }
  $out[$tier] = $arr
  $arr | Sort-Object f -Descending | ForEach-Object { "{0,4}  {1,-32} {2,-18} {3,-28} {4,-28} {5} {6}{7}" -f $_.f, $_.n, $_.nat, $_.club, $_.lg, $_.pos, $_.b, $(if ($_.ret) { ' R' } else { '' }) + "  $($_.q)" } |
    Set-Content (Join-Path $PSScriptRoot "review-$tier.txt")
  Write-Host ("{0}: {1} players (fame {2}-{3}), {4} still playing" -f $tier, $arr.Count, ($arr.f | Measure-Object -Minimum).Minimum, ($arr.f | Measure-Object -Maximum).Maximum, @($arr | Where-Object { -not $_.ret }).Count)
}
$js = "/* Daily answers for Guess the Player: index = day of the year (0 = 1 January), values = row numbers in players.js. Built by tools/5-pick-daily.ps1. */`n" +
  "const DAILY_PLAYERS={" + (($out.Keys | ForEach-Object { "${_}:[" + (($out[$_] | ForEach-Object { $_.row }) -join ',') + "]" }) -join ",`n") + "};`n"
[IO.File]::WriteAllText((Join-Path $root 'guess-the-player\daily.js'), $js, [Text.UTF8Encoding]::new($false))
Write-Host "daily.js written"
