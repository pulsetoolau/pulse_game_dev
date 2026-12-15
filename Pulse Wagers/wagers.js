/* Pulse Wagers: pick a side with Pulse Points (no real money).
   Everyone starts with 1,000 P. A wager can be cancelled for a full refund until kick-off.
   Saved in this browser under 'pulse-wagers': { bal, list:[{id, m, mk, pick, odds, stake, t, st}] }.
   There is no live results feed yet: wagers wait for a result after kick-off. On localhost a dev button
   settles them with simulated results (weighted by the odds) so the whole flow can be tried. */
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DEV = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);
const START = 1000, MIN = 10;
const load = () => { try { return JSON.parse(localStorage.getItem('pulse-wagers') || 'null') || { bal: START, list: [] }; } catch (e) { return { bal: START, list: [] }; } };
let S = load();
const save = () => { localStorage.setItem('pulse-wagers', JSON.stringify(S)); if (typeof PulseNav !== 'undefined') PulseNav.refresh(); };
const M = id => FIXTURES.find(f => f.id === id);
const MK = { res: 'Match result', btts: 'Both teams to score' };
const pickName = (m, mk, p) => mk === 'res' ? [m.h + ' to win', 'Draw', m.a + ' to win'][p] : ['Both teams score', 'Not both teams score'][p];
const pickShort = (m, mk, p) => mk === 'res' ? [TEAMS[m.h].c, 'DRAW', TEAMS[m.a].c][p] : ['YES', 'NO'][p];
const started = m => Date.now() >= m.t.getTime();
const fmtP = n => Math.round(n).toLocaleString();
const day = d => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const wd = d => d.toLocaleDateString(undefined, { weekday: 'short' });
const hm = d => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');

// team shirt: plain, striped or with contrasting sleeves
let sid = 0;
function shirt(team, size = 22) {
  const T = TEAMS[team], [a, b] = T.k, id = 'sh' + (++sid);
  const body = 'M8 3 4 5.2 1.5 10l3.3 1.8L6.5 9v12.5h11V9l1.7 2.8L22.5 10 20 5.2 16 3c-.6 1.4-2.2 2.3-4 2.3S8.6 4.4 8 3z';
  const fill = T.s === 'stripes' ? `<g clip-path="url(#${id})"><rect width="24" height="24" fill="${a}"/>${[7.2, 11.2, 15.2].map(x => `<rect x="${x}" y="0" width="2" height="24" fill="${b}"/>`).join('')}</g>`
    : T.s === 'sleeves' ? `<g clip-path="url(#${id})"><rect width="24" height="24" fill="${a}"/><rect x="0" width="6.5" height="24" fill="${b}"/><rect x="17.5" width="6.5" height="24" fill="${b}"/></g>`
    : `<path d="${body}" fill="${a}"/>`;
  return `<svg class="wshirt" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>${fill}<path d="${body}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><path d="M8 3c.6 1.4 2.2 2.3 4 2.3S15.4 4.4 16 3" fill="none" stroke="${T.s === 'plain' ? b : 'rgba(0,0,0,.4)'}" stroke-width="1.1"/></svg>`;
}

let cur = FIXTURES.find(f => !started(f)) || FIXTURES[0], mk = 'res', pick = -1, stake = 100, view = location.hash === '#mine' ? 'mine' : 'match';

