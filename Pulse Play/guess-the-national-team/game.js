/* Guess the National Team: a mystery national team's flag is hidden under six tiles; every wrong guess uncovers another.
   Every national team in NAT (shared/core.js) that has a flag image in shared/flags is in the game: 211 teams. */

// Difficulty = how well known the flag is around the world (not how good the team is).
// Easy: flags almost everyone recognises. Medium: a step harder. Hard: every other national team (88 teams).
const NT_EASY=['USA','Canada','Mexico','Brazil','Argentina','England','Scotland','Wales','Republic of Ireland','France','Germany','Italy',
 'Spain','Portugal','Netherlands','Belgium','Switzerland','Sweden','Norway','Denmark','Finland','Greece','Turkey','Russia','Ukraine',
 'Poland','Austria','Croatia','Japan','China','India','South Korea','Australia','New Zealand','South Africa','Nigeria','Egypt',
 'Morocco','Jamaica','Saudi Arabia','Israel','Qatar','Iran','Pakistan','Vietnam','Cuba','Chile','Colombia','Uruguay'];
const NT_MEDIUM=['Peru','Ecuador','Venezuela','Bolivia','Paraguay','Iceland','Czech Republic','Slovakia','Hungary','Romania','Bulgaria',
 'Serbia','Slovenia','Bosnia and Herzegovina','Albania','North Macedonia','Montenegro','Kosovo','Lithuania','Latvia','Estonia','Belarus',
 'Georgia','Armenia','Azerbaijan','Kazakhstan','Cyprus','Luxembourg','Malta','Northern Ireland','Ghana','Senegal','Cameroon',
 'Ivory Coast','Algeria','Tunisia','Kenya','Ethiopia','DR Congo','Angola','Mali','Libya','Sudan','Zimbabwe','Thailand','Indonesia',
 'Philippines','Malaysia','Singapore','North Korea','Iraq','Syria','Lebanon','Jordan','UAE','Kuwait','Afghanistan','Bangladesh',
 'Sri Lanka','Nepal','Mongolia','Uzbekistan','Hong Kong','Chinese Taipei','Costa Rica','Panama','Honduras','El Salvador','Guatemala',
 'Dominican Republic','Haiti','Puerto Rico','Trinidad and Tobago','Fiji'];
const CONFN={UEFA:'Europe (UEFA)',CONMEBOL:'South America (CONMEBOL)',CAF:'Africa (CAF)',AFC:'Asia (AFC)',CONCACAF:'North & Central America (CONCACAF)',OFC:'Oceania (OFC)'};

let NT_ALL=null,NT_POOL=null;
function ntPools(){if(NT_ALL)return;
  NT_ALL=Object.keys(NAT).filter(n=>flagCode(n)).sort((a,b)=>a.localeCompare(b));
  const easy=NT_EASY.filter(n=>NT_ALL.includes(n));
  const med=NT_MEDIUM.filter(n=>NT_ALL.includes(n)&&!easy.includes(n));
  NT_POOL={easy,medium:med,hard:NT_ALL.filter(n=>!easy.includes(n)&&!med.includes(n))}}
function searchNations(q){const s=norm(q);if(!s)return[];const a=[],b=[];
  for(const n of NT_ALL){const h=norm(n);if(h.startsWith(s))a.push(n);else if(h.includes(s))b.push(n)}
  return a.concat(b).slice(0,8)}
// suggestions show the name only: a flag next to each name would give the answer away
const nationLabel=n=>`<b>${esc(n)}</b><small>${esc(CONFN[NAT[n][1]]||'')}</small>`;

Object.assign(G,{
gt:{ic:'🌍',name:'Guess the National Team',d:"Flag-style: name the national team from its flag. The flag starts partly hidden, and every wrong guess uncovers more. All 211 national teams are in the game.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'The best-known flags in the world. 3 of 6 flag tiles uncovered at the start. 6 guesses.',
  medium:'Flags that are a bit harder to place. 2 tiles uncovered. 6 guesses.',
  hard:'The least-known flags of all 211 national teams. 1 tile uncovered. 6 guesses.'},
 run(api){ntPools();
  const pool=NT_POOL[api.lv],ans=pool[ri(pool.length,api.r)],tries=6,start={easy:3,medium:2,hard:1}[api.lv];
  const order=shuf([0,1,2,3,4,5],api.r);   // which tile comes off next
  let rows=[],over=false,hints={};
  const draw=msg=>{api.top(`Guess <b>${Math.min(rows.length+1,tries)}</b>/${tries}`);
   const open=over?6:Math.min(6,start+rows.length),off=new Set(order.slice(0,open));
   api.el.innerHTML=`<div class="flagq">
     <div class="flagbox">${flagImg(ans,'flagbig')}<div class="ftiles">${[0,1,2,3,4,5].map(i=>`<i class="ft${off.has(i)?' off':''}"></i>`).join('')}</div></div>
     <div class="fcap">${over?`${flagImg(ans)} <b>${esc(ans)}</b>`:'Which national team is this?'}</div></div>
    <div class="hintrow">
     <button class="hintb" data-h="conf" ${hints.conf||over?'disabled':''}>${hints.conf?`Confederation: ${esc(CONFN[NAT[ans][1]])}`:'Hint: confederation'}</button>
     <button class="hintb" data-h="init" ${hints.init||over?'disabled':''}>${hints.init?`Starts with ${esc(ans[0])}`:'Hint: first letter'}</button></div>
    ${over?'':`<form class="guess acw" id="gf"><input id="gi" placeholder="Type a national team" autocomplete="off" aria-label="Your guess" aria-autocomplete="list"><button>Guess</button><div class="acl" id="acl" hidden></div></form>`}
    <div class="msg" id="gm">${esc(msg||`${tries-rows.length} guesses left${open<6?" · a wrong guess uncovers another tile":""}`)}</div>
    ${rows.length?`<div class="dgrid ntf"><div class="dh">Team</div><div class="dh">Confederation</div>
     ${rows.map(c=>{const win=c===ans,same=NAT[c][1]===NAT[ans][1];return `<div class="dc ${win?'cg':'cn'} nm" style="--d:0ms">${flagImg(c)} ${esc(c)}</div><div class="dc ${same?'cg':'cr'}" style="--d:120ms">${same?'✓ ':'✗ '}${esc(NAT[c][1])}</div>`}).join('')}</div>`:''}
    ${LEGNT}`;
   api.el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hints[b.dataset.h]=1;draw()});
   if(over)return;const inp=$('#gi');setTimeout(()=>{try{inp.focus()}catch(e){}},50);
   let picked=null;autocomplete(inp,$('#acl'),searchNations,nationLabel,n=>{picked=n;$('#gf').requestSubmit()});
   $('#gf').onsubmit=e=>{e.preventDefault();const v=picked||NT_ALL.find(n=>norm(n)===norm(inp.value.trim()));picked=null;
    if(!v)return draw('Pick a national team from the list');if(rows.includes(v))return draw('Already guessed');
    rows.unshift(v);const won=v===ans;
    if(won||rows.length>=tries){over=true;const used=Object.keys(hints).length;draw(won?`Got it in ${rows.length}!`:`It was ${ans}`);
     api.after(()=>api.finish({...fracR(api.lv,won?(rows.length<=Math.ceil(tries/2)?1:.6)*(used?.8:1):0,10),
      txt:won?`${ans} in ${rows.length} guess${rows.length>1?'es':''}${used?` · ${used} hint${used>1?'s':''}`:''}`:`Answer: ${ans}`}),1900);return}
    draw()}};
  draw()}},
});

