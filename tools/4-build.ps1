# Step 4: build the Guess the Player database from the Wikidata cache.
# Output: guess-the-player/players.js (all guessable players)
#         tools/cache/candidates.tsv (players complete enough to be a daily answer, ranked by page views)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$cache = Join-Path $PSScriptRoot 'cache'
$nowYear = (Get-Date).Year

# ---------- nation names used by the game ----------
$core = Get-Content (Join-Path $root 'shared\core.js') -Raw
$NATIONS = @{}; foreach ($m in [regex]::Matches($core, '"([^"]+)":\["[^"]+","(UEFA|CONMEBOL|CAF|AFC|CONCACAF|OFC)"\]')) { $NATIONS[$m.Groups[1].Value] = 1 }
foreach ($h in 'Soviet Union','Yugoslavia','Czechoslovakia','East Germany') { $NATIONS[$h] = 1 }   # historic teams added to core.js
$ALIAS = @{
  'United States of America'='USA'; 'United States'='USA'; "People's Republic of China"='China'; 'Kingdom of the Netherlands'='Netherlands'
  "Côte d'Ivoire"='Ivory Coast'; 'Democratic Republic of the Congo'='DR Congo'; 'Zaire'='DR Congo'; 'Republic of the Congo'='Congo'
  'Ireland'='Republic of Ireland'; 'Irish Free State'='Republic of Ireland'; 'United Arab Emirates'='UAE'; 'Czechia'='Czech Republic'; 'Türkiye'='Turkey'
  "Democratic People's Republic of Korea"='North Korea'; 'Republic of Korea'='South Korea'; 'Taiwan'='Chinese Taipei'; 'Republic of China'='Chinese Taipei'
  'State of Palestine'='Palestine'; 'Cabo Verde'='Cape Verde'; 'The Gambia'='Gambia'; 'Kingdom of Denmark'='Denmark'; 'East Timor'='Timor-Leste'
  'West Germany'='Germany'; 'Weimar Republic'='Germany'; 'Nazi Germany'='Germany'; 'German Empire'='Germany'; 'German Reich'='Germany'
  'German Democratic Republic'='East Germany'; 'Kingdom of Italy'='Italy'; 'Russian Empire'='Russia'; 'Russian Soviet Federative Socialist Republic'='Russia'
  'Kingdom of Hungary'='Hungary'; "Hungarian People's Republic"='Hungary'; "Polish People's Republic"='Poland'; 'Second Polish Republic'='Poland'
  'Socialist Republic of Romania'='Romania'; 'Kingdom of Romania'='Romania'; "People's Republic of Romania"='Romania'; "People's Republic of Bulgaria"='Bulgaria'; 'Kingdom of Bulgaria'='Bulgaria'
  'Francoist Spain'='Spain'; 'Second Spanish Republic'='Spain'; 'Swaziland'='Eswatini'; 'Burma'='Myanmar'; 'Ceylon'='Sri Lanka'; 'Dutch East Indies'='Indonesia'
  'Kingdom of Egypt'='Egypt'; 'United Arab Republic'='Egypt'; 'Serbia and Montenegro'='Serbia'; 'Federal Republic of Yugoslavia'='Serbia'
  'Kingdom of Yugoslavia'='Yugoslavia'; 'Socialist Federal Republic of Yugoslavia'='Yugoslavia'; 'Czechoslovak Socialist Republic'='Czechoslovakia'
  'First Czechoslovak Republic'='Czechoslovakia'; 'Third Czechoslovak Republic'='Czechoslovakia'; 'Czech and Slovak Federative Republic'='Czechoslovakia'
  'Kingdom of Greece'='Greece'; 'Kingdom of Portugal'='Portugal'; 'Estado Novo'='Portugal'; 'First Portuguese Republic'='Portugal'; 'Kingdom of Belgium'='Belgium'
  'Kingdom of Sweden'='Sweden'; 'Kingdom of Norway'='Norway'; 'Kingdom of Spain'='Spain'; 'French Third Republic'='France'; 'French Fourth Republic'='France'
  'Empire of Brazil'='Brazil'; 'First Brazilian Republic'='Brazil'; 'Kingdom of Iraq'='Iraq'; 'Pahlavi Iran'='Iran'; 'Imperial State of Iran'='Iran'
  'Empire of Japan'='Japan'; 'Ukrainian Soviet Socialist Republic'='Ukraine'; 'Georgian Soviet Socialist Republic'='Georgia'; 'Armenian Soviet Socialist Republic'='Armenia'
  'Mandatory Palestine'='Israel'; 'British Hong Kong'='Hong Kong'; 'Portuguese Macau'='Macau'; 'Kingdom of Scotland'='Scotland'
  'United Kingdom'='England'; 'United Kingdom of Great Britain and Ireland'='England'
}
function Map-Nation($label) { if (-not $label) { return $null }; if ($NATIONS.ContainsKey($label)) { return $label }; if ($ALIAS.ContainsKey($label)) { return $ALIAS[$label] }; return $null }

