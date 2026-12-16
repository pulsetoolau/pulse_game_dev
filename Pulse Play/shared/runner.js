/* Page runner for the Pulse daily mini-games.
   A single game page sets <body data-game="..."> and loads core.js + its game.js before this file: the game starts by itself.
   The all-games page (index.html) calls PulseRunner.mount(id) to switch between games on one page.
   Both need these elements: .wrap > #v-play with #back, #gname, #gbadge, #gtop and #gbody. */
const PulseRunner = (() => {
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const readJSON = (k, def) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? def; } catch (e) { return def; } };
const writeJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const R = {
  homeHref: '../index.html',   // "Back to all games" on the result screen; null on the all-games page
  beforeStart: null,           // optional: id => Promise, e.g. load a game's data files on first use
  onFinish: null,              // optional: (id, record, practice) => void
  nextGame: null,              // optional: id => the game to offer next on the result screen, or null
  goTo: null,                  // optional: id => open that game (the all-games page)
  onBack: null,                // optional: () => void, what Back does on a game's start screen (e.g. show the home view)
  leave: () => leave(),        // close the open game; false if the player chose to stay
  mount
};

let id = null, g = null, body = null, side = null, store = {}, plog = [], RUN = null;
let lastPick = { lv: 'easy', practice: PRACTICE_ON && location.hash === '#practice' };
const saveStore = () => writeJSON('pulse-daily-' + id, store);
const savePlog = () => writeJSON('pulse-practice-' + id, plog.slice(0, 50));

function header(lv, practice) {
  $('#gname').textContent = g.ic + ' ' + g.name;
  $('#gbadge').innerHTML = (practice ? '<span class="lvbadge lv-practice">Practice</span> ' : '') + (lv ? `<span class="lvbadge lv-${lv}">${LVN[lv]}</span>` : '');
  $('#gtop').innerHTML = '';
}
function stopRun() { if (!RUN) return; RUN.api.alive = false; RUN.timers.forEach(f => f()); RUN = null; }

// right-hand column: How to play + finished practice games
const when = iso => { if (iso === todayKey()) return 'Today'; const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
function drawSide() {
  const counts = Object.keys(g.lv).map(lv => [lv, plog.filter(p => p.lv === lv).length]);
  side.innerHTML = `${HOWTO[id] ? `<div class="howto"><h4>How to play</h4>${HOWTO[id]}</div>` : ''}
    ${PRACTICE_ON ? `<div class="howto pdone"><h4>Practice completed <span class="devtag">Dev</span></h4>
      ${plog.length ? `<div class="pcounts">${counts.map(([lv, n]) => `<span><b class="lv-${lv}">${n}</b><small>${LVN[lv]}</small></span>`).join('')}</div>
      <div class="plist">${plog.slice(0, 8).map(p => `<div class="pitem${p.won ? '' : ' lost'}"><span class="lvbadge lv-${p.lv}">${LVN[p.lv]}</span><span class="ptxt">${esc(p.txt || '')}</span><small>${when(p.d)}</small></div>`).join('')}</div>`
      : `<p>No practice games yet. Choose <b>Practice (random)</b> to play as many puzzles as you like.</p>`}
    </div>` : ''}`;
}

function intro() {
  stopRun(); header(null, false);
  const k = todayKey(), done = store[k];
  const off = !done && g.today && !g.today();   // a training game that is not in today's lineup
  if (!g.lv[lastPick.lv]) lastPick.lv = 'easy';
  let sel = lastPick.lv, practice = PRACTICE_ON && (done || off ? true : lastPick.practice);
  const [c1, c2] = TCOL[id];
  const draw = () => {
    const hero = `<div class="hero${done ? ' hdone' : ''}" style="--t1:${c1};--t2:${c2}"><div class="hart">${ART[id]}</div><div class="htx">
        ${done ? `<div><span class="dtag dtag-done">✓ Done today</span> <span class="hres"><b class="lv-${done.lv}">${LVN[done.lv]}</b> · ${esc(done.txt)}</span></div>` : `<div>${g.tag || DTAG}</div>`}
        <h2>${esc(g.name)}</h2><p>${done ? (PRACTICE_ON ? 'Come back tomorrow for a new puzzle, or practise with a random one below.' : 'Come back tomorrow for a new puzzle.') : esc(g.d)}</p></div></div>`;
    if (off && !PRACTICE_ON) {
      body.innerHTML = `<div class="intro">${hero}<p class="note2">${esc(g.notToday())}</p></div>`;
      return;
    }
    if (done && !PRACTICE_ON) {   // launched site: one go per day, nothing more to start
      body.innerHTML = `<div class="intro">${hero}<p class="note2">A new ${esc(g.name)} puzzle unlocks at midnight.</p></div>`;
      return;
    }
    body.innerHTML = `<div class="intro">
      ${hero}
      ${PRACTICE_ON ? `<h4 class="lvh">Mode</h4>
      <div class="seg" role="group" aria-label="Mode" style="justify-self:start">
        <button data-m="0" class="${practice ? '' : 'on'}" ${done || off ? 'disabled style="opacity:.45;cursor:not-allowed"' : ''}>Today's puzzle</button>
        <button data-m="1" class="${practice ? 'on' : ''}">Practice (random) <span class="devtag">Dev</span></button>
      </div>` : ''}
      ${off ? `<p class="note2" style="text-align:left;margin:-4px 0 0">${esc(g.notToday())} Practice only for now.</p>` : ''}
      <h4 class="lvh">Choose your difficulty</h4>
      <div class="lvl3">${Object.keys(g.lv).map(lv => `<button class="lv3 lv3-${lv}${sel === lv ? ' on' : ''}" data-lv="${lv}"><span class="lvn lv-${lv}">${LVN[lv]}</span><span class="lvd">${esc(g.lv[lv])}</span></button>`).join('')}</div>
      <button class="go" id="start">${practice ? 'Start practice' : 'Start'} · ${LVN[sel]}</button>
      <p class="note2">${practice ? 'Practice: a random puzzle every time.' : 'Today\'s puzzle is the same for everyone and changes at midnight. One go per day.'}</p>
    </div>`;
    body.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { sel = b.dataset.lv; draw(); });
    body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.disabled) return; practice = b.dataset.m === '1'; draw(); });
    $('#start').onclick = () => { lastPick = { lv: sel, practice: done || off ? lastPick.practice : practice }; start(sel, practice); };
  };
  draw();
}

