/* Guess the National Team — data and game logic from Pulse Play. */
/* ---------- Soccerdle-style tournaments (scores: answer's goals first) ---------- */
const STG=['Group stage','Round of 16','Quarter-finals','Semi-finals','Runner-up','Champion'];
const TOURS=[
 {name:'2010 World Cup',where:'South Africa',teams:32,third:{Germany:'3rd place',Uruguay:'4th place'},
  st:{'South Africa':0,France:0,Nigeria:0,Greece:0,Slovenia:0,Algeria:0,Serbia:0,Australia:0,Cameroon:0,Denmark:0,Italy:0,'New Zealand':0,Honduras:0,Switzerland:0,'Ivory Coast':0,'North Korea':0,Mexico:1,'South Korea':1,England:1,USA:1,Slovakia:1,Chile:1,Japan:1,Portugal:1,Argentina:2,Brazil:2,Ghana:2,Paraguay:2,Uruguay:3,Germany:3,Netherlands:4,Spain:5},
  sec:{Spain:['Champion',[['Group stage','Switzerland','0–1'],['Group stage','Honduras','2–0'],['Group stage','Chile','2–1'],['Round of 16','Portugal','1–0'],['Quarter-final','Paraguay','1–0'],['Semi-final','Germany','1–0'],['Final','Netherlands','1–0 after extra time']]],
   Netherlands:['Runner-up',[['Group stage','Denmark','2–0'],['Group stage','Japan','1–0'],['Group stage','Cameroon','2–1'],['Round of 16','Slovakia','2–1'],['Quarter-final','Brazil','2–1'],['Semi-final','Uruguay','3–2'],['Final','Spain','0–1 after extra time']]],
   'South Africa':['Host',[['Group stage','Mexico','1–1'],['Group stage','Uruguay','0–3'],['Group stage','France','2–1']]]}},
 {name:'2002 World Cup',where:'South Korea & Japan',teams:32,third:{Turkey:'3rd place','South Korea':'4th place'},
  st:{France:0,Uruguay:0,'South Africa':0,Slovenia:0,'Costa Rica':0,China:0,Portugal:0,Poland:0,Cameroon:0,'Saudi Arabia':0,Argentina:0,Nigeria:0,Croatia:0,Ecuador:0,Russia:0,Tunisia:0,Denmark:1,Paraguay:1,'Republic of Ireland':1,Sweden:1,Mexico:1,Italy:1,Japan:1,Belgium:1,England:2,Spain:2,Senegal:2,USA:2,Turkey:3,'South Korea':3,Germany:4,Brazil:5},
  sec:{Brazil:['Champion',[['Group stage','Turkey','2–1'],['Group stage','China','4–0'],['Group stage','Costa Rica','5–2'],['Round of 16','Belgium','2–0'],['Quarter-final','England','2–1'],['Semi-final','Turkey','1–0'],['Final','Germany','2–0']]],
   Germany:['Runner-up',[['Group stage','Saudi Arabia','8–0'],['Group stage','Republic of Ireland','1–1'],['Group stage','Cameroon','2–0'],['Round of 16','Paraguay','1–0'],['Quarter-final','USA','1–0'],['Semi-final','South Korea','1–0'],['Final','Brazil','0–2']]],
   'South Korea':['Host',[['Group stage','Poland','2–0'],['Group stage','USA','1–1'],['Group stage','Portugal','1–0'],['Round of 16','Italy','2–1 after extra time'],['Quarter-final','Spain','0–0, won 5–3 on pens'],['Semi-final','Germany','0–1'],['Third-place play-off','Turkey','2–3']]]}},
 {name:'Euro 2016',where:'France',teams:24,third:{},
  st:{Albania:0,Romania:0,Russia:0,Ukraine:0,Turkey:0,'Czech Republic':0,Sweden:0,Austria:0,Switzerland:1,Croatia:1,'Northern Ireland':1,Slovakia:1,Hungary:1,'Republic of Ireland':1,Spain:1,England:1,Poland:2,Belgium:2,Italy:2,Iceland:2,Wales:3,Germany:3,France:4,Portugal:5},
  sec:{Portugal:['Champion',[['Group stage','Iceland','1–1'],['Group stage','Austria','0–0'],['Group stage','Hungary','3–3'],['Round of 16','Croatia','1–0 after extra time'],['Quarter-final','Poland','1–1, won 5–3 on pens'],['Semi-final','Wales','2–0'],['Final','France','1–0 after extra time']]],
   France:['Runner-up',[['Group stage','Romania','2–1'],['Group stage','Albania','2–0'],['Group stage','Switzerland','0–0'],['Round of 16','Republic of Ireland','2–1'],['Quarter-final','Iceland','5–2'],['Semi-final','Germany','2–0'],['Final','Portugal','0–1 after extra time']]]}},
 {name:'Euro 2020',where:'Across Europe (played in 2021)',teams:24,third:{},
  st:{Turkey:0,Finland:0,Russia:0,'North Macedonia':0,Scotland:0,Slovakia:0,Poland:0,Hungary:0,Wales:1,Austria:1,Netherlands:1,Portugal:1,Croatia:1,France:1,Germany:1,Sweden:1,Switzerland:2,Belgium:2,'Czech Republic':2,Ukraine:2,Spain:3,Denmark:3,England:4,Italy:5},
  sec:{Italy:['Champion',[['Group stage','Turkey','3–0'],['Group stage','Switzerland','3–0'],['Group stage','Wales','1–0'],['Round of 16','Austria','2–1 after extra time'],['Quarter-final','Belgium','2–1'],['Semi-final','Spain','1–1, won 4–2 on pens'],['Final','England','1–1, won 3–2 on pens']]],
   England:['Runner-up',[['Group stage','Croatia','1–0'],['Group stage','Scotland','0–0'],['Group stage','Czech Republic','1–0'],['Round of 16','Germany','2–0'],['Quarter-final','Ukraine','4–0'],['Semi-final','Denmark','2–1 after extra time'],['Final','Italy','1–1, lost 2–3 on pens']]]}},
 {name:'2022 World Cup',where:'Qatar',teams:32,third:{Croatia:'3rd place',Morocco:'4th place'},
  st:{Qatar:0,Ecuador:0,Wales:0,Iran:0,Mexico:0,'Saudi Arabia':0,Tunisia:0,Denmark:0,Germany:0,'Costa Rica':0,Belgium:0,Canada:0,Cameroon:0,Serbia:0,Uruguay:0,Ghana:0,USA:1,Senegal:1,Australia:1,Poland:1,Japan:1,Spain:1,Switzerland:1,'South Korea':1,Netherlands:2,Brazil:2,England:2,Portugal:2,Croatia:3,Morocco:3,France:4,Argentina:5},
  sec:{Argentina:['Champion',[['Group stage','Saudi Arabia','1–2'],['Group stage','Mexico','2–0'],['Group stage','Poland','2–0'],['Round of 16','Australia','2–1'],['Quarter-final','Netherlands','2–2, won 4–3 on pens'],['Semi-final','Croatia','3–0'],['Final','France','3–3, won 4–2 on pens']]],
   France:['Runner-up',[['Group stage','Australia','4–1'],['Group stage','Denmark','2–1'],['Group stage','Tunisia','0–1'],['Round of 16','Poland','3–1'],['Quarter-final','England','2–1'],['Semi-final','Morocco','2–0'],['Final','Argentina','3–3, lost 2–4 on pens']]],
   Qatar:['Host',[['Group stage','Ecuador','0–2'],['Group stage','Senegal','1–3'],['Group stage','Netherlands','0–2']]]}},
 {name:'2018 World Cup',where:'Russia',teams:32,third:{Belgium:'3rd place',England:'4th place'},
  st:{'Saudi Arabia':0,Egypt:0,Morocco:0,Iran:0,Australia:0,Peru:0,Iceland:0,Nigeria:0,'Costa Rica':0,Serbia:0,Germany:0,'South Korea':0,Panama:0,Tunisia:0,Poland:0,Senegal:0,Portugal:1,Argentina:1,Denmark:1,Spain:1,Mexico:1,Japan:1,Switzerland:1,Colombia:1,Uruguay:2,Brazil:2,Sweden:2,Russia:2,Belgium:3,England:3,Croatia:4,France:5},
  sec:{France:['Champion',[['Group stage','Australia','2–1'],['Group stage','Peru','1–0'],['Group stage','Denmark','0–0'],['Round of 16','Argentina','4–3'],['Quarter-final','Uruguay','2–0'],['Semi-final','Belgium','1–0'],['Final','Croatia','4–2']]],
   Croatia:['Runner-up',[['Group stage','Nigeria','2–0'],['Group stage','Argentina','3–0'],['Group stage','Iceland','2–1'],['Round of 16','Denmark','1–1, won 3–2 on pens'],['Quarter-final','Russia','2–2, won 4–3 on pens'],['Semi-final','England','2–1 after extra time'],['Final','France','2–4']]],
   Russia:['Host',[['Group stage','Saudi Arabia','5–0'],['Group stage','Egypt','3–1'],['Group stage','Uruguay','0–3'],['Round of 16','Spain','1–1, won 4–3 on pens'],['Quarter-final','Croatia','2–2, lost 3–4 on pens']]]}},
 {name:'2014 World Cup',where:'Brazil',teams:32,third:{Netherlands:'3rd place',Brazil:'4th place'},
  st:{Croatia:0,Cameroon:0,Spain:0,Australia:0,'Ivory Coast':0,Japan:0,England:0,Italy:0,Ecuador:0,Honduras:0,'Bosnia and Herzegovina':0,Iran:0,Portugal:0,Ghana:0,Russia:0,'South Korea':0,Chile:1,Mexico:1,Uruguay:1,Greece:1,Switzerland:1,Nigeria:1,Algeria:1,USA:1,France:2,Colombia:2,Belgium:2,'Costa Rica':2,Netherlands:3,Brazil:3,Argentina:4,Germany:5},
  sec:{Germany:['Champion',[['Group stage','Portugal','4–0'],['Group stage','Ghana','2–2'],['Group stage','USA','1–0'],['Round of 16','Algeria','2–1 after extra time'],['Quarter-final','France','1–0'],['Semi-final','Brazil','7–1'],['Final','Argentina','1–0 after extra time']]],
   Argentina:['Runner-up',[['Group stage','Bosnia and Herzegovina','2–1'],['Group stage','Iran','1–0'],['Group stage','Nigeria','3–2'],['Round of 16','Switzerland','1–0 after extra time'],['Quarter-final','Belgium','1–0'],['Semi-final','Netherlands','0–0, won 4–2 on pens'],['Final','Germany','0–1 after extra time']]],
   Brazil:['Host',[['Group stage','Croatia','3–1'],['Group stage','Mexico','0–0'],['Group stage','Cameroon','4–1'],['Round of 16','Chile','1–1, won 3–2 on pens'],['Quarter-final','Colombia','2–1'],['Semi-final','Germany','1–7'],['Third-place play-off','Netherlands','0–3']]]}},
 {name:'Euro 2024',where:'Germany',teams:24,third:{},
  st:{Scotland:0,Hungary:0,Croatia:0,Albania:0,Serbia:0,Poland:0,Ukraine:0,'Czech Republic':0,Italy:1,Denmark:1,Slovakia:1,Georgia:1,Slovenia:1,Romania:1,Austria:1,Belgium:1,Germany:2,Portugal:2,Switzerland:2,Turkey:2,France:3,Netherlands:3,England:4,Spain:5},
  sec:{Spain:['Champion',[['Group stage','Croatia','3–0'],['Group stage','Italy','1–0'],['Group stage','Albania','1–0'],['Round of 16','Georgia','4–1'],['Quarter-final','Germany','2–1 after extra time'],['Semi-final','France','2–1'],['Final','England','2–1']]],
   England:['Runner-up',[['Group stage','Serbia','1–0'],['Group stage','Denmark','1–1'],['Group stage','Slovenia','0–0'],['Round of 16','Slovakia','2–1 after extra time'],['Quarter-final','Switzerland','1–1, won 5–3 on pens'],['Semi-final','Netherlands','2–1'],['Final','Spain','1–2']]],
   Germany:['Host',[['Group stage','Scotland','5–1'],['Group stage','Hungary','2–0'],['Group stage','Switzerland','1–1'],['Round of 16','Denmark','2–0'],['Quarter-final','Spain','1–2 after extra time']]]}}];