# ---------- labels, teams ----------
$labels = @{}; (Get-Content (Join-Path $cache 'labels.json') -Raw | ConvertFrom-Json).psobject.Properties | ForEach-Object { $labels[$_.Name] = $_.Value }
$team = @{}
foreach ($f in Get-ChildItem $cache -Filter 'teams_*.json') {
  foreach ($r in (Get-Content $f.FullName -Raw | ConvertFrom-Json)) {
    if (-not $team.ContainsKey($r.t)) { $team[$r.t] = @{ n = $r.n; x = $r.x; l = $null } }
    if ($r.x) { $team[$r.t].x = $true }
    # league: skip other sports (multi-sport clubs like Boca Juniors) and turn a season item ("2019 J1 League") into the league
    $ln = "$($r.ln)" -replace '^\d{4}([–/-]\d{2,4})?\s+', ''
    if ($ln -and -not $team[$r.t].l -and $ln -notmatch '^Q\d+$' -and $ln -notmatch '(?i)volei|volley|basket|handball|hockey|rugby|futsal|women|femin|cricket|baseball|bandy|water polo' -and $ln -notmatch '(?i)\bcopa\b|\bcup\b|libertadores|sudamericana|champions league|europa league|conference league|coppa|pokal|supercopa|trophy|\bcoupe\b|\bta[cç]a\b') { $team[$r.t].l = $ln; $team[$r.t].lq = $r.l; $team[$r.t].c = $r.c }
  }
}
# leagues that share a name across countries ("Premier League" = England and Ukraine): the main one keeps the name,
# the others get the country added, e.g. "Premier League (Ukraine)"
$MAINLG = @{ 'Premier League' = 'Q9448'; 'Bundesliga' = 'Q82595'; 'Ligue 1' = 'Q13394'; 'Ligue 2' = 'Q217374'; 'Serie A' = 'Q15804' }
$lgq = @{}   # label -> league qid -> @{ n = teams; c = country counts }
foreach ($t in $team.Values) { if ($t.lq) { if (-not $lgq[$t.l]) { $lgq[$t.l] = @{} }; if (-not $lgq[$t.l][$t.lq]) { $lgq[$t.l][$t.lq] = @{ n = 0; c = @{} } }; $e = $lgq[$t.l][$t.lq]; $e.n++; if ($t.c) { $e.c[$t.c] = 1 + [int]$e.c[$t.c] } } }
$lgRename = @{}
foreach ($l in $lgq.Keys) {
  if ($lgq[$l].Count -lt 2) { continue }
  $main = if ($MAINLG[$l]) { $MAINLG[$l] } else { ($lgq[$l].GetEnumerator() | Sort-Object { $_.Value.n } -Descending | Select-Object -First 1).Key }
  $mainC = ($lgq[$l][$main].c.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 1).Key
  foreach ($q in $lgq[$l].Keys) {
    if ($q -eq $main) { continue }
    $cq = ($lgq[$l][$q].c.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 1).Key
    if ($cq -and $cq -ne $mainC -and $labels[$cq]) { $cn = Map-Nation $labels[$cq]; if (-not $cn) { $cn = $labels[$cq] }; $lgRename[$q] = "$l ($cn)" }
  }
}
foreach ($t in $team.Values) { if ($t.lq -and $lgRename[$t.lq]) { $t.l = $lgRename[$t.lq] } }
Write-Host "renamed $($lgRename.Count) leagues that share a name with another country's league"
# short club names ("Real Madrid Club de Fútbol" -> "Real Madrid"), used only when no other club shortens to the same name
function Short-Club($n) {
  $s = $n -replace '^(FC|F\.C\.|Club Atlético|Clube de Regatas do|Sociedade Esportiva) ', ''
  $s = $s -replace '\s+(F\.?C\.?|A\.?F\.?C\.?|C\.?F\.?|S\.?K\.?|J\.?K\.?|Club de Fútbol|Fútbol Club|Futebol Clube|Football Club|S\.A\.D\.)$', ''
  if ($s.Length -ge 3) { $s } else { $n }
}
$YOUTH = '(?i)(\bU-?\d{2}\b|under-?\d{2}|\byouth\b|academy|\breserves?\b|\bB$|\bII$|\bIII$|\bC$|primavera|castilla|atl[eè]tic$|^jong |sub-?\d{2}|olympic|amateur|\bU\d{2}s?\b)'
function Is-Club($t) { $x = $team[$t]; return $x -and -not $x.x -and $x.n -and $x.n -notmatch '^Q\d+$' -and $x.n -notmatch $YOUTH }