async function start(lv, practice) {
  practice = practice && PRACTICE_ON;
  if (!practice && (store[todayKey()] || (g.today && !g.today()))) return intro();   // one go a day, today's lineup only
  stopRun(); header(lv, practice); scrollTo(0, 0);
  if (R.beforeStart) {
    body.innerHTML = '<div class="loading">Loading…</div>';
    const forId = id;
    try { await R.beforeStart(id); } catch (e) { body.innerHTML = `<div class="note">Could not load this game: ${esc(e.message || String(e))}</div>`; return; }
    if (forId !== id) return;   // the player switched game while it was loading
  }
  body.innerHTML = '';
  const k = todayKey(), timers = [], keys = [], gid = id;
  const api = {
    id, lv, practice, alive: true, el: body,
    r: practice ? rng('p' + Math.random()) : rng(k + '|' + id + '|' + lv),
    top: h => { $('#gtop').innerHTML = h; },
    every: (f, ms) => { const t = setInterval(() => { if (api.alive) f(); }, ms); timers.push(() => clearInterval(t)); return t; },
    after: (f, ms) => { const t = setTimeout(() => { if (api.alive) f(); }, ms); timers.push(() => clearTimeout(t)); },
    key: f => keys.push(f),
    finish: res => {
      if (!api.alive || gid !== id) return; api.alive = false; timers.forEach(f => f()); RUN = null;
      const rec = { lv, xp: res.xp, pts: PTS[lv], txt: res.txt, frac: Math.max(0, Math.min(1, res.f ?? 1)) };
      const extra = g.onDone ? g.onDone(rec, practice) : '';   // e.g. the stat gain of a training game
      if (!practice) { store[k] = rec; saveStore(); }
      else { plog.unshift({ d: todayKey(), lv, txt: res.txt, won: rec.frac > 0 }); savePlog(); drawSide(); }
      if (R.onFinish) R.onFinish(id, rec, practice);
      if (typeof PulseNav !== 'undefined') PulseNav.refresh();   // XP and Volts in the top bar
      result({ ...rec, html: extra + (res.html || '') }, practice);
    }
  };
  RUN = { api, timers, keys };
  try { g.run(api); } catch (e) { body.innerHTML = `<div class="note">Something went wrong starting this game: ${esc(e.message)}</div>`; }
}

