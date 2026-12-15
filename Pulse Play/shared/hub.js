/* Shared logic for the all-games pages (index.html, ui-b.html, ui-c.html).
   Each page has its own layout and calls Hub.init({ draw, home }):
     draw()  redraws the page's menus (called after every game and on every page change)
     home    true if the page has a home view (shown when no game is picked); Hub.cur is then null
   Bonuses:
     Daily mini-games: finish all four on the same day for VOLT_REWARD Volt(s).
     Pulse Player training: finish all four of the day's training games for +SET_BONUS to every stat (pulse-squad/games.js). */
const Hub = (() => {
const DAILY = [['gplayer', 'Guess the Player'], ['gclub', 'Guess the Team'], ['gt', 'Guess the National Team'], ['quiz', 'Pick the Answer']];
const DAILY_IDS = DAILY.map(d => d[0]);
const VOLT_REWARD = 1;
const rec = (id, day = dayKey()) => readDaily(id)[day];
const dailyDone = () => DAILY_IDS.filter(id => rec(id));
const trainDone = () => todayLineup().filter(id => rec(id));
// every day on which all four daily mini-games were finished
const voltDays = () => { const S = DAILY_IDS.map(readDaily); return Object.keys(S[0]).filter(d => S.every(s => s[d])); };
const volts = () => voltDays().length * VOLT_REWARD;
const ALL = () => [...DAILY_IDS, ...todayLineup()];   // today's 8 games: 4 dailies, then 4 training games

const PULSE = '<svg width="14" height="14" viewBox="0 0 24 24"><polyline points="2,13 7,13 10,5 14,19 17,11 22,11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHECK = '<svg width="14" height="14" viewBox="0 0 24 24"><polyline points="5,12.5 10,17 19,7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const H = { cur: null, DAILY, VOLT_REWARD, rec, dailyDone, trainDone, volts, ALL, CHECK, PULSE };

// one game in a list: icon, name, today's status
H.row = (id, cls = '') => {
  const r = rec(id), [c1, c2] = TCOL[id], g = G[id], train = !!g.stat;
  const name = train ? g.name : DAILY.find(d => d[0] === id)[1];
  const sub = r ? `${LVN[r.lv]} · ${esc(r.txt)}` : train ? `Trains ${SN[g.stat][2]}` : 'Today\'s puzzle waiting';
  return `<a class="lrow ${cls}${r ? ' isdone' : ''}${id === H.cur ? ' cur' : ''}" href="#${id}" data-g="${id}"${id === H.cur ? ' aria-current="page"' : ''}>`
    + `<span class="lic" style="--t1:${c1};--t2:${c2}">${ART[id]}</span><span class="ltx"><b>${esc(name)}${train ? ' ' + g.tag : ''}</b><small>${sub}</small></span>`
    + (r ? `<span class="lbadge ok" title="Done today">${CHECK}</span>` : `<span class="lbadge" title="Today's game">${PULSE}</span>`) + '</a>';
};
H.dailyRows = cls => DAILY_IDS.map(id => H.row(id, cls)).join('');
H.trainRows = cls => todayLineup().map(id => H.row(id, cls)).join('');

// bonus cards: progress pips for today, and whether the bonus is earned
H.voltCard = () => {
  const n = dailyDone().length, got = n === 4;
  return `<div class="bonus bonus-volt${got ? ' got' : ''}"><div class="bh"><span class="bi">⚡</span><b>Daily bonus</b><span class="bv">+${VOLT_REWARD} Volt</span></div>`
    + `<div class="bpips">${DAILY_IDS.map(id => `<i class="${rec(id) ? 'on' : ''}" title="${esc(DAILY.find(d => d[0] === id)[1])}"></i>`).join('')}</div>`
    + `<small>${got ? '✓ Earned today. All four mini-games done.' : `Finish all 4 mini-games today · ${n}/4 done`}</small>`
    + `<div class="btot">Your Volts <b>⚡ ${volts()}</b></div></div>`;
};
H.setCard = () => {
  const done = trainedToday(), got = done.length === 4;
  return `<div class="bonus bonus-set${got ? ' got' : ''}"><div class="bh"><span class="bi">🎯</span><b>Training bonus</b><span class="bv">+${SET_BONUS} all stats</span></div>`
    + `<div class="bpips">${STATS.map(([k, a, n, c]) => `<i class="${done.includes(k) ? 'on' : ''}" style="--pc:${c}" title="${n}"></i>`).join('')}</div>`
    + `<small>${got ? `✓ Earned today. Every stat +${SET_BONUS}.` : `Train all 4 stats today · ${done.length}/4 done`}</small></div>`;
};
// the four stat values with bars
H.statsHTML = () => { const st = squadStats();
  return STATS.map(([k, a, n, c]) => `<div class="sqs" title="${n}"><span style="color:${c}">${SANI[k]}${a}</span><b>${fmtS(st[k])}</b><i class="pb"><i style="width:${st[k]}%;background:${c}"></i></i></div>`).join(''); };
// overall rating: the average of the four stats
H.ovr = () => { const st = squadStats(); return Math.floor((st.fin + st.vis + st.spd + st.tkl) / 4); };
// dev only: every training game with the next day it's in the lineup
H.devList = () => STATS.map(([k, a, n, c]) => `<div class="devh" style="color:${c}">${a} · ${n}</div>`
  + POOL[k].map(id => `<a class="devg${id === H.cur ? ' cur' : ''}" href="#${id}"><span>${G[id].ic}</span><b>${esc(G[id].name)}</b><small>${nextInLineup(id)}</small></a>`).join('')).join('');

// finishing the fourth daily mini-game of the day earns the Volt: say so on the result screen
DAILY_IDS.forEach(id => { const g = G[id], prev = g.onDone;
  g.onDone = (r, practice) => { const x = prev ? prev(r, practice) : '';
    if (practice || DAILY_IDS.some(o => o !== id && !rec(o))) return x;
    return x + `<div class="note bonus-note volt-note">⚡ <b>Daily bonus!</b> All four mini-games done today: <b>+${VOLT_REWARD} Volt</b>. You now have ${volts() + VOLT_REWARD}.</div>`; }; });

// Guess the Player's database (4 MB) loads only when that game is first played
const loaded = {};
const loadScript = src => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('could not load ' + src)); }; document.head.appendChild(s); }));

