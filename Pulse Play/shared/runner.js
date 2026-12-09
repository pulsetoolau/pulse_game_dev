/* Page runner for a single Pulse daily mini-game.
   Each game folder sets <body data-game="..."> and loads core.js + its game.js before this file. */
(() => {
const id = document.body.dataset.game, g = G[id];
const body = $('#gbody');
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const LSK = 'pulse-daily-' + id;
let store = {};
try { store = JSON.parse(localStorage.getItem(LSK) || '{}') || {}; } catch (e) {}
const saveStore = () => { try { localStorage.setItem(LSK, JSON.stringify(store)); } catch (e) {} };
let RUN = null;
let lastPick = { lv: 'easy', practice: location.hash === '#practice' };

// Finished practice games, newest first (kept in this browser, up to 50).
const PSK = 'pulse-practice-' + id;
let plog = [];
try { plog = JSON.parse(localStorage.getItem(PSK) || '[]') || []; } catch (e) {}
const savePlog = () => { try { localStorage.setItem(PSK, JSON.stringify(plog.slice(0, 50))); } catch (e) {} };

// Page layout: the game in the middle, "How to play" and "Practice completed" in a column on the right.
const wrap = body.closest('.wrap');
wrap.classList.add('glayout');
const side = document.createElement('aside'); side.id = 'gside'; side.setAttribute('aria-label', 'How to play and practice history');
wrap.appendChild(side);
const when = iso => { if (iso === todayKey()) return 'Today'; const d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
function drawSide() {
  const lvs = Object.keys(g.lv), counts = lvs.map(lv => [lv, plog.filter(p => p.lv === lv).length]);
  side.innerHTML = `${HOWTO[id] ? `<div class="howto"><h4>How to play</h4>${HOWTO[id]}</div>` : ''}
    <div class="howto pdone"><h4>Practice completed</h4>
      ${plog.length ? `<div class="pcounts">${counts.map(([lv, n]) => `<span><b class="lv-${lv}">${n}</b><small>${LVN[lv]}</small></span>`).join('')}</div>
      <div class="plist">${plog.slice(0, 8).map(p => `<div class="pitem${p.won ? '' : ' lost'}"><span class="lvbadge lv-${p.lv}">${LVN[p.lv]}</span><span class="ptxt">${esc(p.txt || '')}</span><small>${when(p.d)}</small></div>`).join('')}</div>`
      : `<p>No practice games yet. Choose <b>Practice (random)</b> to play as many puzzles as you like.</p>`}
    </div>`;
}

function header(lv, practice) {
  $('#gname').textContent = g.ic + ' ' + g.name;
  $('#gbadge').innerHTML = (practice ? '<span class="lvbadge lv-practice">Practice</span> ' : '') + (lv ? `<span class="lvbadge lv-${lv}">${LVN[lv]}</span>` : '');
  $('#gtop').innerHTML = '';
}
function stopRun() { if (!RUN) return; RUN.api.alive = false; RUN.timers.forEach(f => f()); RUN = null; }

function intro() {
  stopRun(); header(null, false); scrollTo(0, 0);
  const k = todayKey(), done = store[k];
  let sel = lastPick.lv, practice = done ? true : lastPick.practice;
  const [c1, c2] = TCOL[id];
  const draw = () => {
    body.innerHTML = `<div class="intro">
      <div class="hero" style="--t1:${c1};--t2:${c2}"><div class="hart">${ART[id]}</div><div class="htx"><div>${DTAG}</div><h2>${esc(g.name)}</h2><p>${esc(g.d)}</p></div></div>
      ${done ? `<div class="note" style="border-left-color:var(--hit);margin-top:0">✅ <b>Today's puzzle done</b> on ${LVN[done.lv]}: ${esc(done.txt)}. Come back tomorrow for a new one, or practise with a random puzzle.</div>` : ''}
      <h4 class="lvh">Mode</h4>
      <div class="seg" role="group" aria-label="Mode" style="justify-self:start">
        <button data-m="0" class="${practice ? '' : 'on'}" ${done ? 'disabled style="opacity:.45;cursor:not-allowed"' : ''}>Today's puzzle</button>
        <button data-m="1" class="${practice ? 'on' : ''}">Practice (random)</button>
      </div>
      <h4 class="lvh">Choose your difficulty</h4>
      <div class="lvl3">${Object.keys(g.lv).map(lv => `<button class="lv3 lv3-${lv}${sel === lv ? ' on' : ''}" data-lv="${lv}"><span class="lvn lv-${lv}">${LVN[lv]}</span><span class="lvd">${esc(g.lv[lv])}</span></button>`).join('')}</div>
      <button class="go" id="start">${practice ? 'Start practice' : 'Start'} · ${LVN[sel]}</button>
      <p class="note2">${practice ? 'Practice: a random puzzle every time.' : 'Today\'s puzzle is the same for everyone and changes at midnight. One go per day.'}</p>
    </div>`;
    body.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { sel = b.dataset.lv; draw(); });
    body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.disabled) return; practice = b.dataset.m === '1'; draw(); });
    $('#start').onclick = () => { lastPick = { lv: sel, practice }; start(sel, practice); };
  };
  draw();
}

function start(lv, practice) {
  stopRun(); header(lv, practice); scrollTo(0, 0); body.innerHTML = '';
  const k = todayKey(), timers = [], keys = [];
  const api = {
    id, lv, practice, alive: true, el: body,
    r: practice ? rng('p' + Math.random()) : rng(k + '|' + id + '|' + lv),
    top: h => { $('#gtop').innerHTML = h; },
    every: (f, ms) => { const t = setInterval(() => { if (api.alive) f(); }, ms); timers.push(() => clearInterval(t)); return t; },
    after: (f, ms) => { const t = setTimeout(() => { if (api.alive) f(); }, ms); timers.push(() => clearTimeout(t)); },
    key: f => keys.push(f),
    finish: res => {
      if (!api.alive) return; api.alive = false; timers.forEach(f => f()); RUN = null;
      const rec = { lv, xp: res.xp, pts: PTS[lv], txt: res.txt, frac: Math.max(0, Math.min(1, res.f ?? 1)) };
      if (!practice) { store[k] = rec; saveStore(); }
      else { plog.unshift({ d: todayKey(), lv, txt: res.txt, won: rec.frac > 0 }); savePlog(); drawSide(); }
      result({ ...rec, html: res.html || '' }, practice);
    }
  };
  RUN = { api, timers, keys };
  try { g.run(api); } catch (e) { body.innerHTML = `<div class="note">Something went wrong starting this game: ${esc(e.message)}</div>`; }
}

function result(r, practice) {
  header(r.lv, practice); scrollTo(0, 0);
  const top = r.frac >= .999;
  body.innerHTML = `<div class="res"><div class="big">${top ? '🏆' : TICK(64)}</div><div style="font-weight:800">${practice ? 'Practice complete' : 'Done for today'}</div>
    <div class="rw"><b>+${r.xp} XP</b> · <i>+${r.pts} pts</i></div><div class="rt">${esc(r.txt || '')}</div>${r.html || ''}
    <button class="go" id="again">${practice ? 'Practise again' : 'Practise with a random puzzle'}</button>
    <a class="go alt" href="../index.html" style="text-decoration:none">Back to all games</a></div>`;
  $('#again').onclick = () => start(r.lv, true);
}

document.addEventListener('keydown', e => { if (RUN && RUN.api.alive && e.target.tagName !== 'INPUT') RUN.keys.forEach(f => f(e)); });
$('#back').onclick = () => { if (RUN && RUN.api.alive) { if (!confirm('Leave this game? Your progress in this round will be lost.')) return; } intro(); };
document.title = g.name + ' · Pulse Play';
drawSide();
intro();
})();