// ── left: fixture list ──
function drawList() {
  const first = FIXTURES[0].t, last = FIXTURES[FIXTURES.length - 1].t;
  $('#wlist').innerHTML = `<div class="whead"><img class="wflag" src="${LEAGUE.flag}" alt=""><div><div class="eyebrow">${LEAGUE.name} · ${LEAGUE.season}</div><h2>${LEAGUE.round}</h2></div></div>
   <p class="sub">${day(first)} – ${day(last)} · ${FIXTURES.length} games</p>
   <div class="fxs">${FIXTURES.map(m => {
    const n = S.list.filter(w => w.m === m.id && w.st === 'open').length, r = S.sim && S.sim[m.id];
    return `<button class="fx${m.id === cur.id ? ' cur' : ''}" data-m="${m.id}">
     <span class="fxd">${day(m.t)}<small>${wd(m.t)}</small><small>${r ? 'FT' : hm(m.t)}</small></span>
     <span class="fxt"><span>${shirt(m.h, 18)}${esc(m.h)}</span><span>${shirt(m.a, 18)}${esc(m.a)}</span></span>
     ${r ? `<span class="fxs2"><b>${r[0]}</b><b>${r[1]}</b></span>` : ''}
     ${n ? `<span class="fxw" title="${n} open wager${n > 1 ? 's' : ''}"><i class="pc">P</i>${n}</span>` : ''}
     <span class="fxo">${m.odds.res.map(o => `<i>${o.toFixed(2)}</i>`).join('')}</span></button>`;
   }).join('')}</div>
   <p class="foot">Sample fixtures and odds for the prototype.</p>`;
  document.querySelectorAll('.fx').forEach(b => b.onclick = () => { cur = M(b.dataset.m); pick = -1; view = 'match'; history.replaceState(null, '', location.pathname); draw(); if (innerWidth < 1100) $('#wmain').scrollIntoView({ behavior: 'smooth' }); });
}