function Pos-Code($label) {
  if (-not $label) { return $null }
  # midfield first, so "attacking midfielder" counts as a midfielder
  switch -Regex ($label) { 'goalkeeper' { 'GK'; break } 'midfield|playmaker|regista|mezzala' { 'MF'; break } 'forward|striker|winger|attack' { 'FW'; break } 'back|defender|sweeper|libero|stopper' { 'DF'; break } default { $null } }
}
$PRI = @{ FW = 0; MF = 1; DF = 2; GK = 3 }
function Year($s) { if ($s -is [datetime]) { return $s.Year }; if ($s -and "$s" -match '^-?(\d{4})') { [int]$Matches[1] } }

# ---------- fame ----------
$fame = @{}; foreach ($l in Get-Content (Join-Path $cache 'ids.csv')) { $a = $l -split ','; $fame[$a[0]] = [int]$a[1] }

# ---------- English Wikipedia (step 4c): page views (current fame), and the infobox's current club, still playing or not, position ----------
$WP = @{}
foreach ($f in Get-ChildItem $cache -Filter 'wp_0*.json') { foreach ($r in @(Get-Content $f.FullName -Raw | ConvertFrom-Json)) { if ($r.q) { $WP[$r.q] = $r } } }
$wpClub = @{}; $wcf = Join-Path $cache 'wp_clubs.json'
if (Test-Path $wcf) { $wpClub = Get-Content $wcf -Raw | ConvertFrom-Json -AsHashtable }
Write-Host "Wikipedia data for $($WP.Count) players, $($wpClub.Count) club links"
# "Attacking midfielder, forward" -> count each part; ties go FW > MF > DF > GK, as for Wikidata
function Pos-FromText($s) {
  if (-not $s) { return $null }
  $pc = @{}; foreach ($part in ($s -split ',|/|\band\b|;')) { $c = Pos-Code $part; if ($c) { $pc[$c] = 1 + [int]$pc[$c] } }
  if ($pc.Count) { ($pc.GetEnumerator() | Sort-Object @{ e = { $_.Value }; Descending = $true }, @{ e = { $PRI[$_.Key] } } | Select-Object -First 1).Key } else { $null }
}