H.init = ({ draw, home = false }) => {
  H.draw = draw;
  PulseRunner.homeHref = home ? '#' : null;
  PulseRunner.beforeStart = id => id === 'gplayer' ? loadScript('guess-the-player/players.js').then(() => loadScript('guess-the-player/daily.js')) : Promise.resolve();
  PulseRunner.onFinish = () => draw();
  PulseRunner.nextGame = id => { const L = ALL(), i = L.indexOf(id); for (let j = 1; j < L.length; j++) { const g = L[(i + j) % L.length]; if (!rec(g)) return g; } return null; };
  PulseRunner.goTo = id => { location.hash = id; };
  if (home) PulseRunner.onBack = () => { location.hash = ''; };
  const show = id => {
    if (id === 'train') id = todayLineup().find(g => !rec(g)) || todayLineup()[0];   // the top bar's "Pulse Player training" link
    if (!G[id]) {
      if (home) { if (H.cur && !PulseRunner.leave()) { history.replaceState(null, '', '#' + H.cur); return; }
        H.cur = null; document.body.classList.remove('ingame', 'squad-game'); document.title = 'Pulse Play'; draw(); scrollTo(0, 0); return; }
      id = ALL().find(g => !rec(g)) || DAILY_IDS[0];
    }
    if (id === H.cur) return;
    if (!PulseRunner.mount(id)) { history.replaceState(null, '', H.cur ? '#' + H.cur : location.pathname); return; }
    H.cur = id; document.body.classList.add('ingame'); document.body.classList.toggle('squad-game', !!G[id].stat); document.title = 'Pulse Play · ' + G[id].name;
    if (location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
    draw();
  };
  addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
};
return H;
})();