Object.assign(G,{
gt:{ic:'🌍',name:'Guess the National Team',d:"Soccerdle-style: a tournament and a mystery team (the champion, runner-up or host). Each guess shows how far that team went and their result against the answer.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'8 guesses. Confederation colours on from the start.',medium:'6 guesses.',hard:'5 guesses.'},
 run(api){const T=TOURS[ri(TOURS.length,api.r)],keys=Object.keys(T.sec),ans=keys[ri(keys.length,api.r)],[role,path]=T.sec[ans],tries={easy:8,medium:6,hard:5}[api.lv];
  let rows=[],hints=api.lv==='easy'?{conf:1}:{},over=false;const all=Object.keys(NAT).sort();
  const stageTxt=c=>c in T.st?(T.third[c]?`Semi-finals (${T.third[c]})`:STG[T.st[c]]):"Didn't qualify";
  const met=c=>{const m=path.filter(p=>p[1]===c);return m.length?m.map(p=>`${p[0]}: <b>${esc(p[2])}</b>`).join('<br>'):'—'};
  const draw=msg=>{api.top(`Guess <b>${Math.min(rows.length+1,tries)}</b>/${tries}`);
   api.el.innerHTML=`<div class="qcard" style="padding:14px"><small>${esc(T.name)} · ${esc(T.where)}</small>Which team was the <span style="color:var(--gold)">${role==='Host'?'host':role.toLowerCase()}</span>?</div>
   <div class="hintrow"><button class="hintb" data-h="teams" ${hints.teams?'disabled':''}>${hints.teams?`${T.teams} teams took part`:'Hint: number of teams'}</button><button class="hintb" data-h="conf" ${hints.conf?'disabled':''}>${hints.conf?'Confederation colours on':'Hint: confederation colours'}</button><button class="hintb" data-h="last" ${hints.last?'disabled':''}>${hints.last?`Their last match: ${esc(path[path.length-1][0])}, ${esc(path[path.length-1][2])}`:'Hint: score of their last match'}</button></div>
   ${over?'':`<form class="guess" id="gf"><input id="gi" list="gl" placeholder="Type a country" autocomplete="off" aria-label="Your guess"><button>Guess</button></form><datalist id="gl">${all.map(n=>`<option value="${esc(n)}">`).join('')}</datalist>`}
   <div class="msg" id="gm">${esc(msg||'')}</div>
   <div class="dgrid nt"><div class="dh">Team</div><div class="dh">Confed.</div><div class="dh">Went out in</div><div class="dh">Vs the answer</div>
   ${rows.map((c,k)=>{const s=c in T.st?T.st[c]:-1,as=T.st[ans],win=c===ans;return `<div class="dc ${win?'cg':'cn'} nm" style="--d:0ms">${NAT[c][0]} ${esc(c)}</div><div class="dc ${hints.conf?(NAT[c][1]===NAT[ans][1]?'cg':'cr'):'cn'}" style="--d:120ms">${NAT[c][1]}</div><div class="dc ${s===as?'cg':'cn'}" style="--d:240ms">${esc(stageTxt(c))}${!win&&s>=0&&s!==as?` <span class="ar">${as>s?'↑':'↓'}</span>`:''}</div><div class="dc cn small" style="--d:360ms">${win?'🎯 That\'s the answer!':met(c)}</div>`}).join('')}</div>
   ${LEGNT}`;
   api.el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{hints[b.dataset.h]=1;draw()});
   if(over)return;const inp=$('#gi');setTimeout(()=>{try{inp.focus()}catch(e){}},50);
   $('#gf').onsubmit=e=>{e.preventDefault();const v=all.find(n=>norm(n)===norm(inp.value.trim()));if(!v)return draw('Pick a country from the list');if(rows.includes(v))return draw('Already guessed');
    rows.unshift(v);const won=v===ans;if(won||rows.length>=tries){over=true;const used=Object.keys(hints).filter(h=>!(h==='conf'&&api.lv==='easy')).length;
     draw(won?`Got it in ${rows.length}!`:`It was ${ans}`);api.after(()=>api.finish({...fracR(api.lv,won?(rows.length<=Math.ceil(tries/2)?1:.6)*(used?.8:1):0,10),txt:won?`${ans} in ${rows.length} guess${rows.length>1?'es':''}${used?` · ${used} hint${used>1?'s':''}`:''}`:`Answer: ${ans} (${role}, ${T.name})`}),1600);return}draw()}};
  draw()}},
});