# ---------- players ----------
$players = [System.Collections.Generic.List[object]]::new()
$files = Get-ChildItem $cache -Filter 'p_*.json' | Sort-Object Name
$k = 0
foreach ($f in $files) {
  $j = Get-Content $f.FullName -Raw | ConvertFrom-Json
  $PERS = @{}
  foreach ($r in $j.p) {
    if (-not $PERS.ContainsKey($r.q)) { $PERS[$r.q] = @{ n = $r.n; b = $null; s = [System.Collections.Generic.List[string]]::new(); c = [System.Collections.Generic.List[string]]::new(); o = [System.Collections.Generic.List[string]]::new(); m = [System.Collections.Generic.List[object]]::new() } }
    $x = $PERS[$r.q]; $y = Year $r.b; if ($y -and (-not $x.b -or $y -lt $x.b)) { $x.b = $y }
    if ($r.s -and -not $x.s.Contains($r.s)) { $x.s.Add($r.s) }; if ($r.c -and -not $x.c.Contains($r.c)) { $x.c.Add($r.c) }; if ($r.o -and -not $x.o.Contains($r.o)) { $x.o.Add($r.o) }
  }
  foreach ($m in $j.m) {
    if (-not $PERS.ContainsKey($m.q)) { continue }
    if (Is-Club $m.t) { $PERS[$m.q].m.Add($m) }
    elseif ($team[$m.t] -and $team[$m.t].x -and $team[$m.t].n -notmatch $YOUTH) { $PERS[$m.q].nt = $true }   # senior national team
  }
  foreach ($q in $PERS.Keys) {
    $x = $PERS[$q]; $name = $x.n
    if (-not $name -or $name -match '^Q\d+$') { continue }
    $nat = $null; foreach ($c in @($x.s) + @($x.c)) { $nat = Map-Nation $labels[$c]; if ($nat) { break } }
    $hasSport = [bool](@($x.s) | Where-Object { Map-Nation $labels[$_] })
    $pc = @{}; foreach ($o in $x.o) { $p = Pos-Code $labels[$o]; if ($p) { $pc[$p] = 1 + [int]$pc[$p] } }
    # most-listed position; ties go FW > MF > DF > GK (a "forward, midfielder" is a forward who drops deep)
    $pos = if ($pc.Count) { ($pc.GetEnumerator() | Sort-Object @{ e = { $_.Value }; Descending = $true }, @{ e = { $PRI[$_.Key] } } | Select-Object -First 1).Key } else { $null }
    # club of record: current club for active players, most-appearances club for everyone else
    $ms = @($x.m | Group-Object t | ForEach-Object {
      $g = $_.Group; $starts = @($g | ForEach-Object { Year $_.s } | Where-Object { $_ }); $ends = @($g | ForEach-Object { Year $_.e } | Where-Object { $_ })
      $open = [bool]($g | Where-Object { -not $_.e })
      $apps = ($g | ForEach-Object { $(if ($_.a -as [double]) { [int][Math]::Min(2000, [Math]::Round([double]$_.a)) } else { 0 }) } | Measure-Object -Sum).Sum
      $s0 = if ($starts) { ($starts | Measure-Object -Minimum).Minimum } else { $null }; $s1 = if ($starts) { ($starts | Measure-Object -Maximum).Maximum } else { $null }
      $e1 = if ($ends) { ($ends | Measure-Object -Maximum).Maximum } else { $null }
      [pscustomobject]@{ t = $_.Name; open = $open; apps = $apps; s0 = $s0; s1 = $s1; span = $(if ($s0) { $(if ($open) { $nowYear } elseif ($e1) { $e1 } else { $s0 }) - $s0 } else { 0 }) }
    })
    $active = $false; $club = $null
    $cur = @($ms | Where-Object { $_.open -and $_.s1 -ge ($nowYear - 7) } | Sort-Object s1 -Descending)
    if ($cur.Count -and (-not $x.b -or $x.b -ge ($nowYear - 42))) { $active = $true; $club = $cur[0].t }
    elseif ($ms.Count) { $club = ($ms | Sort-Object @{ e = { $_.apps }; Descending = $true }, @{ e = { $_.span }; Descending = $true } | Select-Object -First 1).t }
    # English Wikipedia's infobox is updated much faster after transfers than Wikidata: it decides still playing / current club when present
    $w = $WP[$q]
    if ($w) {
      $wc = $null; foreach ($t in $w.cur, $w.last) { if ($t -and $wpClub[$t] -and (Is-Club $wpClub[$t])) { $wc = $wpClub[$t]; break } }
      if ($w.open) { $active = $true; if ($wc) { $club = $wc } }
      elseif ($w.last) { $active = $false }
      $wpos = Pos-FromText $w.pos; if ($wpos) { $pos = $wpos }
    }
    # nobody aged 33 or under is treated as retired: missing club data is far more likely than a retirement
    if (-not $active -and $x.b -and $x.b -ge ($nowYear - 33)) {
      $active = $true
      if ($w -and $w.last -and $wpClub[$w.last] -and (Is-Club $wpClub[$w.last])) { $club = $wpClub[$w.last] }
      else { $latest = @($ms | Where-Object { $_.s1 } | Sort-Object s1 -Descending); if ($latest.Count) { $club = $latest[0].t } }
    }
    $league = if ($club) { $team[$club].l } else { $null }
    $players.Add([pscustomobject]@{ q = $q; n = $name; nat = $nat; club = $club; lg = $league; pos = $pos; b = $x.b; ret = -not $active; f = [int]$fame[$q]; v = $(if ($w) { [int64]$w.v } else { [int64]0 }); sport = $hasSport; nclubs = $ms.Count; nt = [bool]$x.nt })
  }
  $k++; if ($k % 25 -eq 0) { Write-Host "processed $k / $($files.Count) batches ($($players.Count) players)" }
}
Write-Host "players with a name: $($players.Count)"