// ── middle: the match and the wager panel ──
function drawMatch() {
  const m = cur, H = TEAMS[m.h], A = TEAMS[m.a], o = m.odds[mk], r = S.sim && S.sim[m.id], closed = started(m) || r;
  const opts = mk === 'res' ? [[shirt(m.h, 30), H.c], ['<span class="dr">=</span>', 'DRAW'], [shirt(m.a, 30), A.c]] : [['<span class="dr">✓</span>', 'YES'], ['<span class="dr">✕</span>', 'NO']];
  const imp = o.map(x => 1 / x), sum = imp.reduce((a, b) => a + b), pr = imp.map(x => Math.round(x / sum * 100));
  const lean = pr.indexOf(Math.max(...pr)), ln = mk === 'res' ? [m.h + ' to win', 'Draw', m.a + ' to win'][lean] : ['Both teams to score', 'Not both teams to score'][lean];
  const ret = pick >= 0 ? stake * o[pick] : 0, mine = S.list.filter(w => w.m === m.id);
  $('#wmain').innerHTML = `
   <div class="mhead"><div class="mmeta">${wd(m.t)}, ${day(m.t)} · ${hm(m.t)} <span class="dot">·</span> 🏟 ${esc(m.venue)}</div>
    <div class="mteams"><div class="mt"><span class="mtn">${esc(m.h)}</span>${shirt(m.h, 54)}</div>
     <div class="mko">${r ? `<b>${r[0]} – ${r[1]}</b><small>Full time · simulated</small>` : `<b>V</b><small>${started(m) ? 'Kicked off' : 'Kick-off ' + wd(m.t) + ' ' + hm(m.t)}</small>`}</div>
     <div class="mt">${shirt(m.a, 54)}<span class="mtn">${esc(m.a)}</span></div></div></div>
   <section class="wcard">
    <div class="wch"><span class="wci">🪙</span>WAGER</div>
    <div class="seg mks">${Object.keys(MK).map(k => `<button data-k="${k}" class="${k === mk ? 'on' : ''}">${MK[k]}</button>`).join('')}</div>
    <div class="wq"><div><h3>${mk === 'res' ? 'Who will win?' : 'Will both teams score?'}</h3><p class="sub">${closed ? 'Wagers closed: this game has kicked off.' : 'Pick a side before kick-off.'}</p></div>
     <label class="stk"><i class="pc">P</i><input id="wst" type="number" min="${MIN}" step="10" value="${stake}" ${closed ? 'disabled' : ''} aria-label="Stake in Pulse Points"></label></div>
    <div class="wopts n${opts.length}">${opts.map(([ic, t], i) => `<button class="wopt${i === pick ? ' on' : ''}" data-p="${i}" ${closed ? 'disabled' : ''}>${ic}<b>${t}</b><small>${o[i].toFixed(2)}</small></button>`).join('')}</div>
    <div class="chips">${[10, 50, 100, 250].map(v => `<button data-v="${v}" ${closed ? 'disabled' : ''}>${v}</button>`).join('')}<button data-v="all" ${closed ? 'disabled' : ''}>All in</button></div>
    <div class="wret"><span>${pick >= 0 ? `${esc(pickName(m, mk, pick))} at <b>${o[pick].toFixed(2)}</b>` : 'Choose an outcome'}</span><span>Returns <b><i class="pc">P</i>${fmtP(ret)}</b></span></div>
    <button class="go" id="wgo" ${closed || pick < 0 ? 'disabled' : ''}>${pick < 0 ? 'Pick a side' : `Place wager · ${fmtP(stake)} P`}</button>
    <div class="msg" id="wmsg"></div>
   </section>
   <section class="wcard">
    <div class="wch"><span class="wci">📊</span>MARKET LEAN</div>
    <div class="lean"><small>MARKET PROBABILITY</small><h3>${esc(ln)} <b>${pr[lean]}%</b></h3>
     <div class="pbar">${pr.map((p, i) => `<i style="flex:${p}" class="${i === lean ? 'hi' : ''}"></i>`).join('')}</div>
     <div class="plab">${pr.map((p, i) => `<span><b>${p}%</b>${mk === 'res' ? [H.c + ' win', 'Draw', A.c + ' win'][i] : ['Yes', 'No'][i]}</span>`).join('')}</div></div>
   </section>
   ${mine.length ? `<section class="wcard"><div class="wch"><span class="wci">🧾</span>YOUR WAGERS ON THIS GAME</div>${mine.map(slipRow).join('')}</section>` : ''}`;
  document.querySelectorAll('.mks button').forEach(b => b.onclick = () => { mk = b.dataset.k; pick = -1; drawMatch(); });
  document.querySelectorAll('.wopt').forEach(b => b.onclick = () => { pick = +b.dataset.p; drawMatch(); });
  document.querySelectorAll('.chips button').forEach(b => b.onclick = () => { stake = b.dataset.v === 'all' ? Math.max(MIN, Math.floor(S.bal)) : +b.dataset.v; drawMatch(); });
  const inp = $('#wst'); inp.onchange = () => { stake = Math.max(MIN, Math.round(+inp.value || MIN)); drawMatch(); };
  $('#wgo').onclick = place; bindCancel();
}
function place() {
  const m = cur, msg = t => { $('#wmsg').textContent = t; };
  if (pick < 0 || started(m)) return;
  if (stake < MIN) return msg(`The minimum wager is ${MIN} P`);
  if (stake > S.bal) return msg(`Not enough Pulse Points: you have ${fmtP(S.bal)} P`);
  S.bal -= stake; S.list.unshift({ id: Date.now().toString(36), m: m.id, mk, pick, odds: m.odds[mk][pick], stake, t: Date.now(), st: 'open' }); save();
  const p = pickName(m, mk, pick); pick = -1; draw(); $('#wmsg').textContent = `Wager placed: ${p} ✓`;
}

