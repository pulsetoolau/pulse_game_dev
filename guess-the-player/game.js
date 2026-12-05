/* Guess the Player: game logic.
   Player data: players.js (PDB, ~118k players from Wikidata). Daily answers: daily.js (DAILY_PLAYERS, 366 per difficulty). */
const POSN={GK:'Goalkeeper',DF:'Defender',MF:'Midfielder',FW:'Forward'};

// ---- player database (parsed once, on first use) ----
let PLAYERS=null,PSEARCH=null;
const spaced=s=>' '+String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function players(){if(PLAYERS)return PLAYERS;
  PLAYERS=PDB.rows.split('\n').map((r,i)=>{const f=r.split('|');
    return [f[0],f[1]===''?null:PDB.nat[f[1]],f[2]===''?null:PDB.club[f[2]],f[3]===''?null:PDB.lg[f[3]],f[4]||null,f[5]?+f[5]:null,f[6]==='1',i]});
  PSEARCH=PLAYERS.map(p=>spaced(p[0]));return PLAYERS}
// rank: the query is a whole word of the name ("messi", "ronaldo") > name starts with it > a word starts with it > it appears anywhere; ties keep fame order
function searchPlayers(q,max=8){const P=players(),s=spaced(q),c=s.replace(/ /g,''),out=[[],[],[],[]];if(!c)return[];
  for(let i=0;i<P.length;i++){const h=PSEARCH[i];let r=-1;
    if((h+' ').includes(s+' '))r=0;else if(h.startsWith(s))r=1;else if(h.includes(s))r=2;else if(c.length>=3&&h.replace(/ /g,'').includes(c))r=3;
    if(r>=0&&out[r].length<max){out[r].push(P[i]);if(r===0&&out[0].length>=max)break}}
  return out.flat().slice(0,max)}
const playerLabel=p=>`<b>${esc(p[0])}</b><small>${p[1]?`${(NAT[p[1]]||['🏳️'])[0]} ${esc(p[1])}`:'Nation unknown'}${p[4]?' · '+POSN[p[4]]:''}${p[5]?' · born '+p[5]:''}${p[2]?' · '+esc(p[2]):''}</small>`;
function lookupPlayer(v){const n=norm(v);if(!n)return null;return players().find(p=>norm(p[0])===n)||null}
const dash=v=>v==null||v===''?'<span style="opacity:.6">—</span>':esc(v);
// the daily answer: day of the year picks from that difficulty's list (366 entries, so leap years never repeat)
function dayOfYear(d=new Date()){return Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/864e5)}

Object.assign(G,{
gplayer:{ic:'🕵️',name:'Guess the Player',d:"Footballdle-style: guess a player and the clues show how close you are on nationality, league, club, position and age. A new mystery player every day, with a different one for each difficulty.",best:'+5 / 10 / 15 / 25 pts · 1–7 XP',
 lv:{easy:'The biggest stars playing today. 10 guesses. Start with 3 leads: position, league and confederation.',
  medium:'Well-known players and retired legends. 8 guesses. Start with 3 leads: still playing or retired, position and league.',
  hard:'Players a regular watcher should know, from the top 5 leagues and beyond. 7 guesses. Start with 2 leads: still playing or retired, and position.',
  impossible:'Anyone from any league in the world: Japan, Ukraine, Serbia, Egypt and more. 6 guesses. Start with 2 leads: still playing or retired, and confederation.'},
 run(api){
  api.el.innerHTML='<div class="loading">Loading players…</div>';
  setTimeout(()=>{if(!api.alive)return;const P=players(),list=DAILY_PLAYERS[api.lv];
  const A=P[api.practice?list[ri(list.length,api.r)]:list[dayOfYear()%list.length]];
  const conf=p=>({UEFA:'Europe (UEFA)',CONMEBOL:'South America (CONMEBOL)',CAF:'Africa (CAF)',AFC:'Asia (AFC)',CONCACAF:'North & Central America (CONCACAF)',OFC:'Oceania (OFC)'}[(NAT[p[1]]||[])[1]]||'');
  const HP={st:['Status',A[6]?'Retired':'Still playing'],pos:['Position',POSN[A[4]]],lg:['League',esc(A[3])],cf:['Nation is in',conf(A)],dec:['Born in the',`${Math.floor(A[5]/10)*10}s`],nat:['Nation',`${(NAT[A[1]]||['🏳️'])[0]} ${esc(A[1])}`],init:['Name starts with',esc(A[0][0])]};
  const order={easy:['pos','lg','cf','nat','dec','init'],medium:['st','pos','lg','cf','nat','dec','init'],hard:['st','pos','cf','lg','dec','init'],impossible:['st','cf','pos','dec','lg']}[api.lv].map(k=>HP[k]);
  gridGame(api,{noun:'player',answer:A,list:P,name:p=>p[0],search:q=>searchPlayers(q),label:playerLabel,lookup:lookupPlayer,
  tries:{easy:10,medium:8,hard:7,impossible:6}[api.lv],hints:order,start:{easy:3,medium:3,hard:2,impossible:2}[api.lv],
  intro:'Guess the mystery player. Green = match, yellow = close, ↑ ↓ = the answer is higher or lower.',
  cols:[{h:'Nation',v:p=>p[1]?`${(NAT[p[1]]||['🏳️'])[0]} ${esc(p[1])}`:dash(null),c:(g,a)=>g[1]&&g[1]===a[1]?'g':g[1]&&(NAT[g[1]]||[])[1]===(NAT[a[1]]||[])[1]?'y':'n'},
   {h:'League',v:p=>dash(p[3]),c:(g,a)=>g[3]&&g[3]===a[3]?'g':'n'},
   {h:'Club',v:p=>dash(p[2])+(p[6]?' <small class="ret">retired</small>':''),c:(g,a)=>g[2]&&g[2]===a[2]?'g':'n'},
   {h:'Position',v:p=>p[4]?POSN[p[4]]:dash(null),c:(g,a)=>g[4]&&g[4]===a[4]?'g':'n'},
   {h:'Born',v:p=>dash(p[5]),c:(g,a)=>g[5]==null?'n':g[5]===a[5]?'g':Math.abs(g[5]-a[5])<=2?'y':'n',ar:(g,a)=>g[5]==null?'':a[5]>g[5]?'↑':a[5]<g[5]?'↓':''}],
  legend:'Yellow nation = same confederation. Yellow born = within 2 years. Active players are shown at their current club; retired players at the club they played most games for. League = that club\'s current league. Player data from Wikidata.'})},30)}},
});