# ---------- club display names: if two clubs shorten to the same name, the one with more players gets it ----------
$use = @{}; foreach ($p in $players) { if ($p.club) { $use[$p.club] = 1 + [int]$use[$p.club] } }
$owner = @{}
foreach ($t in ($use.Keys | Sort-Object { $use[$_] } -Descending)) { $s = Short-Club $team[$t].n; if (-not $owner.ContainsKey($s)) { $owner[$s] = $t } }
$clubLabel = @{}; foreach ($t in $use.Keys) { $s = Short-Club $team[$t].n; $clubLabel[$t] = if ($owner[$s] -eq $t) { $s } else { $team[$t].n } }
foreach ($p in $players) { if ($p.club) { $p.club = $clubLabel[$p.club] } }


# ---------- manual fixes for famous players with missing or wrong Wikidata facts (tools/overrides.tsv) ----------
# one fix per line: <wikidata id> <tab> <field> <tab> <value>; fields: club, lg (league), pos (GK/DF/MF/FW), ret (0 = still playing, 1 = retired), nat, b (birth year)
$ovf = Join-Path $PSScriptRoot 'overrides.tsv'
if (Test-Path $ovf) {
  $byQ = @{}; foreach ($p in $players) { $byQ[$p.q] = $p }
  $nOv = 0
  foreach ($l in Get-Content $ovf -Encoding utf8) {
    if ($l -match '^\s*(#|$)') { continue }
    $a = $l -split "`t"; if ($a.Count -lt 3 -or -not $byQ[$a[0].Trim()]) { continue }
    $p = $byQ[$a[0].Trim()]; $v = $a[2].Trim()
    switch ($a[1].Trim()) { 'club' { $p.club = $v } 'lg' { $p.lg = $v } 'pos' { $p.pos = $v } 'ret' { $p.ret = $v -eq '1' } 'nat' { $p.nat = $v } 'b' { $p.b = [int]$v } }
    $nOv++
  }
  Write-Host "applied $nOv manual fixes"
}