// ── right: balance and wager slip ──
function slipRow(w) {
  const m = M(w.m); if (!m) return '';
  const tag = { open: started(m) ? 'Waiting for result' : 'Open', won: 'Won', lost: 'Lost', void: 'Refunded' }[w.st];
  return `<div class="slip s-${w.st}"><div class="sl1"><span>${shirt(m.h, 15)}${TEAMS[m.h].c} v ${TEAMS[m.a].c}${shirt(m.a, 15)}</span><em>${tag}</em></div>
   <div class="sl2"><b>${esc(pickName(m, w.mk, w.pick))}</b> @ ${w.odds.toFixed(2)}</div>
   <div class="sl3"><span>Stake <b>${fmtP(w.stake)} P</b></span><span>${w.st === 'won' ? `Won <b class="g">+${fmtP(w.stake * w.odds)} P</b>` : w.st === 'lost' ? '<b class="r">0 P</b>' : `Returns <b>${fmtP(w.stake * w.odds)} P</b>`}</span>
   ${w.st === 'open' && !started(m) ? `<button class="cx" data-c="${w.id}">Cancel</button>` : ''}</div></div>`;
}
function bindCancel() {
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const w = S.list.find(x => x.id === b.dataset.c); if (!w || w.st !== 'open' || started(M(w.m))) return; S.bal += w.stake; S.list = S.list.filter(x => x !== w); save(); draw(); });
}
function drawSlip() {
  const open = S.list.filter(w => w.st === 'open'), done = S.list.filter(w => w.st !== 'open');
  const atStake = open.reduce((s, w) => s + w.stake, 0), won = done.filter(w => w.st === 'won').length;
  $('#wslip').innerHTML = `<section class="howto bal"><div class="eyebrow">Pulse Points</div><div class="bv"><i class="pc big">P</i><b>${fmtP(S.bal)}</b></div>
    <div class="bstats"><span><b>${fmtP(atStake)}</b>on open wagers</span><span><b>${won}/${done.length}</b>won</span></div></section>
   <section class="howto" id="mine"><h4>Open wagers · ${open.length}</h4>${open.length ? open.map(slipRow).join('') : '<p class="sub">No open wagers. Pick a game and a side.</p>'}</section>
   ${done.length ? `<section class="howto"><h4>Settled</h4>${done.slice(0, 20).map(slipRow).join('')}</section>` : ''}
   <section class="howto"><h4>How it works</h4><p>Wager <b>Pulse Points</b> on a game: there is no real money involved. Everyone starts with ${fmtP(START)} P. Pick an outcome, set your stake (minimum ${MIN} P) and place it before kick-off. If you're right you get your stake times the odds back. You can cancel for a full refund until kick-off.</p></section>
   ${DEV ? `<section class="howto devbox"><h4>Dev <span class="devtag">Dev</span></h4><p class="sub">No results feed yet. Settle the open wagers with simulated results (weighted by the odds), or reset your Points.</p><div class="row"><button class="btn" id="dsim">Simulate results</button><button class="btn" id="drst">Reset to ${fmtP(START)} P</button></div></section>` : ''}`;
  bindCancel();
  if (DEV) {
    $('#dsim').onclick = () => { S.sim = S.sim || {};
      for (const m of FIXTURES) if (!S.sim[m.id]) { const [h, d] = m.odds.res.map(o => 1 / o), s = m.odds.res.reduce((a, o) => a + 1 / o, 0), u = Math.random() * s, g = () => Math.floor(-Math.log(Math.random() || .01) * 1.3);
        let hg = g(), ag = g(); if (u < h) { if (hg <= ag) hg = ag + 1; } else if (u < h + d) ag = hg; else if (ag <= hg) ag = hg + 1; S.sim[m.id] = [hg, ag]; }
      for (const w of S.list) if (w.st === 'open') { const [hg, ag] = S.sim[w.m], out = w.mk === 'res' ? (hg > ag ? 0 : hg === ag ? 1 : 2) : (hg && ag ? 0 : 1); w.st = out === w.pick ? 'won' : 'lost'; if (w.st === 'won') S.bal += w.stake * w.odds; }
      save(); draw(); };
    $('#drst').onclick = () => { S = { bal: START, list: [] }; save(); draw(); };
  }
}
function draw() { drawList(); drawMatch(); drawSlip(); document.body.classList.toggle('show-mine', view === 'mine'); }
addEventListener('hashchange', () => { view = location.hash === '#mine' ? 'mine' : 'match'; draw(); if (view === 'mine') $('#mine').scrollIntoView({ behavior: 'smooth' }); });
addEventListener('storage', () => { S = load(); draw(); });
draw(); if (view === 'mine') setTimeout(() => $('#mine').scrollIntoView(), 50);
})();
