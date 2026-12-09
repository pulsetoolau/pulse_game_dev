/* Guess the Team — data and game logic from Pulse Play. */
// The clubs are in clubs.js (load it before this file).
// Today's club for a level: each level's tier is shuffled once per cycle and walked a day at a time,
// so no club comes back until the whole tier has been used. Practice picks at random.
function clubOfDay(api){const tier={easy:1,medium:2,hard:3}[api.lv],pool=DLECLUBS.filter(c=>c[6]===tier);
  if(api.practice)return pool[ri(pool.length,api.r)];
  const d=new Date(),n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5),cyc=Math.floor(n/pool.length);
  return shuf(pool,rng('gclub|'+api.lv+'|'+cyc))[n%pool.length]}
const SWC={red:'#D7263D',white:'#F4F6F8',blue:'#1D4ED8','sky blue':'#7CC4F0',navy:'#1B2A5C',black:'#111',yellow:'#FFD100',claret:'#7A1F3D',green:'#0E8A4B',orange:'#F97316',purple:'#6D28D9',grey:'#9CA3AF',gold:'#D4A017',brown:'#6B3E26',pink:'#F7A8C8'};
Object.assign(G,{
gclub:{ic:'🏟️',name:'Guess the Team',d:`Footballdle-style for clubs: each guess shows how close you are on country, league, city, year founded and club colours. ${DLECLUBS.length} clubs from ${CLUB_LEAGUES.length} leagues.`,best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'A well-known club, mostly from Europe\'s big leagues. 10 guesses. Start with 2 leads: country and decade founded.',
  medium:'Any club from the major leagues (Europe\'s top flights, Brazil, Argentina, MLS, Liga MX, Saudi Pro League). 8 guesses. Start with 1 lead: country.',
  hard:'A club from any other league: second tiers, the rest of Europe, Asia, Africa and the Americas. 8 guesses. Start with 2 leads: country and league.'},
 run(api){const A=clubOfDay(api);const HC={ct:['Country',`${flagImg(A[1])} ${esc(A[1])}`],dec:['Founded in the',`${Math.floor(A[4]/10)*10}s`],col:['Colours',A[5].map(x=>`<i class="sw" style="background:${SWC[x]}"></i>`).join('')+' '+A[5].join(', ')],lg:['League',esc(A[2])],init:['Name starts with',esc(A[0][0])]};
  const order={easy:['ct','dec','col','lg','init'],medium:['ct','col','dec','lg','init'],hard:['ct','lg','col','dec','init']}[api.lv].map(k=>HC[k]);
  gridGame(api,{noun:'club',answer:A,list:DLECLUBS,name:c=>c[0],tries:{easy:10,medium:8,hard:8}[api.lv],hints:order,start:{easy:2,medium:1,hard:2}[api.lv],
  intro:'Guess the mystery club. Green = match, yellow = close, ↑ ↓ = the answer is higher or lower.',
  cols:[{h:'Country',v:c=>`${flagImg(c[1])} ${esc(c[1])}`,c:(g,a)=>g[1]===a[1]?'g':(NAT[g[1]]||[])[1]===(NAT[a[1]]||[])[1]?'y':'n'},
   {h:'League',v:c=>esc(c[2]),c:(g,a)=>g[2]===a[2]?'g':'n'},
   {h:'City',v:c=>esc(c[3]),c:(g,a)=>g[3]===a[3]?'g':'n'},
   {h:'Founded',v:c=>c[4],c:(g,a)=>g[4]===a[4]?'g':Math.abs(g[4]-a[4])<=10?'y':'n',ar:(g,a)=>a[4]>g[4]?'↑':a[4]<g[4]?'↓':''},
   {h:'Colours',v:c=>c[5].map(x=>`<i class="sw" style="background:${SWC[x]}" title="${x}"></i>`).join('')+`<span class="cn">${c[5].join(', ')}</span>`,c:(g,a)=>g[5].join()===a[5].join()||(g[5].length===a[5].length&&g[5].every(x=>a[5].includes(x)))?'g':g[5].some(x=>a[5].includes(x))?'y':'n'}],
  legend:'Yellow country = same confederation. Yellow founded = within 10 years. Yellow colours = at least one colour shared.'})}},
});