function result(r, practice) {
  header(r.lv, practice); scrollTo(0, 0);
  const top = r.frac >= .999, nx = R.nextGame ? R.nextGame(id) : null;
  body.innerHTML = `<div class="res"><div class="big">${top ? '🏆' : TICK(64)}</div><div style="font-weight:800">${practice ? 'Practice complete' : 'Done for today'}</div>
    <div class="rw"><b>+${r.xp} XP</b> · <i>+${r.pts} pts</i></div><div class="rt">${esc(r.txt || '')}</div>${r.html || ''}
    ${PRACTICE_ON ? `<button class="go" id="again">${practice ? 'Practise again' : 'Practise with a random puzzle'} <span class="devtag">Dev</span></button>` : ''}
    ${nx ? `<button class="go${PRACTICE_ON ? ' alt' : ''}" id="nextg">Next game: ${esc(G[nx].name)}</button>` : ''}
    ${R.homeHref ? `<a class="go alt" href="${R.homeHref}" style="text-decoration:none">Back to all games</a>` : ''}</div>`;
  if (PRACTICE_ON) $('#again').onclick = () => start(r.lv, true);
  if (nx) $('#nextg').onclick = () => R.goTo(nx);
}

// Show a game: on a single game page this happens once; on the all-games page every time a game is picked.
// Leave the open game (for pages with a home view). Asks first if a round is being played.
// "Leave this game?" asked in the page: browser confirm() is blocked in embedded frames such as a Claude link.
function askLeave(yes) {
  if ($('#pr-ask')) return;
  const d = document.createElement('div'); d.id = 'pr-ask';
  d.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:rgba(0,0,0,.6);padding:16px';
  const btn = 'flex:1;min-height:44px;border-radius:10px;font:inherit;cursor:pointer;color:#fff;';
  d.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Leave this game" style="background:#171922;color:#fff;border:1px solid #2a2d3a;border-radius:14px;padding:20px;max-width:340px;width:100%;font:15px/1.45 system-ui,sans-serif;text-align:center">
    <b style="font-size:17px">Leave this game?</b><p style="margin:8px 0 16px;color:#aab">Your progress in this round will be lost.</p>
    <div style="display:flex;gap:10px"><button id="pr-stay" style="${btn}border:1px solid #3a3e50;background:#22252f">Keep playing</button>
    <button id="pr-go" style="${btn}border:0;background:#e5484d;font-weight:700">Leave</button></div></div>`;
  document.body.appendChild(d);
  const close = () => d.remove();
  d.onclick = e => { if (e.target === d) close(); };
  d.querySelector('#pr-stay').onclick = close;
  d.querySelector('#pr-go').onclick = () => { close(); yes(); };
  d.querySelector('#pr-stay').focus();
}

function leave() {
  if (RUN && RUN.api.alive) { askLeave(() => { stopRun(); location.hash = ''; }); return false; }
  stopRun(); id = null; return true;
}

function mount(newId) {
  if (!G[newId]) return false;
  if (RUN && RUN.api.alive && newId !== id) { askLeave(() => { stopRun(); location.hash = newId; }); return false; }
  stopRun();
  id = newId; g = G[id]; body = $('#gbody');
  document.body.dataset.game = id;   // per-game styling, e.g. the landmarks background
  store = readJSON('pulse-daily-' + id, {}) || {};
  plog = readJSON('pulse-practice-' + id, []) || [];
  const wrap = body.closest('.wrap');
  wrap.classList.add('glayout');
  side = $('#gside');
  if (!side) { side = document.createElement('aside'); side.id = 'gside'; side.setAttribute('aria-label', 'How to play and practice history'); wrap.appendChild(side); }
  // Back: during a game, confirm and return to the game's start screen; on the start screen, use the page's onBack (e.g. go to its home view) if it has one
  $('#back').onclick = () => { if (RUN && RUN.api.alive) return askLeave(intro); if (R.onBack && !RUN) return R.onBack(); intro(); };
  document.title = g.name + ' · Pulse Play';
  drawSide(); intro(); scrollTo(0, 0);
  return true;
}

document.addEventListener('keydown', e => { if (RUN && RUN.api.alive && e.target.tagName !== 'INPUT') RUN.keys.forEach(f => f(e)); });
if (document.body.dataset.game) mount(document.body.dataset.game);
return R;
})();
