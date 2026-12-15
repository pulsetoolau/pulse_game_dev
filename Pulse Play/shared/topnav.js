/* PulseSport top bar, shared by Pulse Play and Pulse Wagers.
   Put <div class="top"><div class="bar"></div></div> on the page, set <body data-section="play|wagers">,
   and load this file (no other script needed). It draws:
     logo · Dashboard · Analysis · PLAY ▾ · Wagers ▾ · Squads (soon) ··· XP · Pulse Points · Volts + · friends · avatar
   PulseNav.refresh() redraws the numbers (pages call it after a game or a wager). */
const PulseNav = (() => {
  // Dashboard and Analysis live on the main PulseSport site: put its address here to link them.
  const MAIN_SITE = '';
  const me = document.currentScript && document.currentScript.src;
  const url = p => me ? new URL(p, me).href : p;
  const PLAY = url('../index.html'), WAGERS = url('../../Pulse%20Wagers/index.html');

  const ls = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const keys = p => { const o = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(p)) o.push(k); } } catch (e) {} return o; };
  // XP: every finished daily and training game (practice games don't count)
  const xp = () => keys('pulse-daily-').reduce((s, k) => { const S = ls(k) || {}; for (const d in S) s += (S[d] && S[d].xp) || 0; return s; }, 0);
  // Volts: one for every day all four daily mini-games were finished
  const volts = () => { const S = ['gplayer', 'gclub', 'gt', 'quiz'].map(id => ls('pulse-daily-' + id) || {}); return Object.keys(S[0]).filter(d => S.every(s => s[d])).length; };
  // Pulse Points: the wager balance (Pulse Wagers starts everyone on 1,000)
  const points = () => { const w = ls('pulse-wagers'); return w ? w.bal : 1000; };
  const name = () => (localStorage.getItem('pulse-user') || '').trim();
  const lvl = x => 1 + Math.floor(x / 100);
  const fmt = n => n.toLocaleString();

  const I = {
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    chart: '<polyline points="3,17 9,11 13,14 21,6"/><polyline points="15,6 21,6 21,12"/>',
    pad: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10.5v3M5.5 12h3"/><circle cx="15.5" cy="11" r=".6"/><circle cx="17.5" cy="13" r=".6"/>',
    coins: '<ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6"/><path d="M5 10v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4"/><path d="M5 14v4c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-4"/>',
    squad: '<circle cx="12" cy="8" r="2.6"/><circle cx="5.5" cy="9.5" r="2.1"/><circle cx="18.5" cy="9.5" r="2.1"/><path d="M7.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5"/><path d="M2 18c0-2.4 1.5-4 3.5-4 1 0 1.8.3 2.4.9"/><path d="M22 18c0-2.4-1.5-4-3.5-4-1 0-1.8.3-2.4.9"/>',
    friends: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c0-3.2 2.4-5.5 5.5-5.5s5.5 2.3 5.5 5.5"/><path d="M15.5 5.3a3 3 0 0 1 0 5.4"/><path d="M17.5 13.8c1.8.7 3 2.6 3 5.2"/>',
    chev: '<polyline points="6,9 12,15 18,9"/>'
  };
  const svg = (p, s = 18, w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const SHIELD = n => `<span class="pn-shield"><svg width="22" height="24" viewBox="0 0 22 24" aria-hidden="true"><path d="M11 1 20 4.5v7c0 5.6-3.8 9.6-9 11.5C5.8 21.1 2 17.1 2 11.5v-7z" fill="#16A34A"/><path d="M11 3.2 18 6v5.5c0 4.5-3 7.7-7 9.3-4-1.6-7-4.8-7-9.3V6z" fill="#22C55E"/></svg><b>${n}</b></span>`;
  const PCOIN = '<span class="pn-coin" aria-hidden="true">P</span>';
  const BOLT = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M13.5 4 7 13.2h4.4L10.3 20l6.6-9.3h-4.4z" fill="#111113"/></svg>';
  const LOGO = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><polyline points="2,13 7,13 10,5 14,19 17,11 22,11" fill="none" stroke="#111113" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  const sec = () => document.body.dataset.section || 'play';
  const item = (key, icon, label, o = {}) => {
    const on = sec() === key ? ' on' : '', soon = o.soon ? '<em>Soon</em>' : '', chev = o.menu ? `<span class="pn-chev">${svg(I.chev, 12, 2.4)}</span>` : '';
    const inner = `${svg(icon)}<span class="pn-l${o.caps ? ' caps' : ''}">${label}</span>${soon}${chev}`;
    const menu = o.menu ? `<div class="pn-menu" role="menu">${o.menu.map(([t, h, d]) => `<a role="menuitem" href="${h}"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</a>`).join('')}</div>` : '';
    const tag = o.href ? `<a class="pn-i${on}" href="${o.href}"${o.title ? ` title="${o.title}"` : ''}>${inner}</a>` : `<button class="pn-i${on}" type="button" data-k="${key}"${o.title ? ` title="${o.title}"` : ''}>${inner}</button>`;
    return `<div class="pn-w${o.menu ? ' has' : ''}">${tag}${menu}</div>`;
  };

  function draw() {
    const bar = document.querySelector('.top .bar'); if (!bar) return;
    const x = xp(), nm = name();
    bar.classList.add('pn');
    bar.innerHTML = `<a class="pn-brand" href="${PLAY}">${'<span class="pn-mark">' + LOGO + '</span>'}<span><b>Pulse</b>Sport</span></a>
      <nav class="pn-nav" aria-label="PulseSport">
        ${item('dash', I.home, 'Dashboard', MAIN_SITE ? { href: MAIN_SITE } : { title: 'On the main PulseSport site' })}
        ${item('analysis', I.chart, 'Analysis', MAIN_SITE ? { href: MAIN_SITE + '#analysis' } : { title: 'On the main PulseSport site' })}
        ${item('play', I.pad, 'PLAY', { href: PLAY, caps: 1, menu: [['Daily mini-games', PLAY, 'Four puzzles, new every day'], ['Pulse Player training', PLAY + '#train', 'Build your player\'s stats']] })}
        ${item('wagers', I.coins, 'Wagers', { href: WAGERS, menu: [['New wager', WAGERS, 'Dice, coin flip, quiz duel or chess'], ['My wagers', WAGERS + '#mine', 'Open and settled wagers']] })}
        ${item('squads', I.squad, 'Squads', { soon: 1, title: 'Coming soon' })}
      </nav>
      <div class="pn-right">
        <span class="pn-stat" title="Level ${lvl(x)} · ${fmt(x)} XP">${SHIELD(lvl(x))}<b>${fmt(x)}</b><small>XP</small></span>
        <a class="pn-stat" href="${WAGERS}" title="Pulse Points: spend them on wagers">${PCOIN}<b>${fmt(points())}</b></a>
        <span class="pn-stat" title="Volts: finish all four daily mini-games in a day for one">${BOLT}<b>${fmt(volts())}</b><a class="pn-plus" href="${PLAY}" title="Earn Volts: play today's mini-games">+</a></span>
        <span class="pn-sep"></span>
        <button class="pn-ic" type="button" data-k="friends" title="Friends · coming soon">${svg(I.friends, 20)}</button>
        <div class="pn-w pn-me"><button class="pn-av" type="button" title="Your name">${(nm[0] || 'P').toUpperCase()}</button>
          <div class="pn-menu pn-name"><label><small>Your name</small><input id="pn-nm" maxlength="24" value="${nm.replace(/"/g, '&quot;')}" placeholder="Type your name"></label></div></div>
      </div>
      <div class="pn-toast" id="pn-toast" role="status"></div>`;
    bar.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => toast({ dash: 'Dashboard is on the main PulseSport site', analysis: 'Analysis is on the main PulseSport site', squads: 'Squads are coming soon', friends: 'Friends are coming soon' }[b.dataset.k]));
    const av = bar.querySelector('.pn-av'), me2 = bar.querySelector('.pn-me'), inp = bar.querySelector('#pn-nm');
    av.onclick = e => { e.stopPropagation(); me2.classList.toggle('open'); if (me2.classList.contains('open')) inp.focus(); };
    inp.onkeydown = e => { if (e.key === 'Enter') { me2.classList.remove('open'); } };
    inp.oninput = () => { localStorage.setItem('pulse-user', inp.value.trim()); av.textContent = (inp.value.trim()[0] || 'P').toUpperCase(); };
    // dropdowns open on hover (desktop) and on tapping the chevron (touch)
    bar.querySelectorAll('.pn-w.has .pn-chev').forEach(c => c.onclick = e => { e.preventDefault(); e.stopPropagation(); const w = c.closest('.pn-w'); const o = w.classList.contains('open'); bar.querySelectorAll('.pn-w.open').forEach(x => x.classList.remove('open')); if (!o) w.classList.add('open'); });
  }
  let tt;
  function toast(t) { const el = document.getElementById('pn-toast'); if (!el || !t) return; el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1800); }
  document.addEventListener('click', e => { if (!e.target.closest('.pn-w')) document.querySelectorAll('.pn-w.open').forEach(x => x.classList.remove('open')); });
  window.addEventListener('storage', draw);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
  return { refresh: draw, toast, PLAY, WAGERS };
})();