# ---------- unique display names ----------
$byName = $players | Group-Object n
foreach ($g in $byName) {
  if ($g.Count -gt 1) {
    $top = $g.Group | Sort-Object v, f -Descending
    for ($i = 1; $i -lt $top.Count; $i++) { $top[$i].n = "$($top[$i].n) ($(if ($top[$i].b) { $top[$i].b } else { $top[$i].nat }))" }
  }
}
# a second pass in case the year did not disambiguate
$seen = @{}; foreach ($p in ($players | Sort-Object v, f -Descending)) { $base = $p.n; $i = 2; while ($seen.ContainsKey($p.n.ToLower())) { $p.n = "$base #$i"; $i++ }; $seen[$p.n.ToLower()] = 1 }

# ---------- write players.js ----------
$sorted = @($players | Sort-Object @{ e = 'v'; Descending = $true }, @{ e = 'f'; Descending = $true }, n)
$dict = @{ nat = [System.Collections.Generic.List[string]]::new(); club = [System.Collections.Generic.List[string]]::new(); lg = [System.Collections.Generic.List[string]]::new() }
$idx = @{ nat = @{}; club = @{}; lg = @{} }
function Ix($kind, $v) { if (-not $v) { return '' }; if (-not $idx[$kind].ContainsKey($v)) { $idx[$kind][$v] = $dict[$kind].Count; $dict[$kind].Add($v) }; return $idx[$kind][$v] }
$sb = [System.Text.StringBuilder]::new()
foreach ($p in $sorted) {
  $clean = $p.n -replace '[\t\n|]', ' '
  [void]$sb.Append($clean).Append('|').Append((Ix nat $p.nat)).Append('|').Append((Ix club $p.club)).Append('|').Append((Ix lg $p.lg)).Append('|').Append($p.pos).Append('|').Append($p.b).Append('|').Append($(if ($p.ret) { 1 } else { '' })).Append("`n")
}
$js = "/* Guess the Player database: $($sorted.Count) players from Wikidata (CC0), built $(Get-Date -Format 'yyyy-MM-dd') by tools/4-build.ps1.`n   Rows: name|nation|club|league|position|born|retired (indexes into the lists below). Sorted by fame (page views). */`n" +
  "const PDB={nat:" + (ConvertTo-Json @($dict.nat) -Compress) + ",club:" + (ConvertTo-Json @($dict.club) -Compress) + ",lg:" + (ConvertTo-Json @($dict.lg) -Compress) + ",rows:" + (ConvertTo-Json $sb.ToString().TrimEnd("`n") -Compress) + "};`n"
[IO.File]::WriteAllText((Join-Path $root 'guess-the-player\players.js'), $js, [Text.UTF8Encoding]::new($false))
Write-Host ("players.js: {0:N0} players, {1:N1} MB, {2} nations, {3} clubs, {4} leagues" -f $sorted.Count, ($js.Length / 1MB), $dict.nat.Count, $dict.club.Count, $dict.lg.Count)

# ---------- candidates for daily answers: every field present ----------
$rank = 0
$cand = foreach ($p in $sorted) { $rank++; if ($p.nat -and $p.club -and $p.lg -and $p.pos -and $p.b -and $p.b -ge 1900) { "{0}`t{1}`t{2}`t{3}`t{4}`t{5}`t{6}`t{7}`t{8}`t{9}`t{10}`t{11}`t{12}" -f $rank, $p.f, $p.q, $p.n, $p.nat, $p.club, $p.lg, $p.pos, $p.b, [int]$p.ret, [int]$p.sport, [int]$p.nt, $p.v } }
$cand | Set-Content (Join-Path $cache 'candidates.tsv')
Write-Host "candidates with complete data: $(@($cand).Count)"
