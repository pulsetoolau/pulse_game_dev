/* Pulse Wagers sample fixtures: Serie A, Matchweek 16 (as on the main PulseSport site).
   SAMPLE DATA for the prototype: kick-off times are local; odds come from a simple team-strength model
   (Frosinone v Lazio uses the average odds shown on the main site). Swap this file for the live feed later. */
const LEAGUE = { name: 'Serie A', flag: '../Pulse%20Play/shared/flags/it.svg', round: 'Matchweek 16', season: '2026/27' };

// short code, shirt colours [main, second], shirt style, strength 0-1 (used only for the sample odds)
const TEAMS = {
  Frosinone:  { c: 'FRO', k: ['#F7D117', '#1C3F94'], s: 'plain',   r: .70 },
  Lazio:      { c: 'LAZ', k: ['#8FD3F4', '#FFFFFF'], s: 'plain',   r: 1.0 },
  Lecce:      { c: 'LEC', k: ['#F4C430', '#C8102E'], s: 'stripes', r: .50 },
  Inter:      { c: 'INT', k: ['#0068A8', '#111111'], s: 'stripes', r: .95 },
  Sassuolo:   { c: 'SAS', k: ['#00A04B', '#111111'], s: 'stripes', r: .62 },
  Parma:      { c: 'PAR', k: ['#FFFFFF', '#111111'], s: 'plain',   r: .55 },
  'AC Milan': { c: 'MIL', k: ['#C8102E', '#111111'], s: 'stripes', r: .93 },
  Como:       { c: 'COM', k: ['#1E4FA3', '#FFFFFF'], s: 'plain',   r: .85 },
  Roma:       { c: 'ROM', k: ['#8E1F2F', '#F0BC42'], s: 'plain',   r: .90 },
  Juventus:   { c: 'JUV', k: ['#FFFFFF', '#111111'], s: 'stripes', r: .78 },
  Fiorentina: { c: 'FIO', k: ['#6B2C91', '#FFFFFF'], s: 'plain',   r: .62 },
  Bologna:    { c: 'BOL', k: ['#A21C26', '#1A2F5A'], s: 'stripes', r: .72 },
  Torino:     { c: 'TOR', k: ['#7A1E2C', '#FFFFFF'], s: 'plain',   r: .64 },
  Cagliari:   { c: 'CAG', k: ['#B0102B', '#12234E'], s: 'stripes', r: .55 },
  Venezia:    { c: 'VEN', k: ['#111111', '#F37021'], s: 'sleeves', r: .52 },
  Monza:      { c: 'MON', k: ['#D2132A', '#FFFFFF'], s: 'sleeves', r: .50 },
  Genoa:      { c: 'GEN', k: ['#A01D2D', '#14213D'], s: 'stripes', r: .55 },
  Udinese:    { c: 'UDI', k: ['#FFFFFF', '#111111'], s: 'stripes', r: .60 },
  Atalanta:   { c: 'ATA', k: ['#1E71B8', '#111111'], s: 'stripes', r: .74 },
  Napoli:     { c: 'NAP', k: ['#12A0D7', '#FFFFFF'], s: 'plain',   r: .76 }
};

const FIXTURES = [
  ['2026-12-19T04:30', 'Frosinone', 'Lazio', 'Stadio Benito Stirpe', { res: [2.87, 3.85, 2.19], btts: [1.31, 3.20] }],
  ['2026-12-19T06:45', 'Lecce', 'Inter', 'Stadio Via del Mare'],
  ['2026-12-20T01:00', 'Sassuolo', 'Parma', 'Mapei Stadium'],
  ['2026-12-20T04:00', 'AC Milan', 'Como', 'San Siro'],
  ['2026-12-20T06:45', 'Roma', 'Juventus', 'Stadio Olimpico'],
  ['2026-12-20T22:30', 'Fiorentina', 'Bologna', 'Stadio Artemio Franchi'],
  ['2026-12-21T01:00', 'Torino', 'Cagliari', 'Stadio Olimpico Grande Torino'],
  ['2026-12-21T01:00', 'Venezia', 'Monza', 'Stadio Pier Luigi Penzo'],
  ['2026-12-21T04:00', 'Genoa', 'Udinese', 'Stadio Luigi Ferraris'],
  ['2026-12-21T06:45', 'Atalanta', 'Napoli', 'Gewiss Stadium']
].map(([t, h, a, venue, odds], i) => {
  const id = 'sa16-' + (i + 1);
  if (!odds) {
    // sample odds: home edge, a draw share that shrinks as the gap grows, 6% margin
    const d = TEAMS[h].r + .06 - TEAMS[a].r;
    let pH = Math.min(.78, Math.max(.12, .4 + d * .9)), pD = Math.max(.14, .28 - Math.abs(d) * .35), pA = Math.max(.06, 1 - pH - pD);
    const s = pH + pD + pA; pH /= s; pD /= s; pA /= s;
    const pY = Math.min(.72, Math.max(.38, .5 + (TEAMS[h].r + TEAMS[a].r - 1.4) * .35 + (1 - Math.abs(d)) * .05));
    const o = p => Math.max(1.05, Math.round(100 / (p * 1.06)) / 100);
    odds = { res: [o(pH), o(pD), o(pA)], btts: [o(pY), o(1 - pY)] };
  }
  return { id, t: new Date(t), h, a, venue, odds };
});
