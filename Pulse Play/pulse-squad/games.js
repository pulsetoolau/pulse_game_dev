/* Pulse Player training games: 20 skill games, 5 for each of the 4 player stats (FIN, VIS, SPD, PHY; PHY is stored under the key tkl so older saves still count).
   Game code taken from the Pulse Play artifact. Each day one game per stat is in the lineup: 4 training games a day,
   each with one go per day. Every stat's 5 games run in a shuffled 5-day cycle, never the same game two days running. */
// true/false statements for Blitz
// moving marker on a bar with a target zone (Penalty Kick, Last-Ditch Tackle), and canvas helpers
function meter(api,o){let k=0,score=0,pos=0,dir=1,lt=performance.now(),zs=0,locked=true;const log=[];
  api.el.innerHTML=`<div class="qcard">${o.q}</div><div class="meter ${o.cls}"><i class="mz" id="mz"></i><i class="mk" id="mk">${o.mk}</i></div><div class="msg" id="mm"></div><button class="go" id="mt">${o.btn}</button><p class="sub" style="text-align:center;margin-top:8px">Or press Space.</p>`;
  const top=()=>api.top(`${o.unit} <b>${Math.min(k+1,3)}</b>/3 · ${score} ${o.sc}`);
  const round=()=>{zs=(o.lo||.1)+api.r()*((o.lo?.9:.8)-(o.lo||.1)-o.w);const z=$('#mz');z.style.left=zs*100+'%';z.style.width=o.w*100+'%';pos=0;dir=1;lt=performance.now();locked=false;top();$('#mm').textContent='';$('#mt').disabled=false};
  const hit=(auto)=>{if(locked)return;locked=true;$('#mt').disabled=true;const inZ=!auto&&pos>=zs&&pos<=zs+o.w,near=!auto&&!inZ&&pos>=zs-.07&&pos<=zs+o.w+.07,early=!auto&&pos<zs;
   const [m,g]=o.res(inZ,near,early);score+=g;log.push([`${o.unit} ${k+1}: ${m}`,g>0]);$('#mm').textContent=m;k++;top();
   api.after(()=>{if(k>=3)return api.finish({...fracR(api.lv,score/3,10),txt:`${score}/3 ${o.sc}`,html:rev(log)});round()},1200)};
  $('#mt').onclick=()=>hit(false);api.key(e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();hit(false)}});
  const loop=t=>{if(!api.alive)return;const dt=Math.min(.05,(t-lt)/1000);lt=t;
   if(!locked){pos+=dir*o.sp*dt;if(o.oneway){if(pos>=1){pos=1;hit(true)}}else{if(pos>1){pos=1;dir=-1}if(pos<0){pos=0;dir=1}}}
   const mk=$('#mk');if(mk)mk.style.left=pos*100+'%';requestAnimationFrame(loop)};
  round();requestAnimationFrame(loop)}
function cvSetup(api,extra=''){api.el.innerHTML=`<div class="cv"><canvas id="gc"></canvas><div class="cvmsg" id="cm"></div></div>${extra}`;
  const cv=$('#gc'),ctx=cv.getContext('2d'),o={cv,ctx,W:300,H:400,msg:t=>{const m=$('#cm');if(m)m.textContent=t}};
  const b=cv.getBoundingClientRect(),d=devicePixelRatio||1;o.W=b.width;o.H=b.height;cv.width=o.W*d;cv.height=o.H*d;ctx.setTransform(d,0,0,d,0,0);
  o.pt=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  o.loop=f=>{let lt=performance.now();const L=t=>{if(!api.alive)return;const dt=Math.min(.05,(t-lt)/1000);lt=t;f(dt,t);requestAnimationFrame(L)};requestAnimationFrame(L)};return o}
function grass(ctx,W,H){for(let k=0;k<10;k++){ctx.fillStyle=k%2?'#237A3F':'#1F6B37';ctx.fillRect(0,k*H/10,W,H/10+1)}}
function ballAt(ctx,x,y,r){ctx.fillStyle='#F4F6F8';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#111';ctx.beginPath();ctx.arc(x,y,r*.38,0,7);ctx.fill()}
// A defender standing in a wall, seen from behind the ball: head at top, feet at feet, w wide.
function wallMan(ctx,x,top,feet,w){const h=feet-top,r=w*.2;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,feet,w*.45,w*.1,0,0,7);ctx.fill();
 ctx.lineCap='round';ctx.strokeStyle='#E0353B';ctx.lineWidth=w*.17;ctx.beginPath();ctx.moveTo(x-w*.13,top+h*.66);ctx.lineTo(x-w*.15,feet-w*.06);ctx.moveTo(x+w*.13,top+h*.66);ctx.lineTo(x+w*.15,feet-w*.06);ctx.stroke();
 ctx.fillStyle='#0D0F14';for(const d of[-1,1]){ctx.beginPath();ctx.ellipse(x+d*w*.16,feet-w*.03,w*.12,w*.07,0,0,7);ctx.fill()}
 ctx.fillStyle='#F4F6F8';ctx.beginPath();ctx.roundRect(x-w*.3,top+h*.52,w*.6,h*.16,w*.05);ctx.fill();
 ctx.fillStyle='#E0353B';ctx.beginPath();ctx.roundRect(x-w*.36,top+r*2.1,w*.72,h*.55-r*2.1+2,w*.12);ctx.fill();ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(x-w*.33,top+h*.36,w*.66,w*.16);
 ctx.fillStyle='#C68B5E';ctx.beginPath();ctx.arc(x,top+r,r,0,7);ctx.fill();ctx.fillStyle='#2A1C14';ctx.beginPath();ctx.arc(x,top+r*.9,r*1.02,Math.PI*1.05,Math.PI*1.95);ctx.fill()}
// A player seen from above: shoulders in the kit colour, head, optional shirt number underneath.
function topMan(ctx,x,y,r,kit,num){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x+2,y+3,r*1.1,r*.8,0,0,7);ctx.fill();ctx.fillStyle=kit;ctx.beginPath();ctx.ellipse(x,y,r*1.15,r*.72,0,0,7);ctx.fill();ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle='#2A1C14';ctx.beginPath();ctx.arc(x,y,r*.48,0,7);ctx.fill();if(num){ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(r*.85)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(num,x,y+r*1.35)}}
// Shared look for the PHY games (same as Finishing and Speed): a strip of stands with crowd and ad boards, striped grass, players.
const CROWD=['#3A4A66','#5B6B8A','#7A2E3B','#2E5B7A','#8A8F99','#4C3A66'];
function crowdStrip(r,W,h){const c=[],n=Math.round(W*h/60);for(let i=0;i<n;i++)c.push([r()*W,r()*Math.max(1,h-18),CROWD[ri(6,r)]]);
 // flip: the stands are below the pitch (the boards sit on top of the strip)
 return(ctx,y0,flip)=>{const g=ctx.createLinearGradient(0,y0,0,y0+h);g.addColorStop(0,flip?'#17253D':'#0A0F1A');g.addColorStop(1,flip?'#0A0F1A':'#17253D');ctx.fillStyle=g;ctx.fillRect(0,y0,W,h);
  for(const[x,y,col]of c){ctx.fillStyle=col;ctx.fillRect(x,flip?y0+h-y-3:y0+y,3,3)}
  const by=flip?y0:y0+h-16;ctx.fillStyle='#0F2C63';ctx.fillRect(0,by,W,16);ctx.fillStyle='rgba(56,216,255,.5)';for(let x=8;x<W;x+=84)ctx.fillRect(x,by+5,54,6)}}
function stripes(ctx,W,y0,y1,n,off=0){const h=(y1-y0)/n,o=((off%(2*h))+2*h)%(2*h);for(let k=-2;k<=n+1;k++){const a=Math.max(y0,y0+k*h+o),b=Math.min(y1,y0+(k+1)*h+o);if(b>a){ctx.fillStyle=(k%2+2)%2?'#23803F':'#1D7036';ctx.fillRect(0,a,W,b-a+.5)}}}
// a player seen from behind, feet at (x,y), k pixels per metre; ph swings the stride; lean tilts him (radians)
function backRunner(ctx,x,y,k,kit,num,ph,lean=0){const h=1.8*k,w=h*.27,sw=Math.sin(ph)*.5;ctx.save();ctx.translate(x,y);ctx.rotate(lean);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(0,0,w*.9,w*.22,0,0,7);ctx.fill();
 const hip=-h*.47,leg=(o,a)=>{ctx.strokeStyle='#E9B48A';ctx.lineWidth=w*.28;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(o,hip);const ky=hip+h*.22+a*h*.04;ctx.lineTo(o,ky);ctx.lineTo(o*1.2,-h*.04-Math.max(0,a)*h*.1);ctx.stroke();
  ctx.fillStyle='#14171F';ctx.beginPath();ctx.ellipse(o*1.2,-h*.03-Math.max(0,a)*h*.1,w*.2,w*.12,0,0,7);ctx.fill();ctx.fillStyle='#F2F2F2';ctx.fillRect(o-w*.15,ky+h*.02,w*.3,h*.1)};
 leg(-w*.25,sw);leg(w*.25,-sw);ctx.fillStyle='#14171F';ctx.beginPath();ctx.roundRect(-w*.55,hip-h*.06,w*1.1,h*.15,w*.1);ctx.fill();
 const arm=(o,a)=>{ctx.strokeStyle=kit;ctx.lineWidth=w*.3;ctx.beginPath();ctx.moveTo(o,hip-h*.3);ctx.lineTo(o*1.25,hip-h*.17-a*h*.06);ctx.stroke();ctx.strokeStyle='#E9B48A';ctx.lineWidth=w*.24;ctx.beginPath();ctx.moveTo(o*1.25,hip-h*.17-a*h*.06);ctx.lineTo(o*1.2,hip-h*.06-a*h*.12);ctx.stroke()};
 arm(-w*.55,-sw);arm(w*.55,sw);ctx.fillStyle=kit;ctx.beginPath();ctx.roundRect(-w*.55,hip-h*.36,w*1.1,h*.34,w*.18);ctx.fill();
 if(num){ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(h*.16)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(num),0,hip-h*.2)}
 ctx.fillStyle='#E9B48A';ctx.beginPath();ctx.arc(0,hip-h*.45,w*.38,0,7);ctx.fill();ctx.fillStyle='#3A2516';ctx.beginPath();ctx.arc(0,hip-h*.47,w*.38,0,7);ctx.fill();ctx.restore()}
// a goal seen from above: posts, net and six-yard depth; at the top (down=false) or bottom of the pitch
function topGoal(ctx,cx,y,hw,d,down){const s=down?1:-1;ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(cx-hw,down?y:y-d,hw*2,d);ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=1;
 for(let x=cx-hw;x<=cx+hw;x+=8){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+s*d);ctx.stroke()}for(let k=1;k<4;k++){const yy=y+s*d*k/4;ctx.beginPath();ctx.moveTo(cx-hw,yy);ctx.lineTo(cx+hw,yy);ctx.stroke()}
 ctx.strokeStyle='#F4F6F8';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx-hw,y);ctx.lineTo(cx-hw,y+s*d);ctx.lineTo(cx+hw,y+s*d);ctx.lineTo(cx+hw,y);ctx.stroke()}
function popText(ctx,pops,dt){for(const p of pops){p.t+=dt;ctx.globalAlpha=Math.max(0,1-p.t/1);ctx.fillStyle=p.bad?'#FF8080':'#FFC93C';ctx.font='900 19px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.txt,p.x,p.y-p.t*36);ctx.globalAlpha=1}return pops.filter(p=>p.t<1)}
// Shared look for the VIS games: stands at the top, striped grass and a full pitch drawn in field units (100 wide, 120 long, attacking upwards).
// X/Y map field units to the canvas, fp turns a pointer event into field units, timer draws the countdown under the stands, ring a glowing circle.
function visField(api,extra){const c=cvSetup(api,extra),ctx=c.ctx,W=c.W,H=c.H,TOP=Math.round(H*.1),sy=(H-TOP-8)/121,sx=Math.min((W-24)/100,sy*1.8),s=Math.min(sx,sy),ox=(W-100*sx)/2,oy=TOP+4,stand=crowdStrip(api.r,W,TOP);
 const X=x=>ox+x*sx,Y=y=>oy+y*sy;
 const pitch=(dim=0)=>{stand(ctx,0);stripes(ctx,W,TOP,H,10);ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=2;
  ctx.beginPath();ctx.rect(X(0),Y(0),100*sx,120*sy);ctx.moveTo(X(0),Y(60));ctx.lineTo(X(100),Y(60));ctx.rect(X(30),Y(0),40*sx,18*sy);ctx.rect(X(41),Y(0),18*sx,6*sy);ctx.stroke();
  ctx.beginPath();ctx.arc(X(50),Y(60),11*sy,0,7);ctx.stroke();ctx.beginPath();ctx.arc(X(50),Y(12),8*sy,Math.asin(.75),Math.PI-Math.asin(.75));ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.8)';for(const[x,y]of[[50,60],[50,12]]){ctx.beginPath();ctx.arc(X(x),Y(y),2.5,0,7);ctx.fill()}
  topGoal(ctx,X(50),Y(0),5*sx,Math.min(TOP*.5,4*s),false);
  if(dim){ctx.fillStyle=`rgba(3,6,14,${dim})`;ctx.fillRect(0,TOP,W,H-TOP);const g=ctx.createRadialGradient(W/2,(TOP+H)/2,0,W/2,(TOP+H)/2,H*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=g;ctx.fillRect(0,TOP,W,H-TOP)}};
 const timer=f=>{f=Math.max(0,Math.min(1,f));ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,TOP,W,5);ctx.fillStyle=f<.3?'#FF6B6B':'#FFC93C';ctx.fillRect(0,TOP,W*f,5)};
 const ring=(x,y,r,col,dash,ry)=>{ctx.save();ctx.strokeStyle=col;ctx.lineWidth=3;ctx.shadowColor=col;ctx.shadowBlur=12;if(dash)ctx.setLineDash([6,5]);ctx.beginPath();ctx.ellipse(x,y,r,ry??r,0,0,7);ctx.stroke();ctx.restore()};
 return{...c,TOP,s,sx,sy,X,Y,pitch,timer,ring,fp:e=>{const p=c.pt(e);return{x:(p.x-ox)/sx,y:(p.y-oy)/sy}}}}
// Shared penalty-box view: crowd, pitch, goal with net, and a goalkeeper (pose q: centre c, lean phi, dive e).
function goalView(c,r,o={}){const ctx=c.ctx,W=c.W,H=c.H,KIT='#F2C230',gw=o.gw||Math.min(W*.86,H*1.2),gh=gw/3,gx=o.gx??(W-gw)/2,gy=o.gy??Math.max(H*.2,64),gb=gy+gh,kh=gh*.74,pw=Math.max(5,gw*.016),hz=gb-gh*.32,
   sp=o.sp||{x:W/2,y:gb+(H-gb)*.7},R0=Math.max(9,W*.024),R1=Math.max(5,gw*.016),rr=Math.max(10,gw*.032),bt=gy+gh*.1,bb=gb-gh*.08,bl=gx+gw*.04,br=gx+gw*.96;
  const crowd=[];for(let i=0;i<300;i++)crowd.push([r()*W,6+r()*(hz-32),['#3A4A66','#5B6B8A','#7A2E3B','#2E5B7A','#8A8F99','#4C3A66'][ri(6,r)]]);
  const scene=()=>{const g=ctx.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#0A0F1A');g.addColorStop(1,'#17253D');ctx.fillStyle=g;ctx.fillRect(0,0,W,hz);
   for(const[x,y,col]of crowd){ctx.fillStyle=col;ctx.fillRect(x,y,3,3)}
   ctx.fillStyle='#0F2C63';ctx.fillRect(0,hz-22,W,22);ctx.fillStyle='rgba(56,216,255,.5)';for(let x=10;x<W;x+=96)ctx.fillRect(x,hz-15,60,8);
   for(let i=0;i<12;i++){const a=hz+(H-hz)*Math.pow(i/12,1.6),b=hz+(H-hz)*Math.pow((i+1)/12,1.6);ctx.fillStyle=i%2?'#23803F':'#1D7036';ctx.fillRect(0,a,W,b-a+1)}
   ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,gb);ctx.lineTo(W,gb);const y6=gb+(H-gb)*.22;if(!o.noLines){
   ctx.moveTo(gx-gw*.25,gb);ctx.lineTo(gx-gw*.4,y6);ctx.lineTo(gx+gw*1.4,y6);ctx.lineTo(gx+gw*1.25,gb);ctx.moveTo(gx-gw*.9,gb);ctx.lineTo(gx-gw*1.6,H);ctx.moveTo(gx+gw*1.9,gb);ctx.lineTo(gx+gw*2.6,H)}ctx.stroke();
   if(!o.noSpot){ctx.fillStyle='rgba(255,255,255,.85)';ctx.beginPath();ctx.ellipse(sp.x,sp.y+R0*.6,R0*.55,R0*.22,0,0,7);ctx.fill()}};
  const net=()=>{ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(bl,bt,br-bl,bb-bt);ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1;ctx.beginPath();const st2=gw/40;
   for(let x=bl;x<=br+.1;x+=st2){ctx.moveTo(x,bt);ctx.lineTo(x,bb)}for(let y=bt;y<=bb+.1;y+=st2){ctx.moveTo(bl,y);ctx.lineTo(br,y)}
   for(let i=0;i<=10;i++){const f=i/10;ctx.moveTo(gx,gy+gh*f);ctx.lineTo(bl,bt+(bb-bt)*f);ctx.moveTo(gx+gw,gy+gh*f);ctx.lineTo(br,bt+(bb-bt)*f)}
   for(let i=0;i<=24;i++){const f=i/24;ctx.moveTo(gx+gw*f,gy);ctx.lineTo(bl+(br-bl)*f,bt)}ctx.stroke();
   ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(gx,gb);ctx.lineTo(bl,bb);ctx.lineTo(br,bb);ctx.lineTo(gx+gw,gb);ctx.moveTo(bl,bb);ctx.lineTo(bl,bt);ctx.lineTo(br,bt);ctx.lineTo(br,bb);ctx.stroke()};
  const posts=()=>{ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(gx-pw/2,gb,gw+pw,3);ctx.strokeStyle='#F4F6F8';ctx.lineWidth=pw;ctx.lineJoin='miter';ctx.beginPath();ctx.moveTo(gx,gb);ctx.lineTo(gx,gy);ctx.lineTo(gx+gw,gy);ctx.lineTo(gx+gw,gb);ctx.stroke();
   ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=pw*.35;ctx.beginPath();ctx.moveTo(gx+pw*.3,gb);ctx.lineTo(gx+pw*.3,gy+pw*.3);ctx.lineTo(gx+gw+pw*.3,gy+pw*.3);ctx.moveTo(gx+gw+pw*.3,gy+pw*.3);ctx.lineTo(gx+gw+pw*.3,gb);ctx.stroke()};
  const keeper=q=>{const{c:o,phi,e}=q,s=kh,lw=s*.085;ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(o.x,gb+2,s*.2+Math.abs(Math.sin(phi))*s*.3,s*.05,0,0,7);ctx.fill();
   ctx.save();ctx.translate(o.x,o.y);ctx.rotate(phi);ctx.lineCap='round';const sp2=.1*(1-e)+.035,lerp=(a,b)=>a+(b-a)*e;
   ctx.strokeStyle='#1B1F2A';ctx.lineWidth=lw*1.15;ctx.beginPath();ctx.moveTo(-s*.05,s*.1);ctx.lineTo(-s*sp2,s*.3);ctx.moveTo(s*.05,s*.1);ctx.lineTo(s*sp2,s*.3);ctx.stroke();
   ctx.strokeStyle=KIT;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(-s*sp2,s*.3);ctx.lineTo(-s*sp2*1.1,s*.45);ctx.moveTo(s*sp2,s*.3);ctx.lineTo(s*sp2*1.1,s*.45);ctx.stroke();
   ctx.fillStyle='#0D0F14';for(const d of[-1,1]){ctx.beginPath();ctx.ellipse(d*s*sp2*1.1+d*lw*.2,s*.48,lw*.7,lw*.45,0,0,7);ctx.fill()}
   ctx.fillStyle='#1B1F2A';ctx.beginPath();ctx.roundRect(-s*.13,s*-.02,s*.26,s*.15,s*.03);ctx.fill();
   const ax=[[-.12,-.24],[.12,-.24]],idleH=[[-.3,-.06],[.3,-.06]],diveH=[[-.09,-.66],[.09,-.66]];
   ctx.strokeStyle=KIT;ctx.lineWidth=lw*.9;ctx.beginPath();for(let i=0;i<2;i++){ctx.moveTo(s*ax[i][0],s*ax[i][1]);ctx.lineTo(s*lerp(idleH[i][0],diveH[i][0]),s*lerp(idleH[i][1],diveH[i][1]))}ctx.stroke();
   ctx.fillStyle=KIT;ctx.beginPath();ctx.roundRect(-s*.14,-s*.29,s*.28,s*.32,s*.06);ctx.fill();ctx.fillStyle='rgba(0,0,0,.18)';ctx.fillRect(-s*.14+1,-s*.12,s*.28-2,s*.04);
   ctx.fillStyle='#1B1F2A';ctx.font=`900 ${Math.round(s*.13)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('1',0,-s*.17);
   for(let i=0;i<2;i++){const hx=s*lerp(idleH[i][0],diveH[i][0]),hy=s*lerp(idleH[i][1],diveH[i][1]);ctx.fillStyle='#F4F6F8';ctx.beginPath();ctx.arc(hx,hy,s*.058,0,7);ctx.fill();ctx.strokeStyle='#38D8FF';ctx.lineWidth=2;ctx.stroke()}
   ctx.fillStyle='#C68B5E';ctx.beginPath();ctx.arc(0,-s*.38,s*.085,0,7);ctx.fill();ctx.fillStyle='#2A1C14';ctx.beginPath();ctx.arc(0,-s*.39,s*.088,Math.PI*1.05,Math.PI*1.95);ctx.fill();
   ctx.restore()};
  const ret=(x,y,a)=>{ctx.globalAlpha=a;ctx.strokeStyle='#38D8FF';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,11,0,7);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){ctx.moveTo(x+dx*5,y+dy*5);ctx.lineTo(x+dx*18,y+dy*18)}ctx.stroke();ctx.globalAlpha=1};
  return{gw,gh,gx,gy,gb,kh,pw,hz,sp,R0,R1,rr,bt,bb,bl,br,scene,net,posts,keeper,ret}}
function dotP(ctx,x,y,r,col,n){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(x,y+r*.9,r,r*.35,0,0,7);ctx.fill();ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();if(n){ctx.fillStyle='#fff';ctx.font=`900 ${r}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n,x,y+1)}}
Object.assign(G,{
bins:{ic:'🥅',name:'Top Bins',d:'Hit the target boards in the four corners. Tap to stop the line across the goal, then tap to stop the line for the height. A board is worth 3 points, any other goal 1. Once a board is hit it is gone for the rest of the game, so pick a different corner each time. 3 shots.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Big boards, slow lines.',medium:'Smaller boards, quicker lines.',hard:'Small boards, fast lines.'},
 run(api){const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Board: 3 pts · other goal: 1 pt · keeper, post, bar or miss: 0 · a board you hit is gone for the rest of the game · Space works too</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const V=goalView(c,api.r),{gw,gh,gx,gy,gb,kh,pw,sp,R0,R1,rr,bt,bb,scene,net,posts,keeper,ret}=V;
  const SPD={easy:.5,medium:.8,hard:1}[api.lv],bs=gh*{easy:.42,medium:.34,hard:.3}[api.lv],FLY=.5,N=3;
  const B=[[0,0],[1,0],[0,1],[1,1]].map(([i,j])=>({x:i?gx+gw-pw/2-bs:gx+pw/2,y:j?gb-bs:gy+pw/2,top:!j,hit:0,gone:0,fl:0}));
  let k=0,pts=0,st='x',T=0,t0=0,ax=.5,ay=.5,ks=null;const log=[],res=[];
  const sx=t=>-.08+1.16*(.5-.5*Math.cos(t*SPD*Math.PI*2)),sy=t=>-.15+1.15*(.5-.5*Math.cos(t*SPD*1.1*Math.PI*2));
  const top=()=>api.top(`Shot <b>${Math.min(k+1,N)}</b>/${N} · ${pts} pts`);
  const kq=()=>({c:{x:W/2+Math.sin(T*1.7)*gw*.03,y:gb-kh/2-Math.abs(Math.sin(T*3.4))*kh*.03},phi:0,e:0});
  const dseg=(p,a,b)=>{const vx=b.x-a.x,vy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.y-a.y)*vy)/(vx*vx+vy*vy)));return Math.hypot(p.x-a.x-vx*t,p.y-a.y-vy*t)};
  const saved=(tp,q)=>{const o=q.c;return Math.min(dseg(tp,{x:o.x,y:o.y-kh*.45},{x:o.x,y:o.y+kh*.5}),dseg(tp,{x:o.x-kh*.3,y:o.y-kh*.1},{x:o.x+kh*.3,y:o.y-kh*.1}))<=rr*.9+R1};
  const judge=(tp,q,shot)=>{const X=tp.x-gx,Y=tp.y-gy,hw=pw/2+R1*.5;
   if(((Math.abs(X)<=hw||Math.abs(X-gw)<=hw)&&Y>=-hw&&Y<=gh)||(Math.abs(Y)<=hw&&X>=-hw&&X<=gw+hw))return['wood',-1];
   if(X<0||X>gw)return['wide',-1];if(Y<0)return['over',-1];
   const bi=B.findIndex(b=>tp.x>=b.x&&tp.x<=b.x+bs&&tp.y>=b.y&&tp.y<=b.y+bs);
   if(bi>=0&&!B[bi].hit)return['board',bi];
   if(saved(tp,q))return['save',-1];return['goal',bi]};
  const target=()=>({x:gx+ax*gw,y:Math.min(gb-R1*1.1,gy+ay*gh)});
  const shoot=()=>{const tp=target(),[out,bi]=judge(tp,kq(),k);ks={tp,out,bi,t:0};st='fly';c.msg('')};
  const settle=()=>{ks.done=1;const{out,bi}=ks;let g=0,m;
   if(out==='board'){g=3;B[bi].hit=1;B[bi].fl=1;m=B[bi].top?'TOP BINS! Board hit +3 🎯':'Board hit! +3 🎯'}
   else if(out==='goal'){g=1;m=bi>=0?'Goal +1 (that board is already gone)':'Goal +1 ⚽'}
   else m={save:'Saved by the keeper 🧤',wood:Math.abs(ks.tp.y-gy)<=pw?'Woodwork! Off the bar':'Woodwork! Off the post',wide:'Wide!',over:'Over the bar!'}[out];
   pts+=g;res.push(g);log.push([`Shot ${k+1}: ${m}`,g>0]);c.msg(m);top();
   api.after(()=>{k++;if(k>=N)return api.finish({...fracR(api.lv,pts/9,10),txt:`${pts}/9 pts from ${N} shots`,html:rev(log)});B.forEach(b=>{if(b.hit)b.gone=1});ks=null;st='x';t0=T;c.msg(`Shot ${k+1}/${N}: tap to pick your line`);top()},1500)};
  const tap=()=>{if(st==='x'){ax=sx(T-t0);st='y';t0=T;c.msg('Tap to set the height')}else if(st==='y'){ay=sy(T-t0);shoot()}};
  c.cv.onpointerdown=e=>{e.preventDefault();tap()};api.key(e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tap()}});
  const ballPos=()=>{const{tp,t,out}=ks;
   if(t<=FLY){const s=t/FLY;return{x:sp.x+(tp.x-sp.x)*s,y:sp.y+(tp.y-sp.y)*s-Math.sin(Math.PI*s)*H*.03,r:R0+(R1-R0)*Math.pow(s,.7)}}
   const u=Math.min(1,(t-FLY)/.7);
   if(out==='goal'){const v={x:W/2+(tp.x-W/2)*.9,y:bt+(tp.y-gy)*((bb-bt)/gh)},e=Math.min(1,u*3),f=Math.max(0,Math.min(1,(u-.33)/.5)),y=tp.y+(v.y-tp.y)*e;return{x:tp.x+(v.x-tp.x)*e,y:y+(bb-R1-y)*f*f,r:R1*.85}}
   if(out==='board')return{x:tp.x+Math.sign(W/2-tp.x)*u*gw*.05,y:tp.y+(gb-R1-tp.y)*u*u,r:R1};
   if(out==='wide'||out==='over')return{x:tp.x+(tp.x-sp.x)*u*.3,y:tp.y+(tp.y-sp.y)*u*.3,r:R1*(1-u*.4)};
   let vx=Math.sign(W/2-tp.x)*.45,vy=1;if(out==='save'){vx=Math.sign(tp.x-W/2)*.7;vy=.9}else if(Math.abs(tp.y-gy)<=pw)vx=Math.sign(tp.x-W/2)*.25;
   return{x:tp.x+vx*u*gw*.35,y:tp.y+vy*u*gw*.35,r:R1+(R0*.85-R1)*u}};
  const board=(b,i)=>{const down=b.gone,x=b.x,y=b.y,cx=x+bs/2,cy=y+bs/2;
   if(down){ctx.setLineDash([5,5]);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.strokeRect(x+2,y+2,bs-4,bs-4);ctx.setLineDash([]);return}
   const fl=b.fl>0?b.fl:0;ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(x+3,y+3,bs,bs);ctx.fillStyle='#F4F6F8';ctx.fillRect(x,y,bs,bs);ctx.strokeStyle='#1B1F2A';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,bs-2,bs-2);
   for(const[f,col]of[[.42,'#E0353B'],[.31,'#F4F6F8'],[.2,'#E0353B'],[.09,'#F4F6F8']]){ctx.fillStyle=col;ctx.beginPath();ctx.arc(cx,cy,bs*f,0,7);ctx.fill()}
   ctx.fillStyle='#1B1F2A';ctx.font=`900 ${Math.round(bs*.16)}px system-ui,sans-serif`;ctx.textAlign=b.x<W/2?'left':'right';ctx.textBaseline=b.top?'bottom':'top';ctx.fillText('3',b.x<W/2?x+bs*.07:x+bs*.93,b.top?y+bs*.97:y+bs*.05);
   if(fl){ctx.fillStyle=`rgba(255,210,60,${fl*.7})`;ctx.fillRect(x,y,bs,bs);b.fl=Math.max(0,fl-.03)}};
  c.loop(dt=>{T+=dt;if(ks){ks.t+=dt;if(ks.t>=FLY&&!ks.done)settle()}
   scene();net();const b=ks?ballPos():{x:sp.x,y:sp.y,r:R0},behind=ks&&ks.t>FLY&&ks.out==='goal';
   if(behind)ballAt(ctx,b.x,b.y,b.r);B.forEach(board);posts();keeper(kq());
   if(!behind&&!(ks&&ks.t>FLY+.7&&(ks.out==='wide'||ks.out==='over'))){if(!ks||ks.t<FLY){const s=ks?ks.t/FLY:0;ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(b.x,sp.y+(gb-sp.y)*s+b.r*.8,b.r*.9,b.r*.3,0,0,7);ctx.fill()}ballAt(ctx,b.x,b.y,b.r)}
   if(ks&&ks.t<.35){const u=ks.t/.35;ctx.strokeStyle=`rgba(255,210,60,${1-u})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(sp.x,sp.y,R0*(1.3+u*2.5),0,7);for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.moveTo(sp.x+Math.cos(a)*R0*(1.6+u*2),sp.y+Math.sin(a)*R0*(1.6+u*2));ctx.lineTo(sp.x+Math.cos(a)*R0*(2.4+u*3),sp.y+Math.sin(a)*R0*(2.4+u*3))}ctx.stroke()}
   if(st==='x'||st==='y'){const x=gx+(st==='x'?sx(T-t0):ax)*gw;ctx.strokeStyle='#38D8FF';ctx.lineWidth=st==='x'?3:4;ctx.setLineDash(st==='x'?[8,6]:[]);ctx.beginPath();ctx.moveTo(x,gy-gh*.22);ctx.lineTo(x,gb);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#38D8FF';ctx.beginPath();ctx.moveTo(x-8,gy-gh*.22-10);ctx.lineTo(x+8,gy-gh*.22-10);ctx.lineTo(x,gy-gh*.22);ctx.fill();
    if(st==='y'){const y=Math.min(gb-R1*1.1,gy+sy(T-t0)*gh);ctx.setLineDash([8,6]);ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(gx-gw*.06,y);ctx.lineTo(gx+gw*1.06,y);ctx.stroke();ctx.setLineDash([]);ret(x,y,1)}}
   for(let i=0;i<N;i++){const x=W/2+(i-(N-1)/2)*26,y=H-16;ctx.beginPath();ctx.arc(x,y,9,0,7);if(i<res.length){ctx.fillStyle=res[i]===3?'#FFC93C':res[i]?'#3DBE6B':'#E0353B';ctx.fill();ctx.fillStyle='#0B0F18';ctx.font='900 11px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(res[i]),x,y+.5)}else{ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.stroke()}}});
  if(PRACTICE_ON)window.__bins={B,bs,gx,gy,gw,gh,sim:(nx,ny,n=2000,ms=45)=>{const o={board:0,goal:0,save:0,wood:0,wide:0,over:0},T0=T;let p=0;const gs=()=>Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random())*ms/1000;
   const tx=Math.acos(1-2*(nx+.08)/1.16)/(2*Math.PI*SPD),ty=Math.acos(1-2*(ny+.15)/1.15)/(2*Math.PI*SPD*1.1);
   for(let i=0;i<n;i++){T=Math.random()*100;const a=sx(tx+gs()),h=sy(ty+gs()),tp={x:gx+a*gw,y:Math.min(gb-R1*1.1,gy+h*gh)},[out]=judge(tp,kq(),-5);o[out]++;p+=out==='board'?3:out==='goal'?1:0}
   T=T0;for(const x in o)o[x]=Math.round(o[x]/n*100);o.avgPts=Math.round(p/n*100)/100;return o}};
  t0=T;c.msg(`Shot 1/${N}: tap to pick your line`);top()}}
,
pen:{ic:'🦶',name:'Penalty Kick',d:'Beat the keeper from the spot. Tap to stop the line where you want the ball to go, then tap to set the power: more power, higher shot. Too much and it flies over the bar. 3 penalties.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Slow line and power meter. The keeper often guesses wrong.',medium:'Quicker line and meter. The keeper reads you more often.',hard:'Fast line and meter. A sharp keeper who reads most kicks.'},
 run(api){const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Tap to pick your line · tap to set the power (more power = higher) · Space works too · score all 3 for full marks</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const L={easy:{sx:.42,ps:.5,read:.3,del:.22,reach:.27,dive:.6},medium:{sx:.6,ps:.7,read:.45,del:.15,reach:.31,dive:.5},hard:{sx:.85,ps:.95,read:.58,del:.1,reach:.33,dive:.45}}[api.lv];
  let FLY=.45,t0=0,ax=.5;const N=3,BAR=.82,V=goalView(c,api.r),{gw,gh,gx,gy,gb,kh,pw,hz,sp,R0,R1,rr,bt,bb,bl,br,scene,net,posts,keeper,ret}=V;
  let k=0,goals=0,st='x',T=0,ks=null,bias=0;const log=[],res=[];
  const top=()=>api.top(`Penalty <b>${Math.min(k+1,N)}</b>/${N} · ${goals} scored`);
  const sweep=t=>-.08+1.16*(.5-.5*Math.cos(t*L.sx*Math.PI*2)),meter=t=>.5-.5*Math.cos(t*L.ps*Math.PI*2);
  // Line sets where across the goal; power sets the height (BAR = level with the crossbar) and the pace: soft shots are slow.
  const kick=(a,p)=>({tp:{x:gx+a*gw,y:Math.min(gb-R1*1.1,gb-p/BAR*gh)},fly:.62-.2*p,q:p<.3?'weak':'clean'});
  const bar=p=>{const bx=sp.x+R0*3.4,bh=Math.min(120,(H-gb)*.62),by=sp.y+R0-bh,bw=14;ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.roundRect(bx-5,by-5,bw+10,bh+10,8);ctx.fill();
   const g=ctx.createLinearGradient(0,by+bh,0,by);g.addColorStop(0,'#2E7BD6');g.addColorStop(.5,'#38D8FF');g.addColorStop(1,'#FF4040');ctx.fillStyle=g;ctx.fillRect(bx,by+bh*(1-p),bw,bh*p);
   
   ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(bx-10,by+bh*(1-p)-6);ctx.lineTo(bx-2,by+bh*(1-p));ctx.lineTo(bx-10,by+bh*(1-p)+6);ctx.fill();ctx.fillRect(bx,by+bh*(1-p)-1.5,bw,3)};
  const idle=()=>({c:{x:W/2+bias+Math.sin(T*1.7)*gw*.03,y:gb-kh/2-Math.abs(Math.sin(T*3.4))*kh*.03},phi:0,e:0});
  const pose=(P,tau)=>{const p=Math.max(0,Math.min(1,(tau-L.del)/L.dive)),e=1-Math.pow(1-p,2.2);return{c:{x:P.c0.x+(P.cd.x-P.c0.x)*e,y:P.c0.y+(P.cd.y-P.c0.y)*e},phi:P.phi*e,e}};
  const seg=q=>{const dx=Math.sin(q.phi),dy=-Math.cos(q.phi);return[{x:q.c.x-dx*kh*.5,y:q.c.y-dy*kh*.5},{x:q.c.x+dx*kh*(.5+.2*q.e),y:q.c.y+dy*kh*(.5+.2*q.e)}]};
  const dseg=(p,[a,b])=>{const vx=b.x-a.x,vy=b.y-a.y,t=Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.y-a.y)*vy)/(vx*vx+vy*vy)));return Math.hypot(p.x-a.x-vx*t,p.y-a.y-vy*t)};
  // The keeper's plan: read the kick (dive near it), stay up the middle, or guess the other side.
  const plan=(tp,c0,r)=>{let g;const u=r();
   if(u<L.read)g={x:tp.x+(r()-.5)*gw*.08,y:tp.y+(r()-.5)*gh*.2};
   else if(u<L.read+.12)g={x:c0.x+(r()-.5)*gw*.1,y:gb-kh*(.6+r()*.4)};
   else{const s=tp.x<W/2?1:-1;g={x:W/2+s*gw*(.15+r()*.3),y:gb-r()*gh*.9}}
   return toPlan(g,c0)};
  // Cucchiaio (secret: triple-tap when setting the power): a slow chip; the keeper has to commit early, so he usually dives out of the way.
  const chipPlan=(c0,r)=>{if(r()<{easy:.12,medium:.18,hard:.25}[api.lv])return toPlan({x:c0.x,y:gb-kh*.75},c0);const s=r()<.5?-1:1;return toPlan({x:W/2+s*gw*(.18+r()*.25),y:gb-r()*gh*.8},c0)};
  const toPlan=(g,c0)=>{const vx=g.x-c0.x,vy=g.y-c0.y,d=Math.hypot(vx,vy)||1,ux=vx/d,uy=vy/d,m=Math.min(Math.max(0,d-kh*.55),L.reach*gw);
   const phi=Math.max(-1.45,Math.min(1.45,Math.atan2(ux,-uy)));return{c0,cd:{x:c0.x+ux*m,y:Math.max(c0.y-kh*.12,Math.min(c0.y+uy*m,gb-rr*1.1))},phi:Math.abs(ux)<.25?phi*.4:phi}};
  const judge=(tp,P)=>{const X=tp.x-gx,Y=tp.y-gy,hw=pw/2+R1*.5;
   if(((Math.abs(X)<=hw||Math.abs(X-gw)<=hw)&&Y>=-hw&&Y<=gh)||(Math.abs(Y)<=hw&&X>=-hw&&X<=gw+hw))return'wood';
   if(X<0||X>gw)return'wide';if(Y<0)return'over';
   return dseg(tp,seg(pose(P,FLY)))<=rr+R1?'save':'goal'};
  const shoot=(p,chip)=>{const K=chip?{tp:{x:gx+ax*gw,y:gy+gh*.42},fly:1.15,q:'chip'}:kick(ax,p);FLY=K.fly;const P=chip?chipPlan(idle().c,api.r):plan(K.tp,idle().c,api.r);ks={tp:K.tp,P,out:judge(K.tp,P),t:0,p,q:K.q,chip};st='fly';c.msg(chip?'Cucchiaio! 🥄':'')};
  const MSG={goal:'GOAL! ⚽',save:'Saved! 🧤',wood:'Woodwork! Off the post',wide:'Wide!',over:'Over the bar!'};
  const settle=()=>{ks.done=1;const g=ks.out==='goal',X=(ks.tp.x-gx)/gw,Y=(ks.tp.y-gy)/gh;let m=MSG[ks.out];
   if(g&&Y<.3&&(X<.15||X>.85))m='TOP BINS! ⚽';if(ks.out==='wood'&&Math.abs(ks.tp.y-gy)<=pw)m='Woodwork! Off the bar';if(ks.out==='save'&&ks.q==='weak')m='Saved! Not enough on it 🧤';
   if(ks.chip)m=g?'CUCCHIAIO! What a chip! 🥄⚽':ks.out==='save'?'Saved! The keeper stayed up for the chip 🧤':m;if(g)goals++;res.push(g);log.push([`Penalty ${k+1}: ${m}`,g]);c.msg(m);top();
   api.after(()=>{k++;if(k>=N)return api.finish({...fracR(api.lv,goals/N,10),txt:`${goals}/${N} penalties scored`,html:rev(log)});ks=null;st='x';t0=T;bias=(api.r()-.5)*gw*.07;c.msg(`Penalty ${k+1}/${N}: tap to pick your line`);top()},1500)};
  let tn=0,tp0=0;
  const tap=()=>{if(st==='x'){ax=sweep(T-t0);st='p';t0=T;c.msg('Tap to set the power')}else if(st==='p'){tp0=meter(T-t0);tn=1;st='p2';api.after(()=>{if(st==='p2')shoot(tp0,false)},320)}else if(st==='p2'){if(++tn>=3)shoot(tp0,true)}};
  c.cv.onpointerdown=e=>{e.preventDefault();tap()};api.key(e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tap()}});
  const ballPos=()=>{const{tp,t,out,P}=ks;
   if(t<=FLY){const s=t/FLY;return{x:sp.x+(tp.x-sp.x)*s,y:sp.y+(tp.y-sp.y)*s-Math.sin(Math.PI*s)*H*(ks.chip?.2:.03),r:R0+(R1-R0)*Math.pow(s,.7)}}
   const u=Math.min(1,(t-FLY)/.7);
   if(out==='goal'){const v={x:W/2+(tp.x-W/2)*.9,y:bt+(tp.y-gy)*((bb-bt)/gh)},e=Math.min(1,u*3),f=Math.max(0,Math.min(1,(u-.33)/.5)),y=tp.y+(v.y-tp.y)*e;return{x:tp.x+(v.x-tp.x)*e,y:y+(bb-R1-y)*f*f,r:R1*.85}}
   if(out==='wide'||out==='over')return{x:tp.x+(tp.x-sp.x)*u*.3,y:tp.y+(tp.y-sp.y)*u*.3,r:R1*(1-u*.4)};
   let vx,vy;if(out==='save'){const q=pose(P,FLY).c,dx=tp.x-q.x,dy=tp.y-q.y,d=Math.hypot(dx,dy)||1;vx=dx/d*.7;vy=.9}else if(Math.abs(tp.y-gy)<=pw){vx=Math.sign(tp.x-W/2)*.25;vy=1}else{vx=Math.sign(W/2-tp.x)*.45;vy=1}
   return{x:tp.x+vx*u*gw*.35,y:tp.y+vy*u*gw*.35,r:R1+(R0*.85-R1)*u}};
  c.loop(dt=>{T+=dt;if(ks){ks.t+=dt;if(ks.t>=FLY&&!ks.done)settle()}
   scene();net();const q=ks?pose(ks.P,ks.t):idle(),b=ks?ballPos():{x:sp.x,y:sp.y,r:R0},behind=ks&&ks.t>FLY&&ks.out==='goal';
   if(behind){ballAt(ctx,b.x,b.y,b.r);if(ks.t<FLY+.6){ctx.strokeStyle=`rgba(255,255,255,${.5-(ks.t-FLY)*.8})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.x,b.y,b.r*(2+(ks.t-FLY)*6),0,7);ctx.stroke()}}
   posts();keeper(q);
   if(!behind&&!(ks&&ks.t>FLY+.7&&(ks.out==='wide'||ks.out==='over'))){ctx.fillStyle='rgba(0,0,0,.3)';if(!ks||ks.t<FLY){const s=ks?ks.t/FLY:0;ctx.beginPath();ctx.ellipse(b.x,sp.y+(gb-sp.y)*s+b.r*.8,b.r*.9,b.r*.3,0,0,7);ctx.fill()}ballAt(ctx,b.x,b.y,b.r)}
   if(ks&&ks.t<.35){const u=ks.t/.35;ctx.strokeStyle=`rgba(255,210,60,${1-u})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(sp.x,sp.y,R0*(1.3+u*2.5),0,7);for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.moveTo(sp.x+Math.cos(a)*R0*(1.6+u*2),sp.y+Math.sin(a)*R0*(1.6+u*2));ctx.lineTo(sp.x+Math.cos(a)*R0*(2.4+u*3),sp.y+Math.sin(a)*R0*(2.4+u*3))}ctx.stroke()}
   if(st==='p')bar(meter(T-t0));else if(st==='p2')bar(tp0);else if(ks&&ks.t<1.2&&!ks.chip)bar(ks.p);
   if(st==='x'||st==='p'||st==='p2'){const a=st==='x'?sweep(T-t0):ax,x=gx+a*gw;ctx.strokeStyle=st==='x'?'rgba(56,216,255,.9)':'#38D8FF';ctx.lineWidth=st==='x'?3:4;ctx.setLineDash(st==='x'?[8,6]:[]);ctx.beginPath();ctx.moveTo(x,gy-gh*.18);ctx.lineTo(x,gb);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#38D8FF';ctx.beginPath();ctx.moveTo(x-8,gy-gh*.18-10);ctx.lineTo(x+8,gy-gh*.18-10);ctx.lineTo(x,gy-gh*.18);ctx.fill()}
   for(let i=0;i<N;i++){const x=W/2+(i-(N-1)/2)*22,y=H-16;ctx.beginPath();ctx.arc(x,y,7,0,7);if(i<res.length){ctx.fillStyle=res[i]?'#3DBE6B':'#E0353B';ctx.fill()}else{ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.stroke()}}});
  if(PRACTICE_ON)window.__pen={sim:(nx,ny,n=2000,ms=45)=>{const o={goal:0,save:0,wood:0,wide:0,over:0},T0=T,b0=bias,F0=FLY;for(let i=0;i<n;i++){T=Math.random()*1000;bias=(Math.random()-.5)*gw*.07;const gs=()=>Math.sqrt(-2*Math.log(Math.random()||1e-9))*Math.cos(2*Math.PI*Math.random())*ms/1000,tx=Math.acos(1-2*(nx+.08)/1.16)/(2*Math.PI*L.sx),tp0=Math.acos(1-2*(1-ny)*BAR)/(2*Math.PI*L.ps),K=kick(sweep(tx+gs()),meter(tp0+gs()));FLY=K.fly;o[judge(K.tp,plan(K.tp,idle().c,Math.random))]++}T=T0;bias=b0;FLY=F0;for(const x in o)o[x]=Math.round(o[x]/n*100);return o},chip:(a,n=3000)=>{const o={goal:0,save:0,wood:0,wide:0,over:0},F0=FLY;FLY=1.15;for(let i=0;i<n;i++){const tp={x:gx+a*gw,y:gy+gh*.42};o[judge(tp,chipPlan(idle().c,Math.random))]++}FLY=F0;for(const x in o)o[x]=Math.round(o[x]/n*100);return o}};
  t0=T;c.msg(`Penalty 1/${N}: tap to pick your line`);top()}}
,
keepy:{ic:'⚽',name:'Foosball Strike',d:'Three table-football players slide along their rods. Pull back on the ball like a slingshot, aim and let go to knock them down. You have 3 shots for 3 players.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Big players sliding slowly, long aim guide.',medium:'Quicker, smaller players who sometimes change direction, short aim guide.',hard:'Small, fast players who turn without warning and change speed, no aim guide.'},
 run(api){const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Drag back from the ball and let go · 3 shots · knock down all 3 players for full marks</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const L={easy:{sp:[.16,.2,.24],sz:1.3,guide:9,turn:0,jit:0},medium:{sp:[.26,.32,.38],sz:1.1,guide:4,turn:[1.2,2.6],jit:.15},hard:{sp:[.36,.44,.52],sz:.92,guide:0,turn:[.45,1.3],jit:.35}}[api.lv];
  const N=3,G=2.2*H,VM=2.05*H,PULL=Math.min(H*.17,92),home={x:W/2,y:H*.79},BR=Math.max(8,H*.02),base=Math.min(W,H*1.25)/10,GY=H*.64;
  const ROWS=[{y:H*.2,s:.66,kit:'#E0353B'},{y:H*.36,s:.82,kit:'#2E6BE0'},{y:H*.53,s:1,kit:'#E0353B'}];
  const crowd=[];for(let i=0;i<280;i++)crowd.push([api.r()*W,4+api.r()*(GY-30),['#3A4A66','#5B6B8A','#7A2E3B','#2E5B7A','#8A8F99','#4C3A66'][ri(6,api.r)]]);
  const rnd=(a,b)=>a+api.r()*(b-a);
  const men=ROWS.map((r,i)=>{const sz=base*r.s*L.sz;return{row:i,sz,x:rnd(sz,W-sz),y:r.y,v:(i%2?-1:1)*L.sp[i]*W,m:1,hit:0,fall:0,nt:L.turn?rnd(...L.turn):1e9,kit:r.kit,num:[9,7,10][i]}});
  let balls=[],pops=[],drag=null,T=0,hits=0,shots=0,over=false,lastTop='';
  const top=()=>{const s=`Shot <b>${Math.min(N,shots+(balls.length?0:1))}</b>/${N} · <b>${hits}</b> down`;if(s!==lastTop){lastTop=s;api.top(s)}};
  const ready=()=>!over&&!balls.length&&shots<N;
  const pull=()=>{if(!drag)return{x:0,y:0};let dx=drag.x-drag.sx,dy=drag.y-drag.sy;const l=Math.hypot(dx,dy);if(l>PULL){dx*=PULL/l;dy*=PULL/l}return{x:dx,y:dy}};
  c.cv.onpointerdown=e=>{if(!ready())return;e.preventDefault();const p=c.pt(e);drag={sx:p.x,sy:p.y,x:p.x,y:p.y};try{c.cv.setPointerCapture(e.pointerId)}catch(_){}};
  c.cv.onpointermove=e=>{if(!drag)return;const p=c.pt(e);drag.x=p.x;drag.y=p.y};
  c.cv.onpointerup=c.cv.onpointercancel=()=>{if(!drag||!ready()){drag=null;return}const q=pull();drag=null;if(Math.hypot(q.x,q.y)<12)return;
   shots++;balls.push({x:home.x+q.x,y:home.y+q.y,vx:-q.x/PULL*VM,vy:-q.y/PULL*VM});c.msg('')};
  // hit box: head, and the body from shoulders to boots
  const hitMan=(b,o)=>{const s=o.sz;return Math.hypot(b.x-o.x,b.y-(o.y-s*.62))<s*.2+BR||(Math.abs(b.x-o.x)<s*.27+BR&&b.y>o.y-s*.45-BR&&b.y<o.y+s*.85+BR)};
  const man=o=>{const s=o.sz;ctx.save();ctx.translate(o.x,o.y);if(o.fall)ctx.scale(1,Math.max(.05,1-o.fall*.95));
   const st='rgba(0,0,0,.35)';ctx.lineWidth=Math.max(1,s*.03);ctx.strokeStyle=st;
   ctx.fillStyle='#F1F1F1';ctx.beginPath();ctx.roundRect(-s*.2,s*.6,s*.4,s*.16,s*.05);ctx.fill();ctx.stroke();
   ctx.fillStyle='#14171F';ctx.beginPath();ctx.roundRect(-s*.18,s*.28,s*.36,s*.36,s*.04);ctx.fill();ctx.stroke();
   ctx.fillStyle='#F7F7F7';ctx.beginPath();ctx.roundRect(-s*.22,s*.12,s*.44,s*.2,s*.05);ctx.fill();ctx.stroke();
   ctx.fillStyle=o.kit;ctx.beginPath();ctx.roundRect(-s*.26,-s*.44,s*.52,s*.6,s*.12);ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(s*.26)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(o.num),0,-s*.12);
   ctx.fillStyle='#E9B48A';ctx.beginPath();ctx.arc(0,-s*.62,s*.19,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle='#3A2516';ctx.beginPath();ctx.arc(0,-s*.66,s*.19,Math.PI*1.05,Math.PI*1.95);ctx.fill();
   ctx.restore()};
  const rod=(r,i)=>{const s=base*r.s*L.sz,th=Math.max(5,s*.11),y=r.y-th/2;const g=ctx.createLinearGradient(0,y,0,y+th);g.addColorStop(0,'#F2F4F8');g.addColorStop(.5,'#9AA3B2');g.addColorStop(1,'#596274');ctx.fillStyle=g;ctx.fillRect(0,y,W,th);
   ctx.fillStyle='#14171F';ctx.beginPath();ctx.roundRect(-6,y-4,24,th+8,6);ctx.fill();ctx.beginPath();ctx.roundRect(W-18,y-4,24,th+8,6);ctx.fill()};
  const done=()=>{over=true;drag=null;c.msg(hits===N?'All three down! 🎯':`${hits} of ${N} down`);api.after(()=>api.finish({...fracR(api.lv,hits/N,10),txt:`${hits}/${N} players knocked down with ${shots} shot${shots===1?'':'s'}`}),1100)};
  c.loop(dt=>{T+=dt;
   // players slide on their rods, bouncing off the ends; on Medium/Hard they also turn (and change speed) without warning
   for(const o of men){if(o.hit){o.fall=Math.min(1,o.fall+dt*5);continue}
    if(T>=o.nt){o.v=-o.v;o.m=1+(api.r()*2-1)*L.jit;o.nt=T+rnd(...L.turn)}
    o.x+=o.v*o.m*dt;const lo=o.sz*.6,hi=W-o.sz*.6;if(o.x<lo){o.x=lo;o.v=Math.abs(o.v)}else if(o.x>hi){o.x=hi;o.v=-Math.abs(o.v)}}
   for(const b of balls){b.vy+=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const o of men)if(!o.hit&&hitMan(b,o)){o.hit=1;b.dead=1;hits++;pops.push({x:o.x,y:o.y-o.sz,t:0,txt:'Down!'});break}
    if(b.y>H+30||b.x<-40||b.x>W+40){b.dead=1;if(!b.hitAny)pops.push({x:Math.max(40,Math.min(W-40,b.x)),y:H*.6,t:0,txt:'Miss',miss:1})}}
   const was=balls.length;balls=balls.filter(b=>!b.dead);
   if(!over&&was&&!balls.length){if(hits===N||shots>=N)done();else c.msg(`Shot ${shots+1} of ${N}`)}
   // background: stands, ad boards, grass
   const sky=ctx.createLinearGradient(0,0,0,GY);sky.addColorStop(0,'#0A0F1A');sky.addColorStop(1,'#17253D');ctx.fillStyle=sky;ctx.fillRect(0,0,W,GY);
   for(const[x,y,col]of crowd){ctx.fillStyle=col;ctx.fillRect(x,y,3,3)}
   ctx.fillStyle='#0F2C63';ctx.fillRect(0,GY-22,W,22);ctx.fillStyle='rgba(56,216,255,.5)';for(let x=10;x<W;x+=96)ctx.fillRect(x,GY-15,60,8);
   for(let i=0;i<8;i++){const a=GY+(H-GY)*Math.pow(i/8,1.4),b2=GY+(H-GY)*Math.pow((i+1)/8,1.4);ctx.fillStyle=i%2?'#23803F':'#1D7036';ctx.fillRect(0,a,W,b2-a+1)}
   // rods and players, back to front
   ROWS.forEach((r,i)=>{const o=men[i];if(!o.hit||o.fall<1)man(o);rod(r,i);if(o.hit&&o.fall>=1){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(o.x,r.y,o.sz*.3,o.sz*.08,0,0,7);ctx.fill()}});
   // slingshot
   const q=pull(),bp={x:home.x+q.x,y:home.y+q.y},pl={x:home.x-26,y:home.y-14},pr={x:home.x+26,y:home.y-14};
   ctx.strokeStyle='#6B4A2B';ctx.lineCap='round';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(home.x,H+4);ctx.lineTo(home.x,home.y+22);ctx.lineTo(pl.x,pl.y);ctx.moveTo(home.x,home.y+22);ctx.lineTo(pr.x,pr.y);ctx.stroke();
   ctx.strokeStyle='#7A2E3B';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(pl.x,pl.y);if(drag)ctx.lineTo(bp.x,bp.y);else ctx.lineTo(home.x,home.y+BR*.6);ctx.lineTo(pr.x,pr.y);ctx.stroke();
   if(drag&&L.guide&&Math.hypot(q.x,q.y)>=12){let x=bp.x,y=bp.y,vx=-q.x/PULL*VM,vy=-q.y/PULL*VM;ctx.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<L.guide;i++){for(let k=0;k<4;k++){vy+=G*.012;x+=vx*.012;y+=vy*.012}ctx.beginPath();ctx.arc(x,y,3.2-i*.15,0,7);ctx.fill()}}
   for(const b of balls)ballAt(ctx,b.x,b.y,BR);if(ready())ballAt(ctx,bp.x,bp.y,BR);
   // shots left
   for(let i=0;i<N;i++){const x=W-22-i*20,y=H-18;ctx.globalAlpha=i<N-shots?1:.25;ballAt(ctx,x,y,6);ctx.globalAlpha=1}
   for(const p of pops){p.t+=dt;ctx.globalAlpha=Math.max(0,1-p.t/.9);ctx.fillStyle=p.miss?'#FF8080':'#FFC93C';ctx.font='900 20px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.txt,p.x,p.y-p.t*40);ctx.globalAlpha=1}pops=pops.filter(p=>p.t<.9);
   top()});
  if(PRACTICE_ON)window.__foos={men,home,PULL,VM,G,BR,hitMan};
  c.msg('Pull back on the ball and let go');top()}},
freekick:{ic:'🎯',name:'Free Kick',d:'Bend it over the wall. Aim, put spin on the ball (curl it, dip it or lift it), then hold Shoot and let go to set the power. More power means higher and faster: about half power from 18 m, nearly full from 24 m. Too little hits the wall, too much flies over. Spin is strongest at the edges of the ball; hit it dead centre for a knuckleball that wobbles. 3 free kicks.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'18 m out, 3-man wall that stays down, slow keeper. Your flight path is shown.',medium:'21 m out, 4-man wall that jumps, sharper keeper. The start of the flight path is shown.',hard:'24 m out, 5-man wall that jumps high, quick keeper. No flight path.'},
 run(api){const c=cvSetup(api,`<div class="fkc"><div class="fkpad"><span class="fkt">Dip</span><span class="fkb">Lift</span><span class="fkl">◀</span><span class="fkr">▶</span><div class="fkball" id="fkball"><i id="fkdot"></i></div></div><div class="fkr2"><div class="fkspin" id="fkspin">No spin</div><button class="go" id="fkgo">Hold to shoot</button></div></div><p class="sub" style="text-align:center;margin-top:10px">Drag on the pitch (or ← →) to aim · drag the red dot on the ball: sideways curls it, up makes it dip, down lifts it · hold Shoot and let go for power (Space: press to start, press again to shoot)</p>`),ctx=c.ctx,W=c.W,H=c.H;
  const LV={easy:{D:18,n:3,hw:1.8,del:.45,vk:3.2,path:1,pk:1.1},medium:{D:21,n:4,hw:1.95,del:.26,vk:4.2,path:.4,pk:.86},hard:{D:24,n:5,hw:2.08,del:.2,vk:4.8,path:0,pk:.72}}[api.lv];
  const D=LV.D,WZ=9.15,BR=.11,G=9.81,KD=.011,KC=.3,KS=.1,PW=1/240,N=3,CH=2,BACK=12;
  let k=0,goals=0,st='aim',bx=0,ax=0,cu=0,dp=0,hold=null,T=0,shot=null,wl=0,wr=0,men=[],kx0=0,side=1,cam,fwd,rgt,F=1,HY=0,V=null,sg=1;const log=[],res=[];
  const top=()=>api.top(`Free kick <b>${Math.min(k+1,N)}</b>/${N} · ${goals} scored`);
  const proj=(x,y,z)=>{const dx=x-cam.x,dz=z-cam.z,zc=Math.max(.5,dx*fwd.x+dz*fwd.z),xc=dx*rgt.x+dz*rgt.z;return{x:W/2+F*xc/zc,y:HY-F*(y-CH)/zc,s:F/zc}};
  // Ball flight: gravity, air drag, curl (sideways Magnus) and dip/lift (vertical Magnus). Power sets launch angle and speed.
  // pk scales the meter to the distance: about half power from 18 m, nearly full from 24 m
  const launch=p=>{const e=p*LV.pk;return{th:(5+23*e)*Math.PI/180,v:18+12*e}};
  // spin barely matters near the centre of the ball and is strongest at the edge; dead centre is a knuckleball
  const eff=(v,m)=>Math.sign(v)*Math.pow(Math.abs(v),1.7)*m,isKnuckle=()=>Math.abs(cu)<.12&&Math.abs(dp)<.12;
  const react=(tw,un)=>un?tw+LV.del:.1+LV.del*.5;
  const saveCheck=(x,y,t,tw,un)=>{const tr=react(tw,un),trav=Math.min(2.3,LV.vk*Math.max(0,t-tr));return Math.hypot(x-kx0,y-1)-trav<=.9};
  const sim=(ax,cu,dp,p,keep,kn)=>{const L=launch(p),ce=eff(cu,1.4),de=eff(dp,1.7),hx=ax-bx,hl=Math.hypot(hx,D);let x=bx,y=BR,z=0,vx=L.v*Math.cos(L.th)*hx/hl,vz=L.v*Math.cos(L.th)*D/hl,vy=L.v*Math.sin(L.th),t=0,tw=-1,un=false,out=null,cx=0,cy=0;const pts=keep?[{x,y,z,t}]:null;
   for(let i=0;i<3000;i++){const s=Math.hypot(vx,vy,vz),vh=Math.hypot(vx,vz)||1,pz=z;
    const kx=kn?kn.a*Math.sin(kn.w1*t+kn.p1):0,ky=kn?kn.a*.8*Math.sin(kn.w2*t+kn.p2):0;
    vx+=(-KD*s*vx+ce*KC*s*vz/vh+kx)*PW;vy+=(-G-KD*s*vy-de*KS*s+ky)*PW;vz+=(-KD*s*vz-ce*KC*s*vx/vh)*PW;x+=vx*PW;y+=vy*PW;z+=vz*PW;t+=PW;
    if(y<BR){y=BR;vy=Math.abs(vy)*.45;vx*=.85;vz*=.85}
    if(keep&&i%3===0)pts.push({x,y,z,t});
    if(pz<WZ&&z>=WZ){tw=t;un=x>wl-.3&&x<wr+.3&&y>LV.hw-.2;if(x>wl-BR&&x<wr+BR&&y<LV.hw+BR){out='wall';cx=x;cy=y;break}}
    if(pz<D&&z>=D){cx=x;cy=y;const X=Math.abs(x);
     if((Math.abs(X-3.66)<BR+.06&&y<2.44+BR)||(Math.abs(y-2.44)<BR+.06&&X<3.66+BR))out='wood';else if(X>3.66)out='wide';else if(y>2.44)out='over';else out=saveCheck(x,y,t,tw,un)?'save':'goal';break}
    if(vz<.5){out='short';cx=x;cy=y;break}}
   if(keep)pts.push({x,y,z,t});return{pts,out:out||'short',t,cx,cy,tw,un,v:{x:vx,y:vy,z:vz}}};
  const solvable=()=>{for(let a=-3.4;a<=3.4;a+=.4)for(const q of[-1,-.5,0,.5,1])for(const d of[-.4,0,.4,.8])for(let p=.3;p<=1;p+=.04)if(sim(a,q,d,p).out==='goal')return true;return false};
  const setup=()=>{for(let tries=0;tries<25;tries++){bx=(api.r()-.5)*8;side=Math.abs(bx)<.6?(api.r()<.5?-1:1):Math.sign(bx);
    const xe=bx+(side*3.91-bx)*WZ/D;men=[];for(let i=0;i<LV.n;i++)men.push(xe-side*(.25+i*.5));wl=Math.min(...men)-.25;wr=Math.max(...men)+.25;
    const inner=side>0?wl:wr,xin=bx+(inner-bx)*D/WZ;kx0=Math.max(-1.8,Math.min(1.8,(xin-side*3.66)*.25+side*.2));if(solvable())break}
   const u={x:bx,z:-D},ul=Math.hypot(u.x,u.z);cam={x:bx+u.x/ul*BACK,y:CH,z:u.z/ul*BACK};const fl=Math.hypot(-cam.x,D-cam.z);fwd={x:-cam.x/fl,z:(D-cam.z)/fl};rgt={x:fwd.z,z:-fwd.x};
   F=Math.min(.62*W,.9*H)*fl/7.32;HY=0;const zb=proj(bx,BR,0);HY=.85*H-(zb.y-HY);sg=F/fl;
   const L=proj(-3.66,2.44,D),R=proj(3.66,2.44,D);V=goalView(c,api.r,{gx:L.x,gy:(L.y+R.y)/2,gw:R.x-L.x,sp:proj(bx,0,0),noSpot:1,noLines:1});
   ax=side>0?Math.min(...men.map(m=>bx+(m-bx)*D/WZ))-1:Math.max(...men.map(m=>bx+(m-bx)*D/WZ))+1;ax=Math.max(-3,Math.min(3,ax));
   st='aim';shot=null;hold=null;ui();c.msg(`Free kick ${k+1}/${N}: aim, set the spin, then hold Shoot`);top()};
  const ui=()=>{const b=$('#fkgo');if(b){b.disabled=st!=='aim'&&st!=='hold';b.textContent=st==='hold'?'Let go to shoot':'Hold to shoot'}};
  const power=()=>hold?Math.min(1,(T-hold)/1.1):0;
  const fire=()=>{if(st!=='hold')return;const p=power(),kn=isKnuckle()?{a:5+api.r()*2.5,w1:8+api.r()*6,w2:9+api.r()*6,p1:api.r()*6.28,p2:api.r()*6.28}:null;const s=sim(ax,cu,dp,p,true,kn);shot={...s,p,t0:T,done:false};st='fly';hold=null;ui();c.msg(kn?'Knuckleball!':'')};
  const startHold=()=>{if(st!=='aim')return;st='hold';hold=T;ui()};
  const MSG={goal:'GOAL! ⚽',save:'Saved by the keeper 🧤',wall:'Hits the wall!',wood:'Off the woodwork!',wide:'Wide!',over:'Over the bar!',short:'Not enough on it!'};
  const settle=()=>{shot.done=true;const g=shot.out==='goal';let m=MSG[shot.out];if(g&&shot.cy>1.7&&Math.abs(shot.cx)>2.6)m='TOP BINS! What a free kick! ⚽';else if(g&&Math.abs(shot.cx)>2.9)m='Into the corner! ⚽';
   if(g)goals++;res.push(g);log.push([`Free kick ${k+1}: ${m}`,g]);c.msg(m);top();
   api.after(()=>{k++;if(k>=N)return api.finish({...fracR(api.lv,goals/N,10),txt:`${goals}/${N} free kicks scored`,html:rev(log)});setup()},1800)};
  // controls
  const gb=$('#fkgo'),pad=$('#fkball'),dot=$('#fkdot');
  gb.onpointerdown=e=>{e.preventDefault();try{gb.setPointerCapture(e.pointerId)}catch(_){}startHold()};gb.onpointerup=gb.onpointercancel=()=>fire();
  const spinAt=e=>{const r=pad.getBoundingClientRect(),rad=r.width/2;let dx=(e.clientX-r.left-rad)/rad,dy=(e.clientY-r.top-rad)/rad;const l=Math.hypot(dx,dy);if(l>.8){dx*=.8/l;dy*=.8/l}
   cu=Math.round(dx/.8*20)/20;dp=Math.round(-dy/.8*20)/20;dot.style.left=(50+dx*50)+'%';dot.style.top=(50+dy*50)+'%';
   const parts=[];if(cu)parts.push(`Curl ${Math.round(Math.abs(cu)*100)}% ${cu<0?'left':'right'}`);if(dp)parts.push(`${dp>0?'Dip':'Lift'} ${Math.round(Math.abs(dp)*100)}%`);$('#fkspin').textContent=isKnuckle()?'Knuckleball: no spin, it wobbles':parts.join(' · ')};
  let padOn=false;pad.onpointerdown=e=>{if(st==='fly')return;e.preventDefault();padOn=true;try{pad.setPointerCapture(e.pointerId)}catch(_){}spinAt(e)};pad.onpointermove=e=>{if(padOn)spinAt(e)};pad.onpointerup=pad.onpointercancel=()=>{padOn=false};
  let aimOn=false;const aimAt=e=>{const p=c.pt(e);ax=Math.max(-6,Math.min(6,(p.x-W/2)/sg))};
  c.cv.onpointerdown=e=>{if(st!=='aim')return;e.preventDefault();aimOn=true;try{c.cv.setPointerCapture(e.pointerId)}catch(_){}aimAt(e)};c.cv.onpointermove=e=>{if(aimOn)aimAt(e)};c.cv.onpointerup=c.cv.onpointercancel=()=>{aimOn=false};
  api.key(e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(st==='aim'){e.preventDefault();ax=Math.max(-6,Math.min(6,ax+(e.key==='ArrowLeft'?-.15:.15)))}}
   else if(e.key===' '){e.preventDefault();if(e.repeat)return;if(st==='aim')startHold();else if(st==='hold')fire()}});
  // drawing
  const ballXY=()=>{if(!shot)return{x:bx,y:BR,z:0};const tau=T-shot.t0,P=shot.pts;if(tau<=shot.t){let i=0;while(i<P.length-1&&P[i+1].t<tau)i++;const a=P[i],b=P[Math.min(i+1,P.length-1)],f=b.t>a.t?(tau-a.t)/(b.t-a.t):0;return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f}}
   const e=Math.min(1.2,tau-shot.t),L=P[P.length-1],v=shot.v,o=shot.out;let vx=v.x,vy=v.y,vz=v.z;
   if(o==='goal'){const s=Math.min(e,.25);return{x:L.x+vx*.3*s,y:Math.max(BR,L.y-1.5*e*e),z:Math.min(D+1.4,L.z+vz*s)}}
   if(o==='over'||o==='wide'){return{x:L.x+vx*e,y:Math.max(BR,L.y+vy*e-4.9*e*e),z:L.z+vz*e}}
   if(o==='short')return L;
   const bvx=o==='save'?Math.sign(L.x-kx0||1)*3:vx*.3,bvz=-Math.abs(vz)*.25;let y=L.y+2*e-4.9*e*e;if(y<BR)y=BR;return{x:L.x+bvx*e,y,z:L.z+bvz*e}};
  const keeperPose=()=>{let kx=kx0,ky=1,e=0,phi=0;if(shot&&shot.out!=='wall'){const tau=Math.min(T-shot.t0,shot.t+.4),tr=react(shot.tw,shot.un),trav=Math.min(2.3,LV.vk*Math.max(0,tau-tr)),dx=shot.cx-kx0,dy=Math.max(.3,Math.min(2.4,shot.cy))-1,d=Math.hypot(dx,dy)||1,m=Math.min(trav,Math.max(0,d-.5));
    kx=kx0+dx/d*m;ky=1+dy/d*m;e=Math.min(1,m/1.4);phi=Math.max(-1.45,Math.min(1.45,Math.atan2(dx,-dy)))*e}
   else kx=kx0+Math.sin(T*1.6)*.15;const p=proj(kx,ky,D);return{c:{x:p.x,y:p.y},phi,e}};
  const drawBall=b=>{const p=proj(b.x,b.y,b.z),g=proj(b.x,0,b.z),r=Math.max(2.5,BR*p.s);ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(g.x,g.y,r*.95,r*.32,0,0,7);ctx.fill();ballAt(ctx,p.x,p.y,r)};
  const drawWall=tau=>{const tw=shot&&shot.tw>0?shot.tw:.42,j=st==='fly'?Math.max(0,1-Math.abs(tau-tw)/.3)*(LV.hw-1.8):0;
   for(const m of[...men].sort((a,b)=>Math.abs(b-bx)-Math.abs(a-bx))){const f=proj(m,j,WZ),h=proj(m,j+1.8,WZ);wallMan(ctx,f.x,h.y,f.y,.52*f.s)}};
  const bar=p=>{const s=proj(bx,BR,0),bh=Math.min(110,H*.24),bw=14,x=s.x+60,y=s.y-bh+10;ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.roundRect(x-5,y-5,bw+10,bh+10,8);ctx.fill();
   const g=ctx.createLinearGradient(0,y+bh,0,y);g.addColorStop(0,'#2E7BD6');g.addColorStop(.5,'#38D8FF');g.addColorStop(1,'#FF4040');ctx.fillStyle=g;ctx.fillRect(x,y+bh*(1-p),bw,bh*p);ctx.fillStyle='#fff';ctx.fillRect(x,y+bh*(1-p)-1.5,bw,3)};
  c.loop(dt=>{T+=dt;if(!V)return;if(shot&&!shot.done&&T-shot.t0>=shot.t)settle();
   const tau=shot?T-shot.t0:0,b=ballXY();V.scene();V.net();
   if(b.z>D)drawBall(b);V.posts();V.keeper(keeperPose());
   if(b.z>WZ&&b.z<=D)drawBall(b);drawWall(tau);if(b.z<=WZ)drawBall(b);
   if(st==='aim'||st==='hold'){const a=proj(ax,0,D),a2=proj(ax,2.44,D);ctx.strokeStyle='rgba(56,216,255,.9)';ctx.lineWidth=2;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(a2.x,a2.y-14);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#38D8FF';ctx.beginPath();ctx.moveTo(a2.x-7,a2.y-24);ctx.lineTo(a2.x+7,a2.y-24);ctx.lineTo(a2.x,a2.y-14);ctx.fill();
    const s0=proj(bx,0,0),s1=proj(bx+(ax-bx)*3.5/D,0,3.5);ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s0.x,s0.y);ctx.lineTo(s1.x,s1.y);ctx.stroke();
    if(LV.path){const P=sim(ax,cu,dp,st==='hold'?power():.6,true).pts,n=Math.max(2,Math.round(P.length*LV.path));ctx.strokeStyle='rgba(255,201,60,.85)';ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.beginPath();for(let i=0;i<n;i++){const q=proj(P[i].x,P[i].y,P[i].z);i?ctx.lineTo(q.x,q.y):ctx.moveTo(q.x,q.y)}ctx.stroke();ctx.setLineDash([])}}
   if(st==='hold')bar(power());else if(shot&&tau<1.2)bar(shot.p);
   if(shot&&tau<.35){const s=proj(bx,BR,0),u=tau/.35,r0=BR*s.s;ctx.strokeStyle=`rgba(255,210,60,${1-u})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,r0*(1.3+u*2.5),0,7);ctx.stroke()}
   for(let i=0;i<N;i++){const x=W/2+(i-(N-1)/2)*22,y=H-14;ctx.beginPath();ctx.arc(x,y,7,0,7);if(i<res.length){ctx.fillStyle=res[i]?'#3DBE6B':'#E0353B';ctx.fill()}else{ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.stroke()}}});
  if(PRACTICE_ON)window.__fk={get s(){return{bx,men,wl,wr,kx0,D}},sim,stats:()=>{const o={goal:0,save:0,wall:0,wood:0,wide:0,over:0,short:0};let n=0;for(let a=-3.6;a<=3.6;a+=.3)for(let q=-1;q<=1;q+=.25)for(let d=-1;d<=1;d+=.25)for(let p=0;p<=1;p+=.05){o[sim(a,q,d,p).out]++;n++}for(const x in o)o[x]=Math.round(o[x]/n*1000)/10;return o}};
  setup()}}
,
weighted:{ic:'🎱',name:'Weighted Ball',d:'Pull back to set the power, then add curve to bend the pass around defenders. Stop the ball as close to your teammate as you can. 3 balls.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Open pitch. The whole path of the pass is shown.',medium:'A defender in the way: curve it round him. The first half of the path is shown.',hard:'Two defenders in the way. No path shown.'},
 run(api){const c=cvSetup(api,`<div class="wctl" id="wctl"><div class="wcl"><span>◀ Curve left</span><b id="wcv">No curve</b><span>Curve right ▶</span></div>
   <input type="range" id="wcr" min="-100" max="100" step="1" value="0" aria-label="Curve"><div class="wcb"><button class="go alt" id="wre">Reset power</button><button class="go" id="wgo">Kick</button></div></div>
   <p class="sub" id="whelp" style="text-align:center;margin-top:10px">1. Drag back from the ball and let go to set direction and power. 2. Set the curve. 3. Kick. Hit the inner ring for full marks.</p>`),ctx=c.ctx;
  const nD={easy:0,medium:1,hard:2}[api.lv],SHOW={easy:1,medium:.5,hard:0}[api.lv],WMAX=2.4,STEP=1/120;
  let k=0,score=0,drag=null,b,t,defs=[],phase='aim',shot=null,done=false;const log=[];
  const band=Math.round(c.H*.08),crowd=[];for(let i=0;i<170;i++)crowd.push([api.r()*c.W,3+api.r()*(band-16),['#3A4A66','#5B6B8A','#7A2E3B','#2E5B7A','#8A8F99','#4C3A66'][ri(6,api.r)]]);
  const pitch=()=>{const W=c.W,H=c.H;ctx.fillStyle='#0E1626';ctx.fillRect(0,0,W,band);for(const[x,y,col]of crowd){ctx.fillStyle=col;ctx.fillRect(x,y,3,3)}ctx.fillStyle='#0F2C63';ctx.fillRect(0,band-10,W,10);ctx.fillStyle='rgba(56,216,255,.5)';for(let x=10;x<W;x+=96)ctx.fillRect(x,band-7,60,4);
   for(let i=0;i<10;i++){const y=band+(H-band)*i/10;ctx.fillStyle=i%2?'#23803F':'#1D7036';ctx.fillRect(0,y,W,(H-band)/10+1)}
   const y0=band+2,bh=H*.24,ar=H*.09;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y0);ctx.lineTo(W,y0);ctx.rect(W*.18,y0,W*.64,bh);ctx.rect(W*.36,y0,W*.28,H*.09);ctx.moveTo(W*.5+ar,y0+bh);ctx.arc(W*.5,y0+bh,ar,0,Math.PI);ctx.stroke()};
  const A=()=>c.H*1.1,VMAX=()=>Math.sqrt(2*A()*c.H*1.05);
  // one physics step: rolling friction, curve turns the ball's direction at a steady rate, the side walls bounce
  const step=(s,dt)=>{const sp=Math.hypot(s.vx,s.vy),ns=Math.max(0,sp-A()*dt);if(ns<=0){s.vx=s.vy=0;return false}
   const th=s.w*dt,cs=Math.cos(th),sn=Math.sin(th),vx=(s.vx*cs-s.vy*sn)*ns/sp,vy=(s.vx*sn+s.vy*cs)*ns/sp;s.vx=vx;s.vy=vy;s.x+=vx*dt;s.y+=vy*dt;
   if(s.x<10||s.x>c.W-10){s.vx*=-.7;s.w=-s.w;s.x=Math.max(10,Math.min(c.W-10,s.x))}if(s.y<10||s.y>c.H-10){s.vy*=-.7;s.w=-s.w;s.y=Math.max(10,Math.min(c.H-10,s.y))}return true};
  const launch=(ang,pw,cv)=>{const v=pw*VMAX();return{x:b.x,y:b.y,vx:Math.cos(ang)*v,vy:Math.sin(ang)*v,w:cv*WMAX}};
  const hitDef=s=>defs.some(d=>Math.hypot(s.x-d.x,s.y-d.y)<23);
  const simulate=(s0,keep)=>{const s={...s0},pts=keep?[{x:s.x,y:s.y}]:null;for(let i=0;i<2400;i++){if(!step(s,STEP))break;if(hitDef(s))return{s,pts,blocked:true};if(keep&&i%3===0)pts.push({x:s.x,y:s.y})}return{s,pts,blocked:false}};
  // is there at least one pass that stops in the inner ring without being intercepted?
  const solvable=()=>{for(let ci=-1;ci<=1;ci+=.25)for(let ai=-.9;ai<=.9;ai+=.06){const base=Math.atan2(t.y-b.y,t.x-b.x);
    for(let pw=.3;pw<=1;pw+=.035){const r=simulate(launch(base+ai,pw,ci),false);if(!r.blocked&&Math.hypot(r.s.x-t.x,r.s.y-t.y)/c.H<.035)return true}}return false};
  const ui=()=>{const on=phase==='curve';$('#wctl').classList.toggle('on',on);$('#wcr').disabled=!on;$('#wgo').disabled=!on;$('#wre').disabled=!on};
  const cvTxt=()=>{const v=+$('#wcr').value;$('#wcv').textContent=v===0?'No curve':`${Math.abs(v)}% ${v<0?'left':'right'}`};
  const setup=()=>{for(let tries=0;tries<40;tries++){b={x:c.W/2,y:c.H*.86};t={x:c.W*(.18+api.r()*.64),y:c.H*(.14+api.r()*.34)};defs=[];
    for(let i=0;i<nD;i++){const f=.35+i*.3+api.r()*.1,px=b.x+(t.x-b.x)*f,py=b.y+(t.y-b.y)*f,L=Math.hypot(t.x-b.x,t.y-b.y),off=(api.r()<.5?-1:1)*(4+api.r()*14);defs.push({x:px+(-(t.y-b.y)/L)*off,y:py+((t.x-b.x)/L)*off})}
    if(!nD||solvable())break}
   phase='aim';shot=null;done=false;drag=null;$('#wcr').value=0;cvTxt();ui();c.msg(`Ball ${k+1} of 3 · drag back to set the power`);api.top(`Ball <b>${k+1}</b>/3 · ${+score.toFixed(2)} pts`)};
  const settle=(m,g)=>{if(done)return;done=true;phase='done';ui();score+=g;log.push([`Ball ${k+1}: ${m}`,g>0]);c.msg(m);k++;
   api.after(()=>{if(k>=3)return api.finish({...fracR(api.lv,score/3,10),txt:`${+score.toFixed(2)}/3 accuracy`,html:rev(log)});setup()},1300)};
  c.cv.onpointerdown=e=>{if(phase!=='aim'&&phase!=='curve')return;const p=c.pt(e);phase='aim';ui();drag={sx:p.x,sy:p.y,x:0,y:0};c.cv.setPointerCapture(e.pointerId)};
  c.cv.onpointermove=e=>{if(!drag)return;const p=c.pt(e);drag.x=p.x-drag.sx;drag.y=p.y-drag.sy};
  c.cv.onpointerup=()=>{if(!drag)return;const d=drag;drag=null;const L=Math.hypot(d.x,d.y);if(L<12)return;
   shot={ang:Math.atan2(-d.y,-d.x),pw:Math.min(1,L/(c.H*.45))};phase='curve';ui();c.msg('Now set the curve, then Kick')};
  $('#wcr').oninput=cvTxt;
  $('#wre').onclick=()=>{phase='aim';shot=null;ui();c.msg('Drag back to set the power')};
  $('#wgo').onclick=()=>{if(phase!=='curve')return;b={...b,...launch(shot.ang,shot.pw,+$('#wcr').value/100)};phase='roll';ui();c.msg('')};
  api.key(e=>{if(phase!=='curve')return;const r=$('#wcr');if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();r.value=+r.value+(e.key==='ArrowLeft'?-5:5);cvTxt()}if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#wgo').click()}});
  const bar=pw=>{ctx.fillStyle='#2E3036';ctx.fillRect(14,c.H*.55,12,c.H*.3);ctx.fillStyle='#C6F24E';ctx.fillRect(14,c.H*.85-pw*c.H*.3,12,pw*c.H*.3)};
  const path=pts=>{if(!SHOW||!pts||pts.length<2)return;const n=Math.max(2,Math.round(pts.length*SHOW));ctx.strokeStyle='#FFC93C';ctx.lineWidth=2;ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<n;i++)ctx.lineTo(pts[i].x,pts[i].y);ctx.stroke();ctx.setLineDash([])};
  c.loop(dt=>{pitch();const R=c.H;
   [[.17,'rgba(198,242,78,.12)'],[.1,'rgba(198,242,78,.2)'],[.05,'rgba(198,242,78,.35)']].forEach(([r,col])=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(t.x,t.y,R*r,0,7);ctx.fill()});
   topMan(ctx,t.x,t.y,13,'#2E7BD6','9');defs.forEach(d=>topMan(ctx,d.x,d.y,13,'#E0353B',''));
   if(drag){const L=Math.hypot(drag.x,drag.y);if(L>4){const pw=Math.min(1,L/(c.H*.45));ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+drag.x*.6,b.y+drag.y*.6);ctx.stroke();
     path(simulate(launch(Math.atan2(-drag.y,-drag.x),pw,0),true).pts);bar(pw)}}
   if(phase==='curve'&&shot){path(simulate(launch(shot.ang,shot.pw,+$('#wcr').value/100),true).pts);bar(shot.pw);
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+Math.cos(shot.ang)*28,b.y+Math.sin(shot.ang)*28);ctx.stroke()}
   if(phase==='roll'){let left=dt;while(left>1e-6&&phase==='roll'){const h=Math.min(STEP,left);left-=h;
     if(!step(b,h)){const d=Math.hypot(b.x-t.x,b.y-t.y)/R;settle(d<.05?'Perfect weight! 🎯':d<.1?'Close, nice pass':d<.17?'On the edge of the ring':'Too far from your teammate',d<.05?1:d<.1?.66:d<.17?.33:0)}
     else if(hitDef(b))settle('Intercepted by the defender!',0)}}
   ballAt(ctx,b.x,b.y,10)});
  setup()}}

,
pass:{ic:'👀',name:'Spot the Pass',d:'Only one teammate has a clear passing lane. Spot it before the defenders vanish. 6 seconds a round, 3 rounds.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'3 teammates. Defenders vanish after 3 seconds.',medium:'4 teammates. Defenders vanish after 1.5 seconds.',hard:'5 teammates. Defenders vanish after 0.5 seconds.'},
 run(api){const nT={easy:3,medium:4,hard:5}[api.lv],nD={easy:3,medium:5,hard:6}[api.lv],hide={easy:3,medium:1.5,hard:.5}[api.lv],P={x:50,y:110};let i=0,score=0;const log=[];
  const seg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy,u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/l));return Math.hypot(p.x-a.x-u*dx,p.y-a.y-u*dy)};
  const gen=()=>{for(let g=0;g<3000;g++){const T=[],D=[];const far=(q,L,m)=>L.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>m);
    while(T.length<nT){const q={x:8+api.r()*84,y:8+api.r()*60};if(far(q,T,16))T.push(q)}
    while(D.length<nD){const q={x:8+api.r()*84,y:22+api.r()*70};if(far(q,D,9)&&far(q,T,9)&&Math.hypot(q.x-P.x,q.y-P.y)>14)D.push(q)}
    const st=T.map(t=>{const m=Math.min(...D.map(d=>seg(d,P,t)));return m>9?'c':m<5.5?'b':'x'});if(st.includes('x'))continue;
    if(st.filter(s=>s==='c').length===1)return{T,D,a:st.indexOf('c'),st}}return null};
  const F=visField(api,'<p class="sub" style="text-align:center;margin-top:10px">Tap the teammate (blue) you can pass to without a defender (red) cutting it out. The defenders vanish, so take a picture first.</p>'),ctx=F.ctx,X=F.X,Y=F.Y,R=Math.max(9,3.6*F.s);
  let Rd=null,st='wait',t=0,pk=-1,ball=null,pops=[];
  const fin=()=>api.finish({...fracR(api.lv,score/3,10),txt:`${score}/3 passes found`,html:rev(log)});
  const next=()=>{if(i>=3||!(Rd=gen()))return fin();st='look';t=0;pk=-1;ball=null;F.msg('Find the open passing lane');api.top(`Round <b>${i+1}</b>/3 · ${score} found`)};
  const pick=k=>{if(st!=='look')return;st='done';pk=k;const ok=k===Rd.a;if(ok)score++;
   log.push([`Round ${i+1}: ${ok?'found the open pass':k<0?'out of time':'that lane was blocked'}`,ok]);F.msg(ok?'Defence-splitting pass! 👀':k<0?'Out of time':`Blocked! Number ${Rd.a+1} was open`);
   if(k>=0){const q=Rd.T[k];let to=q;if(!ok){let bd=1e9;for(const d of Rd.D){const m=seg(d,P,q);if(m<bd){bd=m;to=d}}}ball={t:0,to};pops.push({x:X(to.x),y:Y(to.y)-R*1.6,t:0,txt:ok?'Through!':'Cut out',bad:!ok})}
   api.top(`Round <b>${i+1}</b>/3 · ${score} found`);i++;api.after(next,2000)};
  F.cv.onpointerdown=e=>{if(st!=='look')return;const p=F.fp(e);let b=-1,bd=13;Rd.T.forEach((q,k)=>{const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;b=k}});if(b>=0)pick(b)};
  F.loop(dt=>{t+=dt;if(st==='look'&&t>=6)pick(-1);F.pitch();if(!Rd)return;const done=st==='done';
   if(st==='look')F.timer(1-t/6);
   // passing lanes once you've picked: green for the open one, red dashed for the ones a defender cuts out
   if(done)Rd.T.forEach((q,k)=>{const open=Rd.st[k]==='c';ctx.save();ctx.lineWidth=open?4:2.5;ctx.strokeStyle=open?'#3DBE6B':'rgba(255,107,107,.85)';if(open){ctx.shadowColor='#3DBE6B';ctx.shadowBlur=12}else ctx.setLineDash([7,6]);
    ctx.beginPath();ctx.moveTo(X(P.x),Y(P.y));ctx.lineTo(X(q.x),Y(q.y));ctx.stroke();ctx.restore()});
   const da=done?1:t<hide?1:Math.max(0,1-(t-hide)/.3);if(da>0){ctx.globalAlpha=da;Rd.D.forEach(d=>topMan(ctx,X(d.x),Y(d.y),R,'#E0353B',''));ctx.globalAlpha=1}
   Rd.T.forEach((q,k)=>{if(done&&(k===pk||k===Rd.a))F.ring(X(q.x),Y(q.y),R*1.7,k===Rd.a?'#3DBE6B':'#FF6B6B');topMan(ctx,X(q.x),Y(q.y),R,'#2E6BE0',String(k+1))});
   topMan(ctx,X(P.x),Y(P.y),R,'#F2C230','YOU');
   if(ball){ball.t+=dt;const u=Math.min(1,ball.t/.45),bx=P.x+(ball.to.x-P.x)*u,by=P.y-3+(ball.to.y-P.y+3)*u;ballAt(ctx,X(bx),Y(by),R*.45)}else ballAt(ctx,X(P.x),Y(P.y-3.2),R*.45);
   pops=popText(ctx,pops,dt)});
  api.after(next,400)}}
,
scan:{ic:'📡',name:'Scan the Pitch',d:'Check your shoulder: the pitch flashes up, then goes dark. Tap where your unmarked teammate was. 3 rounds.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'3 seconds to scan, 3 teammates.',medium:'2 seconds to scan, 4 teammates.',hard:'1.2 seconds to scan, 5 teammates.'},
 run(api){const show={easy:3,medium:2,hard:1.2}[api.lv],nT={easy:3,medium:4,hard:5}[api.lv],tol={easy:12,medium:10,hard:8}[api.lv];let i=0,score=0;const log=[];
  const gen=()=>{for(let g=0;g<2000;g++){const T=[],D=[];const far=(q,L,m)=>L.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>m);
    while(T.length<nT){const q={x:10+api.r()*80,y:10+api.r()*80};if(far(q,T,22))T.push(q)}const free=ri(nT,api.r);let ok=true;
    T.forEach((t,k)=>{if(k===free)return;const a=api.r()*6.28;D.push({x:t.x+Math.cos(a)*6,y:t.y+Math.sin(a)*6})});
    for(let j=0;j<2;j++){const q={x:8+api.r()*84,y:8+api.r()*90};D.push(q)}
    if(D.some(d=>d.x<4||d.x>96||d.y<4||d.y>110))ok=false;if(D.some(d=>Math.hypot(d.x-T[free].x,d.y-T[free].y)<16))ok=false;
    if(T.some((t,k)=>k!==free&&D.every(d=>Math.hypot(d.x-t.x,d.y-t.y)>9)))ok=false;if(ok)return{T,D,free}}return null};
  const F=visField(api,'<p class="sub" style="text-align:center;margin-top:10px">Scan while the pitch is lit. When the lights go out, tap where your free teammate (blue, no red defender near him) was standing.</p>'),ctx=F.ctx,X=F.X,Y=F.Y,R=Math.max(8,3*F.s),ME={x:50,y:114};
  let Rd=null,st='wait',t=0,tap=null,pops=[];
  const fin=()=>api.finish({...fracR(api.lv,score/3,10),txt:`${score}/3 free teammates found`,html:rev(log)});
  const next=()=>{if(i>=3||!(Rd=gen()))return fin();st='show';t=0;tap=null;F.msg('Scan! Find the free teammate');api.top(`Round <b>${i+1}</b>/3 · ${score} found`)};
  F.cv.onpointerdown=e=>{if(st!=='dark')return;tap=F.fp(e);const q=Rd.T[Rd.free],ok=Math.hypot(tap.x-q.x,tap.y-q.y)<=tol;if(ok)score++;st='done';
   log.push([`Round ${i+1}: ${ok?'spotted the free man':'missed him'}`,ok]);F.msg(ok?'Head up, great awareness! 📡':'Not there. He was in the green ring');
   pops.push({x:X(q.x),y:Y(q.y)-tol*F.sy-8,t:0,txt:ok?'Found him!':'Missed',bad:!ok});api.top(`Round <b>${i+1}</b>/3 · ${score} found`);i++;api.after(next,2000)};
  const players=a=>{ctx.globalAlpha=a;Rd.D.forEach(d=>topMan(ctx,X(d.x),Y(d.y),R,'#E0353B',''));Rd.T.forEach(q=>topMan(ctx,X(q.x),Y(q.y),R,'#2E6BE0',''));ctx.globalAlpha=1};
  F.loop(dt=>{t+=dt;if(st==='show'&&t>=show){st='dark';t=0;F.msg('Lights out! Tap where he was')}F.pitch(st==='dark'?.84:0);if(!Rd)return;
   if(st==='show'){F.timer(1-t/show);
    // your head turning: a beam of light sweeping the pitch from where you stand
    const a=-Math.PI/2+Math.sin(t*2.6)*.85,L=F.s*140;ctx.save();const g=ctx.createRadialGradient(X(ME.x),Y(ME.y),0,X(ME.x),Y(ME.y),L);g.addColorStop(0,'rgba(255,255,220,.22)');g.addColorStop(1,'rgba(255,255,220,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(X(ME.x),Y(ME.y));ctx.arc(X(ME.x),Y(ME.y),L,a-.32,a+.32);ctx.fill();ctx.restore();players(1)}
   if(st==='dark'){ctx.fillStyle='rgba(255,255,255,.08)';ctx.font=`900 ${Math.round(F.s*7)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',X(50),Y(50))}
   if(st==='done'){players(.9);const q=Rd.T[Rd.free];F.ring(X(q.x),Y(q.y),tol*F.sx,'#3DBE6B',true,tol*F.sy);
    if(tap){ctx.strokeStyle='#FFC93C';ctx.lineWidth=3;const x=X(tap.x),y=Y(tap.y),k=7;ctx.beginPath();ctx.moveTo(x-k,y-k);ctx.lineTo(x+k,y+k);ctx.moveTo(x+k,y-k);ctx.lineTo(x-k,y+k);ctx.stroke()}}
   topMan(ctx,X(ME.x),Y(ME.y),R,'#F2C230','');pops=popText(ctx,pops,dt)});
  api.after(next,400)}}
,
through:{ic:'📐',name:'Through Ball',d:'Your striker is making a run. Tap the space to play the ball into, so it meets him in stride. 3 passes.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Slow run. His path is shown.',medium:'Quicker run. No path shown.',hard:'Fast run that bends. No path shown.'},
 run(api){const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Tap where to play the ball. It takes time to get there, so lead the run.</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const TOP=Math.round(H*.1),stand=crowdStrip(api.r,W,TOP),R=Math.max(11,Math.min(W,H)*.03);
  const sp={easy:.17,medium:.24,hard:.3}[api.lv],tol={easy:.075,medium:.06,hard:.05}[api.lv],bend=api.lv==='hard';let k=0,won=0,run,ball,state='wait',tap=null,trail=[],D=[],kx=W/2,T=0,pops=[];const log=[];
  const P=()=>({x:W/2,y:H*.9}),VB=()=>H*.85;
  const rpos=t=>{if(!bend)return{x:run.x+Math.cos(run.a)*sp*H*t,y:run.y+Math.sin(run.a)*sp*H*t};const w=run.w,v=sp*H;return{x:run.x+v/w*(Math.sin(run.a+w*t)-Math.sin(run.a)),y:run.y-v/w*(Math.cos(run.a+w*t)-Math.cos(run.a))}};
  const setup=()=>{const left=api.r()<.5;run={x:W*(left?.2:.8),y:H*(.5+api.r()*.12),a:-Math.PI/2+(left?1:-1)*(.35+api.r()*.4),w:(left?-1:1)*(.5+api.r()*.4),t:0};state='run';tap=null;ball=null;trail=[];
   // two defenders he has just got goal-side of: they chase, a step behind
   D=[-1,1].map(s=>({x:run.x+s*R*2.6,y:run.y-R*1.2,o:s}));c.msg(`Pass ${k+1} of 3 · tap to play it`);api.top(`Pass <b>${k+1}</b>/3 · ${won} found`)};
  const end=(m,g)=>{state='done';won+=g;log.push([`Pass ${k+1}: ${m}`,g>0]);c.msg(m);pops.push({x:tap?tap.x:W/2,y:(tap?tap.y:H/2)-26,t:0,txt:g?'In stride!':'Missed him',bad:!g});k++;api.top(`Pass <b>${Math.min(k+1,3)}</b>/3 · ${won} found`);
   api.after(()=>{if(k>=3)return api.finish({...fracR(api.lv,won/3,10),txt:`${won}/3 through balls found the run`,html:rev(log)});setup()},1500)};
  c.cv.onpointerdown=e=>{if(state!=='run')return;const p=c.pt(e),o=P();tap=p;ball={t:0,T:Math.hypot(p.x-o.x,p.y-o.y)/VB()};state='pass'};
  c.loop(dt=>{T+=dt;stand(ctx,0);stripes(ctx,W,TOP,H,10);const o=P();
   // box, six-yard box, D and goal at the top
   ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,TOP);ctx.lineTo(W,TOP);ctx.rect(W*.2,TOP,W*.6,H*.17);ctx.rect(W*.36,TOP,W*.28,H*.06);ctx.stroke();
   ctx.beginPath();ctx.arc(W/2,TOP+H*.12,H*.09,Math.asin(.05/.09),Math.PI-Math.asin(.05/.09));ctx.stroke();ctx.beginPath();ctx.arc(W/2,H*1.02,H*.16,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,TOP+H*.12,2.5,0,7);ctx.fill();topGoal(ctx,W/2,TOP,W*.09,TOP*.55,false);
   if(state==='run'||state==='pass'){run.t+=dt;const q=rpos(run.t);if(state==='run'&&(q.y<TOP||q.x<0||q.x>W||run.t>4))end('Too late, he ran offside!',0)}
   const q=run?rpos(run.t):{x:W/2,y:H/2};
   if(api.lv==='easy'&&state==='run'){ctx.save();ctx.strokeStyle='rgba(255,201,60,.75)';ctx.lineWidth=2.5;ctx.setLineDash([6,7]);ctx.lineDashOffset=-T*30;ctx.beginPath();for(let s=0;s<=20;s++){const a=rpos(run.t+s*.1);s?ctx.lineTo(a.x,a.y):ctx.moveTo(a.x,a.y)}ctx.stroke();ctx.restore()}
   // defenders chase a step behind; the keeper shuffles across with the ball
   if(run&&state!=='done')for(const d of D){const dx=q.x+d.o*R*1.5-d.x,dy=q.y+R*2.2-d.y,L=Math.hypot(dx,dy)||1,v=Math.min(L,sp*H*.9*dt);d.x+=dx/L*v;d.y+=dy/L*v}
   for(const d of D)topMan(ctx,d.x,d.y,R,'#E0353B','');const bx=ball&&tap?o.x+(tap.x-o.x)*Math.min(1,ball.t/ball.T):q.x;kx+=(Math.max(W*.42,Math.min(W*.58,bx))-kx)*Math.min(1,dt*3);topMan(ctx,kx,TOP+R*1.2,R,'#3DBE6B','1');
   if(tap){const pu=1+Math.sin(T*8)*.08;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(tap.x,tap.y,tol*H*pu,0,7);ctx.stroke();ctx.setLineDash([])}
   if(state==='run'&&run){ctx.strokeStyle='rgba(56,216,255,.35)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q.x,q.y,R*1.6+Math.sin(T*6)*2,0,7);ctx.stroke()}
   topMan(ctx,q.x,q.y,R,'#2E6BE0','9');topMan(ctx,o.x,o.y,R,'#F2C230','');
   if(ball){ball.t+=dt;const f=Math.min(1,ball.t/ball.T),x=o.x+(tap.x-o.x)*f,y=o.y+(tap.y-o.y)*f;trail.push([x,y]);if(trail.length>14)trail.shift();
    trail.forEach(([a,b],j)=>{ctx.fillStyle=`rgba(255,255,255,${j/trail.length*.35})`;ctx.beginPath();ctx.arc(a,b,R*.4*j/trail.length,0,7);ctx.fill()});ballAt(ctx,x,y,R*.5);
    if(f>=1&&state==='pass'){const d=Math.hypot(q.x-tap.x,q.y-tap.y)/H;end(d<tol?'Perfect through ball! He\'s in on goal 📐':q.y>tap.y?'Overhit, it ran away from him':'Underhit, it\'s behind him',d<tol?1:0)}}
   else ballAt(ctx,o.x,o.y-R*1.3,R*.5);pops=popText(ctx,pops,dt)});
  setup()}}
,
track:{ic:'🔍',name:'Track the Runner',d:'Watch the player with the ball. Keep your eyes on him as the players shuffle, then tap him. 3 rounds.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'5 players, steady shuffle with a few crossing runs.',medium:'6 players at mixed speeds. Decoys often cut across him.',hard:'8 players, fast and uneven. Decoys keep crossing his path.'},
 run(api){const c=cvSetup(api),ctx=c.ctx,W=c.W,H=c.H,TOP=Math.round(H*.1),stand=crowdStrip(api.r,W,TOP),yy=f=>TOP+(H-TOP)*f,R=Math.max(11,Math.min(W,H)*.03);
  const n={easy:5,medium:6,hard:8}[api.lv],sp={easy:.3,medium:.38,hard:.46}[api.lv],dur={easy:4.5,medium:5.5,hard:6.5}[api.lv],cross={easy:.25,medium:.45,hard:.6}[api.lv],vary={easy:.15,medium:.35,hard:.5}[api.lv];let k=0,won=0,P=[],tgt=0,t=0,T=0,state='show',pick=-1,pops=[];const log=[];
  const setup=()=>{P=[];while(P.length<n){const q={x:W*(.12+api.r()*.76),y:yy(.12+api.r()*.76)};if(P.every(o=>Math.hypot(o.x-q.x,o.y-q.y)>W*.16))P.push({...q,wx:q.x,wy:q.y,m:1})}tgt=ri(n,api.r);t=0;pick=-1;state='show';c.msg(`Round ${k+1}: watch the player with the ball`);api.top(`Round <b>${k+1}</b>/3 · ${won} tracked`)};
  const end=(m,g)=>{state='done';won+=g;log.push([`Round ${k+1}: ${m}`,g>0]);c.msg(m);const o=P[pick>=0?pick:tgt];pops.push({x:o.x,y:o.y-R*2,t:0,txt:g?'That\'s him!':'Wrong man',bad:!g});k++;api.top(`Round <b>${Math.min(k+1,3)}</b>/3 · ${won} tracked`);api.after(()=>{if(k>=3)return api.finish({...fracR(api.lv,won/3,10),txt:`${won}/3 runners tracked`,html:rev(log)});setup()},1500)};
  c.cv.onpointerdown=e=>{if(state!=='pick')return;const p=c.pt(e);let b=-1,bd=1e9;P.forEach((o,j)=>{const d=Math.hypot(o.x-p.x,o.y-p.y);if(d<bd){bd=d;b=j}});if(bd>55)return;pick=b;end(b===tgt?'Eyes on him the whole time! 🔍':'Lost him in the shuffle',b===tgt?1:0)};
  c.loop(dt=>{T+=dt;t+=dt;stand(ctx,0);stripes(ctx,W,TOP,H,10);
   // halfway line and centre circle
   ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,yy(.5));ctx.lineTo(W,yy(.5));ctx.stroke();ctx.beginPath();ctx.arc(W/2,yy(.5),(H-TOP)*.16,0,7);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.7)';ctx.beginPath();ctx.arc(W/2,yy(.5),3,0,7);ctx.fill();
   if(state==='show'&&t>1.4){state='move';t=0;c.msg('Keep watching…')}
   if(state==='move'){const v=sp*H*(1+k*.12);const Tg=P[tgt],cl=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));P.forEach((o,j)=>{if(Math.hypot(o.wx-o.x,o.wy-o.y)<6){o.m=1-vary+api.r()*2*vary;if(j!==tgt&&api.r()<cross){const tx=Tg.wx-Tg.x,ty=Tg.wy-Tg.y,TL=Math.hypot(tx,ty)||1,a=.6+api.r()*.6;o.wx=cl(Tg.x+tx/TL*H*.25*a+(o.x-Tg.x)*-.6,W*.08,W*.92);o.wy=cl(Tg.y+ty/TL*H*.25*a+(o.y-Tg.y)*-.6,yy(.08),yy(.92))}else{o.wx=W*(.1+api.r()*.8);o.wy=yy(.1+api.r()*.8)}}const dx=o.wx-o.x,dy=o.wy-o.y,L=Math.hypot(dx,dy)||1,s=Math.min(L,v*o.m*dt);o.x+=dx/L*s;o.y+=dy/L*s});if(t>dur){state='pick';c.msg('Stop! Tap the player who had the ball')}}
   const show=state==='show'||state==='done';
   if(state==='show'){const o=P[tgt];ctx.strokeStyle='#FFC93C';ctx.lineWidth=3;ctx.shadowColor='#FFC93C';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(o.x,o.y,R*1.7+Math.sin(T*7)*3,0,7);ctx.stroke();ctx.shadowBlur=0}
   if(state==='done'){const g=P[tgt];ctx.lineWidth=3;ctx.strokeStyle='#3DBE6B';ctx.beginPath();ctx.arc(g.x,g.y,R*1.8,0,7);ctx.stroke();if(pick>=0&&pick!==tgt){const b=P[pick];ctx.strokeStyle='#FF6B6B';ctx.beginPath();ctx.arc(b.x,b.y,R*1.8,0,7);ctx.stroke()}}
   P.forEach((o,j)=>{topMan(ctx,o.x,o.y,R,'#2E6BE0','');if(show&&j===tgt)ballAt(ctx,o.x+R*.9,o.y+R*.9,R*.45)});pops=popText(ctx,pops,dt)});
  setup()}}
,
memory:{ic:'🧠',name:'Corner Memory',d:'Watch the corner flags light up, then repeat the order. 3 rounds.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'3 rounds: 3, 4, then 5 flags. Slow.',medium:'3 rounds: 4, 5, then 6 flags.',hard:'3 rounds: 5, 6, then 7 flags. Fast.'},
 run(api){const sp={easy:720,medium:520,hard:360}[api.lv],start={easy:3,medium:4,hard:5}[api.lv],target=start+2,C=['#C6F24E','#38D8FF','#FFC93C','#FF4FD8'];
  const seq=[];for(let k=0;k<target;k++)seq.push(ri(4,api.r));let len=start,pos=0,input=false,T=0,pops=[];
  const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Watch the corner flags light up, then tap the corners in the same order.</p>'),ctx=c.ctx,W=c.W,H=c.H,TOP=Math.round(H*.1),stand=crowdStrip(api.r,W,TOP);
  // the pitch with its four corners: 0 top left, 1 top right, 2 bottom left, 3 bottom right
  const m=Math.max(16,W*.05),x0=m,x1=W-m,y0=TOP+Math.min(W,H)*.12,y1=H-m*.8,CX=[x0,x1,x0,x1],CY=[y0,y0,y1,y1],lit=[0,0,0,0],hot=[0,0,0,0];
  const flash=(k,ms)=>{lit[k]=performance.now()+ms;hot[k]=1};
  const play=()=>{input=false;pos=0;c.msg(`Watch… (${len} flags)`);api.top(`Round <b>${len-start+1}</b>/3`);
   for(let k=0;k<len;k++)api.after(()=>flash(seq[k],sp*.7),600+k*sp);api.after(()=>{input=true;c.msg('Your turn: tap the corners')},600+len*sp)};
  const end=done=>{input=false;api.after(()=>api.finish({...fracR(api.lv,done/3,10),txt:`${done}/3 rounds remembered`}),900)};
  const tapC=k=>{if(!input)return;flash(k,200);if(k!==seq[pos]){c.msg('Wrong corner!');pops.push({x:CX[k]+(k%2?-50:50),y:CY[k]+(k<2?40:-40),t:0,txt:'✗',bad:true});return end(len-start)}
   pos++;if(pos===len){if(len===target){c.msg('Perfect memory! 🧠');return end(3)}len++;input=false;c.msg('Nice!');pops.push({x:W/2,y:(y0+y1)/2-30,t:0,txt:`Round ${len-start} ✓`});api.after(play,800)}};
  c.cv.onpointerdown=e=>{const p=c.pt(e);tapC((p.x>W/2?1:0)+(p.y>(y0+y1)/2?2:0))};
  c.loop(dt=>{T+=dt;const now=performance.now();stand(ctx,0);stripes(ctx,W,TOP,H,10);
   for(let k=0;k<4;k++){const on=lit[k]>now;hot[k]=on?1:Math.max(0,hot[k]-dt*4);
    // each corner's quarter of the pitch glows in its colour when it lights up
    const g=ctx.createRadialGradient(CX[k],CY[k],0,CX[k],CY[k],Math.min(W,H)*.55);g.addColorStop(0,C[k]+(hot[k]>0?'99':'26'));g.addColorStop(1,C[k]+'00');ctx.fillStyle=g;ctx.fillRect(k%2?W/2:0,k<2?TOP:(y0+y1)/2,W/2,k<2?(y0+y1)/2-TOP:H-(y0+y1)/2)}
   ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;const bw=(x1-x0)*.56,bh=(y1-y0)*.16,sw=(x1-x0)*.26,sh=(y1-y0)*.06,cy=(y0+y1)/2;
   ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.moveTo(x0,cy);ctx.lineTo(x1,cy);ctx.rect(W/2-bw/2,y0,bw,bh);ctx.rect(W/2-sw/2,y0,sw,sh);ctx.rect(W/2-bw/2,y1-bh,bw,bh);ctx.rect(W/2-sw/2,y1-sh,sw,sh);ctx.stroke();
   ctx.beginPath();ctx.arc(W/2,cy,(x1-x0)*.15,0,7);ctx.stroke();for(let k=0;k<4;k++){ctx.beginPath();ctx.arc(CX[k],CY[k],9,k===0?0:k===1?Math.PI/2:k===2?-Math.PI/2:Math.PI,(k===0?0:k===1?Math.PI/2:k===2?-Math.PI/2:Math.PI)+Math.PI/2);ctx.stroke()}
   for(let k=0;k<4;k++){const x=CX[k],y=CY[k],h=hot[k],ph=Math.min(W,H)*.09*(1+h*.25),wv=Math.sin(T*6+k)*.25,dir=k%2?-1:1;
    // corner flag: post, waving flag, glow when lit
    ctx.save();if(h>0){ctx.shadowColor=C[k];ctx.shadowBlur=30*h}ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x+3,y+3,6,3,0,0,7);ctx.fill();
    ctx.strokeStyle='#F4F6F8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-ph);ctx.stroke();
    const fw=ph*.62,fh=ph*.42;ctx.fillStyle=h>0?C[k]:C[k]+'cc';ctx.beginPath();ctx.moveTo(x,y-ph);ctx.quadraticCurveTo(x+dir*fw*.5,y-ph+fh*(.1+wv),x+dir*fw,y-ph+fh*(.5+wv*.5));ctx.quadraticCurveTo(x+dir*fw*.5,y-ph+fh*(.9+wv),x,y-ph+fh);ctx.closePath();ctx.fill();ctx.restore()}
   // the order so far: one pip per flag in this round
   const pw=14,gap=6,tw=len*pw+(len-1)*gap;for(let j=0;j<len;j++){ctx.fillStyle=j<pos?'#3DBE6B':'rgba(255,255,255,.25)';ctx.beginPath();ctx.roundRect(W/2-tw/2+j*(pw+gap),cy+(x1-x0)*.15+14,pw,6,3);ctx.fill()}
   pops=popText(ctx,pops,dt)});
  if(PRACTICE_ON)window.__mem={seq,tap:tapC,len:()=>len,input:()=>input};
  play()}},
blitz:{ic:'💨',name:'Dribble Dash',d:'Run at the defence with the ball. Tap the left or right side to switch lanes and skip past each defender. Every defender you beat counts; get tackled and that one counts against you.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'10 defenders, one at a time, steady pace.',medium:'12 defenders, quicker, sometimes two side by side.',hard:'14 defenders, fast, often two side by side, and some step across late.'},
 run(api){const L={easy:{n:10,v:.5,gap:.46,dbl:0,step:0},medium:{n:12,v:.68,gap:.38,dbl:.3,step:0},hard:{n:14,v:.85,gap:.33,dbl:.55,step:.3}}[api.lv];
  const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Tap the left or right side (or ← / →) to switch lanes · your first move starts the run</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const LX=[W*.22,W*.5,W*.78],R=Math.max(12,Math.min(W,H)*.055),PY=H*.8;
  // the defence: each row has one or two defenders and always a free lane
  const rows=[];for(let i=0;i<L.n;i++){const free=ri(3,api.r),two=api.r()<L.dbl,lanes=[0,1,2].filter(l=>l!==free);if(!two)lanes.splice(ri(2,api.r),1);
   rows.push({y:-H*(.15+i*L.gap),men:lanes.map(l=>({l,x:LX[l],to:l})),free,done:0,hit:0,step:!two&&api.r()<L.step})}
  let lane=1,px=LX[1],started=false,over=false,beaten=0,tackled=0,T=0,scroll=0,flash=0,pops=[];
  const top=()=>api.top(`<b>${beaten}</b> beaten · ${tackled} tackled · ${L.n-beaten-tackled} to go`);
  const move=d=>{if(over)return;if(!started){started=true;c.msg('')}lane=Math.max(0,Math.min(2,lane+d))};
  c.cv.onpointerdown=e=>{e.preventDefault();const p=c.pt(e);move(p.x<W/2?-1:1)};
  api.key(e=>{if(e.repeat)return;if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();move(1)}});
  c.loop(dt=>{T+=dt;const v=started&&!over?L.v*H:0;scroll+=v*dt;px+=(LX[lane]-px)*Math.min(1,dt*16);flash=Math.max(0,flash-dt);
   for(const r of rows){r.y+=v*dt;
    // a late step across into the next lane
    if(r.step&&!r.stepped&&r.y>H*.42){r.stepped=1;const m=r.men[0],opts=[m.l-1,m.l+1].filter(l=>l>=0&&l<=2);m.to=opts[ri(opts.length,api.r)];r.free=[0,1,2].find(l=>l!==m.to)}
    for(const m of r.men)m.x+=(LX[m.to]-m.x)*Math.min(1,dt*5);
    if(!r.done&&!over){if(!r.hit&&r.men.some(m=>Math.abs(m.x-px)<R*1.7&&Math.abs(r.y-PY)<R*1.5)){r.hit=1;r.done=1;tackled++;flash=.35;pops.push({x:px,y:PY-R*2,t:0,txt:'Tackled!',bad:1});top()}
     else if(r.y>PY+R*1.6){r.done=1;beaten++;pops.push({x:px,y:PY-R*2,t:0,txt:'Skipped past!'});top()}}}
   if(!over&&rows.every(r=>r.done)){over=true;c.msg(tackled?`${beaten} of ${L.n} beaten`:'Through the whole defence! 💨');api.after(()=>api.finish({...fracR(api.lv,beaten/L.n,10),txt:`${beaten}/${L.n} defenders beaten · tackled ${tackled} time${tackled===1?'':'s'}`}),1100)}
   // pitch scrolling towards you
   const sh=H/8;for(let k=-1;k<9;k++){const y=k*sh+(scroll%(2*sh))-sh;ctx.fillStyle=(k%2+2)%2?'#23803F':'#1D7036';ctx.fillRect(0,y,W,sh+1)}
   ctx.strokeStyle='rgba(255,255,255,.12)';ctx.setLineDash([10,12]);ctx.lineWidth=2;ctx.lineDashOffset=-scroll;for(const x of[W*.36,W*.64]){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}ctx.setLineDash([]);
   ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(6,H);ctx.moveTo(W-6,0);ctx.lineTo(W-6,H);ctx.stroke();
   // defenders, then you with the ball at your feet
   for(const r of rows)if(r.y>-R*3&&r.y<H+R*3)for(const m of r.men)topMan(ctx,m.x,r.y,R,'#2E6BE0','');
   const bob=started&&!over?Math.sin(T*16)*R*.12:0;topMan(ctx,px,PY,R,flash>0?'#FF8A8A':'#E0353B','');ballAt(ctx,px+bob,PY-R*1.55,R*.48);
   if(flash>0){ctx.fillStyle=`rgba(255,60,60,${flash*.5})`;ctx.fillRect(0,0,W,H)}
   for(const p of pops){p.t+=dt;ctx.globalAlpha=Math.max(0,1-p.t/.8);ctx.fillStyle=p.bad?'#FF8080':'#FFC93C';ctx.font='900 18px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.txt,p.x,p.y-p.t*40);ctx.globalAlpha=1}pops=pops.filter(p=>p.t<.8);
   // progress strip
   const f=(beaten+tackled)/L.n;ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(0,0,W,5);ctx.fillStyle='#38D8FF';ctx.fillRect(0,0,W*f,5)});
  c.msg('Tap left or right to start the run');top()}},
shot:{ic:'🧤',name:'Spot the Shot',d:"You're the keeper. The striker runs up and shoots: read where the ball is going and tap that part of the goal to save it. 3 shots.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'The ball takes 0.95 s to reach you.',medium:'The ball takes 0.65 s to reach you.',hard:'The ball takes 0.42 s to reach you.'},
 run(api){const FLY={easy:.95,medium:.65,hard:.42}[api.lv],N=3;
  const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">Keeper\'s view. Tap the part of the goal the ball is heading for: left, middle or right, high or low.</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const HZ=H*.4,F=W*.9,CH=1.7,P=(x,y,z)=>({x:W/2+x*F/z,y:HZ+(CH-y)*F/z,k:F/z});
  const crowd=[];for(let i=0;i<320;i++)crowd.push([api.r()*W,api.r()*(HZ-16),['#3A4A66','#5B6B8A','#7A2E3B','#2E5B7A','#8A8F99','#4C3A66'][ri(6,api.r)]]);
  const zc=z=>({x:W*(z%3*2+1)/6,y:z<3?H*.27:H*.7});      // zones 0-2 high (left to right), 3-5 low
  let T=0,k=0,saves=0,st='wait',t0=0,runT=1,zone=0,pick=-1,start=null,gl={x:W/2,y:H*.86},msgT='';const log=[];
  const sx0=-1.6,sz0=15;   // striker's run-up starts here and ends at the ball on the spot
  const next=()=>{if(k>=N){api.finish({...fracR(api.lv,saves/N,10),txt:`${saves}/${N} saves`,html:rev(log)});return}
   st='run';t0=T;runT=.7+api.r()*1.1;zone=ri(6,api.r);pick=-1;api.top(`Shot <b>${k+1}</b>/${N} · ${saves} saved`);c.msg(`Shot ${k+1}…`)};
  const ballP=u=>{const sp=P(0,.11,11),e=zc(zone),z=11-9.8*u,per=(1/z-1/11)/(1/1.2-1/11),m=.45*u+.55*per;return{x:sp.x+(e.x-sp.x)*m,y:sp.y+(e.y-sp.y)*m,r:Math.min(W*.09,Math.max(4,.11*F/z*1.5))}};
  const resolve=()=>{const ok=pick===zone;if(ok)saves++;st='done';t0=T;c.msg(ok?'Saved! 🧤':pick<0?'Goal! Too slow.':'Goal! Wrong way.');
   const nm=['top left','top middle','top right','bottom left','bottom middle','bottom right'];log.push([`Shot ${k+1}: ${nm[zone]}${ok?' · saved':pick<0?' · too slow':` · you went ${nm[pick]}`}`,ok]);k++;api.after(next,1100)};
  c.cv.onpointerdown=e=>{e.preventDefault();if(st!=='fly'||pick>=0)return;const p=c.pt(e);pick=Math.min(2,Math.max(0,Math.floor(p.x/(W/3))))+(p.y<H*.5?0:3);resolve()};
  const striker=(x,z,ph,kick)=>{const b=P(x,0,z),h=1.8*b.k,w=h*.27,sw=kick?0:Math.sin(ph)*.6,hip=b.y-h*.47;
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(b.x,b.y,w,w*.25,0,0,7);ctx.fill();
   const leg=(o,a,lift)=>{ctx.strokeStyle='#E9B48A';ctx.lineWidth=w*.3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x+o,hip);ctx.lineTo(b.x+o+a*w*.3,b.y-h*.05-lift);ctx.stroke();ctx.fillStyle='#F2F2F2';ctx.fillRect(b.x+o+a*w*.3-w*.16,b.y-h*.2-lift,w*.32,h*.12);ctx.fillStyle='#14171F';ctx.beginPath();ctx.ellipse(b.x+o+a*w*.3,b.y-h*.04-lift,w*.22,w*.13,0,0,7);ctx.fill()};
   leg(-w*.25,sw,kick?0:Math.max(0,sw)*h*.08);leg(w*.25,-sw,kick?h*.2:Math.max(0,-sw)*h*.08);
   ctx.fillStyle='#F2F2F2';ctx.beginPath();ctx.roundRect(b.x-w*.55,hip-h*.06,w*1.1,h*.15,w*.1);ctx.fill();
   ctx.strokeStyle='#2E6BE0';ctx.lineWidth=w*.3;for(const o of[-1,1]){ctx.beginPath();ctx.moveTo(b.x+o*w*.55,hip-h*.3);ctx.lineTo(b.x+o*w*.8,hip-h*.12+o*sw*h*.04);ctx.stroke()}
   ctx.fillStyle='#2E6BE0';ctx.beginPath();ctx.roundRect(b.x-w*.55,hip-h*.36,w*1.1,h*.34,w*.18);ctx.fill();
   ctx.fillStyle='#E9B48A';ctx.beginPath();ctx.arc(b.x,hip-h*.45,w*.38,0,7);ctx.fill();ctx.fillStyle='#3A2516';ctx.beginPath();ctx.arc(b.x,hip-h*.5,w*.38,Math.PI*1.08,Math.PI*1.92);ctx.fill()};
  const glove=(x,y,s,flip)=>{ctx.save();ctx.translate(x,y);ctx.scale(flip?-1:1,1);ctx.fillStyle='#F5D547';ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-s*.45,-s*.6,s*.9,s*1.1,s*.3);ctx.fill();ctx.stroke();
   ctx.fillStyle='#14171F';ctx.fillRect(-s*.45,s*.3,s*.9,s*.25);ctx.fillStyle='#F5D547';ctx.beginPath();ctx.ellipse(-s*.5,-s*.05,s*.16,s*.3,.5,0,7);ctx.fill();ctx.stroke();ctx.restore()};
  c.loop(dt=>{T+=dt;const u=st==='fly'?(T-t0)/FLY:0;
   if(st==='fly'&&pick<0&&T-t0>FLY+.3)resolve();
   // stands, boards and pitch
   const sky=ctx.createLinearGradient(0,0,0,HZ);sky.addColorStop(0,'#0A0F1A');sky.addColorStop(1,'#17253D');ctx.fillStyle=sky;ctx.fillRect(0,0,W,HZ);
   for(const[x,y,col]of crowd){ctx.fillStyle=col;ctx.fillRect(x,y,3,3)}
   ctx.fillStyle='#0F2C63';ctx.fillRect(0,HZ-16,W,16);ctx.fillStyle='rgba(56,216,255,.5)';for(let x=8;x<W;x+=84)ctx.fillRect(x,HZ-11,54,6);
   for(let i=0;i<9;i++){const a=HZ+(H-HZ)*Math.pow(i/9,1.6),b=HZ+(H-HZ)*Math.pow((i+1)/9,1.6);ctx.fillStyle=i%2?'#23803F':'#1D7036';ctx.fillRect(0,a,W,b-a+1)}
   // box markings: 18-yard box, 6-yard box and the spot
   ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;const ln=(pts)=>{ctx.beginPath();pts.forEach(([x,z],i)=>{const p=P(x,0,z);i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)});ctx.stroke()};
   ln([[-20.2,1],[-20.2,16.5],[20.2,16.5],[20.2,1]]);ln([[-9.2,1],[-9.2,5.5],[9.2,5.5],[9.2,1]]);
   const spot=P(0,0,11);ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(spot.x,spot.y,4,1.6,0,0,7);ctx.fill();
   // striker: runs up to the ball, then strikes it
   const rr=st==='run'?Math.min(1,(T-t0)/runT):1,sxp=sx0+(-.55-sx0)*rr,szp=sz0+(11.4-sz0)*rr;striker(sxp,szp,T*14,st!=='run'&&st!=='wait');
   if(st==='run'&&rr>=1){st='fly';t0=T;c.msg('')}
   // goal frame from inside: posts at the edges, bar along the top, and the six zones
   ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(W/3,10);ctx.lineTo(W/3,H);ctx.moveTo(W*2/3,10);ctx.lineTo(W*2/3,H);ctx.moveTo(0,H*.5);ctx.lineTo(W,H*.5);ctx.stroke();ctx.setLineDash([]);
   ctx.fillStyle='#EDEFF2';ctx.fillRect(0,0,W,9);ctx.fillRect(0,0,9,H);ctx.fillRect(W-9,0,9,H);ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(9,9,W-18,3);
   if(st==='done'){const e=zc(zone),q=zc(pick<0?zone:pick);ctx.fillStyle=pick===zone?'rgba(61,190,107,.25)':'rgba(255,90,90,.22)';ctx.fillRect(e.x-W/6,e.y<H*.5?9:H*.5,W/3,e.y<H*.5?H*.5-9:H*.5)}
   // ball: on the spot, then flying at you (it grows as it comes)
   let b=null;if(st==='wait'||st==='run')b={x:spot.x,y:spot.y-.11*spot.k*1.5,r:Math.max(4,.11*spot.k*1.5)};else if(st==='fly')b=ballP(Math.min(1,u));else if(st==='done')b=pick===zone?null:ballP(1);
   // gloves: wait low in the middle, then dive to the zone you tap
   const tg=pick>=0?zc(pick):{x:W/2,y:H*.86};gl.x+=(tg.x-gl.x)*Math.min(1,dt*18);gl.y+=(tg.y-gl.y)*Math.min(1,dt*18);
   if(b&&st!=='done')ballAt(ctx,b.x,b.y,b.r);
   const gs=Math.min(W,H)*.09;glove(gl.x-gs*.6,gl.y,gs,false);glove(gl.x+gs*.6,gl.y,gs,true);
   if(st==='done'&&pick===zone)ballAt(ctx,gl.x,gl.y-gs*.2,gs*.7);if(b&&st==='done')ballAt(ctx,b.x,b.y,b.r)});
  api.after(next,500)}},
react:{ic:'⏱️',name:'Off the Mark',d:"Wait for the whistle, then tap as fast as you can. Tap early and it's a false start. 3 starts.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'React in under 500 ms.',medium:'React in under 350 ms.',hard:'React in under 200 ms.'},
 run(api){const lim={easy:500,medium:350,hard:200}[api.lv];let k=0,score=0,state='idle',t0=0,tok=0;const log=[];
  api.el.innerHTML=`<button class="react" id="rb">Get ready…</button><div class="msg" id="rm"></div><p class="sub" style="text-align:center">Tap the box, or press Space.</p>`;
  const rb=$('#rb');
  const round=()=>{state='wait';const my=++tok;rb.className='react';rb.textContent='Wait for the whistle…';api.top(`Start <b>${k+1}</b>/3 · ${score} quick`);
   api.after(()=>{if(state!=='wait'||my!==tok)return;state='go';t0=performance.now();rb.className='react go';rb.textContent='GO! 📣'},1200+api.r()*2200)};
  const next=()=>{k++;api.top(`Start <b>${Math.min(k+1,3)}</b>/3 · ${score} quick`);api.after(()=>{$('#rm').textContent='';if(k>=3)return api.finish({...fracR(api.lv,score/3,10),txt:`${score}/3 starts under ${lim} ms`,html:rev(log)});round()},1300)};
  const tap=()=>{if(state==='wait'){state='done';tok++;rb.className='react bad';rb.textContent='False start!';$('#rm').textContent='Wait for the whistle';log.push([`Start ${k+1}: false start`,0]);next()}
   else if(state==='go'){state='done';const ms=Math.round(performance.now()-t0),ok=ms<=lim;if(ok)score++;rb.className='react '+(ok?'ok':'bad');rb.textContent=`${ms} ms`;$('#rm').textContent=ok?'Rapid! ⚡':`Need under ${lim} ms`;log.push([`Start ${k+1}: ${ms} ms`,ok]);next()}};
  rb.onpointerdown=e=>{e.preventDefault();tap()};api.key(e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tap()}});
  api.after(round,400)}}
,
sprint:{ic:'👟',name:'Tap Sprint',d:'A loose ball, and a defender racing you for it. Tap as fast as you can: every tap drives your player closer. Get there first, within 5 seconds.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'25 taps to reach the ball in 5 seconds.',medium:'32 taps to reach the ball in 5 seconds.',hard:'40 taps to reach the ball in 5 seconds.'},
 run(api){const target={easy:25,medium:32,hard:40}[api.lv],TIME=5,D=30,CB=5.6,CH=2.6;
  const c=cvSetup(api,`<button class="tapbtn" id="tb2" style="margin-top:12px">TAP!<small id="sn">0 / ${target}</small></button><p class="sub" style="text-align:center;margin-top:8px">Tap the button or press Space · the clock starts on your first tap</p>`),ctx=c.ctx,W=c.W,H=c.H;
  const HZ=H*.36,F=W*.95;   // horizon and focal length
  const crowd=[];for(let i=0;i<300;i++)crowd.push([api.r()*W,api.r()*(HZ-14),['#3A4A66','#5B6B8A','#7A2E3B','#2E5B7A','#8A8F99','#4C3A66'][ri(6,api.r)]]);
  let n=0,s=0,t0=0,T=0,over=false,stride=0,lastTap=-9;
  const P=(x,y,z)=>({x:W/2+x*F/z,y:HZ+(CH-y)*F/z,k:F/z});      // world (x right, y up, z ahead of the camera) to screen
  const left=()=>t0?Math.max(0,TIME-(T-t0)):TIME;
  const rivalS=()=>t0?Math.min(D,(T-t0)/TIME*D):0;
  const finish=(won)=>{over=true;c.msg(won?`First to the ball in ${(T-t0).toFixed(2)} s! 🏆`:n>=target?'Just beaten to it!':`${target-n} taps short. The defender got there first`);
   api.after(()=>api.finish({...fracR(api.lv,Math.min(1,n/target),10),txt:`${n} taps (target ${target})${won?` · reached the ball in ${(T-t0).toFixed(2)} s`:''}`}),1100)};
  const tap=()=>{if(over)return;if(!t0){t0=T;c.msg('')}n++;lastTap=T;$('#sn').textContent=`${n} / ${target}`;api.top(`<b>${n}</b> / ${target} taps`);if(n>=target)finish(true)};
  // a player seen from behind (us) or from the side-back (the defender): legs swing with the stride
  const runner=(x,z,kit,num,ph,back)=>{const b=P(x,0,z),k=b.k,h=1.8*k,w=h*.27,sw=Math.sin(ph)*.5;
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(b.x,b.y,w*.9,w*.22,0,0,7);ctx.fill();
   const hip=b.y-h*.47,leg=(o,a)=>{ctx.strokeStyle='#E9B48A';ctx.lineWidth=w*.28;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x+o,hip);const kx=b.x+o,ky=hip+h*.22+a*h*.04;ctx.lineTo(kx,ky);ctx.lineTo(kx+o*.2,b.y-h*.04-Math.max(0,a)*h*.1);ctx.stroke();
    ctx.fillStyle='#14171F';ctx.beginPath();ctx.ellipse(kx+o*.2,b.y-h*.03-Math.max(0,a)*h*.1,w*.2,w*.12,0,0,7);ctx.fill();ctx.fillStyle='#F2F2F2';ctx.fillRect(kx-w*.15+o*.2,ky+h*.02,w*.3,h*.1)};
   leg(-w*.25,sw);leg(w*.25,-sw);
   ctx.fillStyle='#14171F';ctx.beginPath();ctx.roundRect(b.x-w*.55,hip-h*.06,w*1.1,h*.15,w*.1);ctx.fill();
   const arm=(o,a)=>{ctx.strokeStyle=kit;ctx.lineWidth=w*.3;ctx.beginPath();ctx.moveTo(b.x+o,hip-h*.3);ctx.lineTo(b.x+o*1.25,hip-h*.17-a*h*.06);ctx.stroke();ctx.strokeStyle='#E9B48A';ctx.lineWidth=w*.24;ctx.beginPath();ctx.moveTo(b.x+o*1.25,hip-h*.17-a*h*.06);ctx.lineTo(b.x+o*1.2,hip-h*.06-a*h*.12);ctx.stroke()};
   arm(-w*.55,-sw);arm(w*.55,sw);
   ctx.fillStyle=kit;ctx.beginPath();ctx.roundRect(b.x-w*.55,hip-h*.36,w*1.1,h*.34,w*.18);ctx.fill();
   if(back){ctx.fillStyle='#fff';ctx.font=`900 ${Math.round(h*.16)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(num),b.x,hip-h*.2)}
   ctx.fillStyle='#E9B48A';ctx.beginPath();ctx.arc(b.x,hip-h*.45,w*.38,0,7);ctx.fill();ctx.fillStyle='#3A2516';ctx.beginPath();ctx.arc(b.x,hip-h*.47,w*.38,back?0:Math.PI,back?7:Math.PI*2);ctx.fill()};
  c.loop(dt=>{T+=dt;
   if(t0&&!over&&left()<=0)finish(false);
   const goal=n/target*D;s+=(goal-s)*Math.min(1,dt*12);stride+=dt*(T-lastTap<.35?14:2);
   // stands and pitch
   const sky=ctx.createLinearGradient(0,0,0,HZ);sky.addColorStop(0,'#0A0F1A');sky.addColorStop(1,'#17253D');ctx.fillStyle=sky;ctx.fillRect(0,0,W,HZ);
   for(const[x,y,col]of crowd){ctx.fillStyle=col;ctx.fillRect(x,y,3,3)}
   ctx.fillStyle='#0F2C63';ctx.fillRect(0,HZ-14,W,14);ctx.fillStyle='rgba(56,216,255,.5)';for(let x=8;x<W;x+=80)ctx.fillRect(x,HZ-10,50,6);
   ctx.fillStyle='#1D7036';ctx.fillRect(0,HZ,W,H-HZ);
   const z0=CB*.5;for(let k=Math.floor((s-CB)/3)-1;k<Math.ceil((s+200)/3);k++){if(k%2)continue;const za=Math.max(z0,k*3-s+CB),zb=k*3+3-s+CB;if(zb<=za)continue;const ya=P(0,0,za).y,yb=P(0,0,zb).y;ctx.fillStyle='#23803F';ctx.fillRect(0,yb,W,ya-yb+1)}
   // touchline-style lane markings either side, running to the ball
   ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;for(const x of[-4.2,4.2]){const a=P(x,0,z0),b=P(x,0,300);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
   // distance marks every 5 m
   for(let m=5;m<D;m+=5){const z=m-s+CB;if(z<z0)continue;const a=P(-4.2,0,z),b=P(4.2,0,z);ctx.strokeStyle='rgba(255,255,255,.18)';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
   // ball, then the rival and our player, far to near
   const zb=D-s+CB+.6,bp=P(0,.11,zb);
   const rz=rivalS()-s+CB,rx=2.6-Math.min(1,rivalS()/D)*2.1;
   const draws=[[zb,()=>{ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(bp.x,P(0,0,zb).y,Math.max(3,.14*bp.k),Math.max(1,.04*bp.k),0,0,7);ctx.fill();ballAt(ctx,bp.x,bp.y,Math.max(4,.11*bp.k*2.2))}],
    [CB,()=>runner(-.55,CB,'#E0353B',9,stride,true)]];
   if(rz>z0*1.2)draws.push([rz,()=>runner(rx,rz,'#2E6BE0',4,stride*.9+(t0?T*13:0),true)]);
   draws.sort((a,b)=>b[0]-a[0]).forEach(d=>d[1]());
   // clock and distance
   ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.roundRect(W/2-58,10,116,46,6);ctx.fill();
   ctx.fillStyle=left()<1.5&&t0?'#FF6B6B':'#fff';ctx.font='900 24px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(left().toFixed(1),W/2,28);
   ctx.fillStyle='#C9D3DD';ctx.font='700 11px system-ui,sans-serif';ctx.fillText(`${Math.max(0,D-s).toFixed(0)} m to the ball`,W/2,47);
   // race bar: you (red) and the defender (blue) heading for the ball
   const bx=W*.12,bw=W*.76,by=H-14;ctx.fillStyle='rgba(0,0,0,.45)';ctx.beginPath();ctx.roundRect(bx-10,by-9,bw+20,18,9);ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(bx,by-1,bw,2);
   ballAt(ctx,bx+bw,by,5);for(const[v,col]of[[rivalS(),'#2E6BE0'],[s,'#E0353B']]){ctx.fillStyle=col;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(bx+bw*Math.min(1,v/D),by,5.5,0,7);ctx.fill();ctx.stroke()}});
  $('#tb2').onpointerdown=e=>{e.preventDefault();tap()};api.key(e=>{if(e.key===' '&&!e.repeat){e.preventDefault();tap()}});
  c.msg('Tap to start sprinting');api.top(`<b>0</b> / ${target} taps`)}}
,
cones:{ic:'🟠',name:'Cone Drill',d:'Tap each cone as it lights up. Reach the target inside 10 seconds.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Target: 12 cones.',medium:'Target: 16 cones.',hard:'Target: 20 cones. A wrong tap costs a cone.'},
 run(api){const target={easy:12,medium:16,hard:20}[api.lv];let hits=0,lit=-1,t0=0,over=false,tm=0;
  api.el.innerHTML=`<div class="clock" id="cc">10.0</div><div class="msg" id="cmg">Tap the lit cone to start</div><div class="cones">${[...Array(9)].map((_,k)=>`<button data-c="${k}" aria-label="Cone ${k+1}">▲</button>`).join('')}</div>`;
  const bs=[...api.el.querySelectorAll('[data-c]')];const light=()=>{let n;do n=ri(9,api.r);while(n===lit);lit=n;bs.forEach((b,k)=>b.classList.toggle('lit',k===lit))};
  const end=()=>{over=true;clearInterval(tm);bs.forEach(b=>b.classList.remove('lit'));$('#cmg').textContent=hits>=target?`Target reached in ${((performance.now()-t0)/1000).toFixed(1)} s! ⚡`:`${target-hits} short of the target`;api.after(()=>api.finish({...fracR(api.lv,hits/target,10),txt:`${hits} cones (target ${target})`}),900)};
  bs.forEach((b,k)=>b.onpointerdown=e=>{e.preventDefault();if(over)return;if(k===lit){if(!t0){t0=performance.now();$('#cmg').textContent='Keep going!';tm=api.every(()=>{const left=Math.max(0,1e4-(performance.now()-t0));$('#cc').textContent=(left/1000).toFixed(1);if(left<=0&&!over)end()},50)}hits++;if(hits>=target){api.top(`<b>${hits}</b> / ${target} cones`);$('#cc').textContent=(Math.max(0,1e4-(performance.now()-t0))/1000).toFixed(1);return end()}light()}
   else if(t0&&api.lv==='hard'){hits=Math.max(0,hits-1);b.classList.add('miss');setTimeout(()=>b.classList.remove('miss'),200)}api.top(`<b>${hits}</b> / ${target} cones`)});
  light();api.top(`<b>0</b> / ${target} cones`)}}
,
tackle:{ic:'💪',name:'Shoulder to Shoulder',d:"You and the striker are chasing the same ball. Hold PUSH to lean into him and keep your pressure inside the green zone as he shifts his weight. Stay in it long enough to win the ball; go in too hard and it's a foul. 3 duels.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Wide zone that moves slowly. 6 seconds a duel.',medium:'Narrower zone; he shifts his weight more. 5.5 seconds.',hard:'Narrow zone with sudden surges. 5 seconds.'},
 run(api){const L={easy:{bw:.3,dr:.5,sg:0,time:6},medium:{bw:.23,dr:.75,sg:.6,time:5.5},hard:{bw:.18,dr:1,sg:1,time:5}}[api.lv],NEED=2,N=3,FOUL=.13;
  const c=cvSetup(api,'<button class="tapbtn" id="pb" style="margin-top:12px">PUSH<small>hold it · or hold Space</small></button>'),ctx=c.ctx,W=c.W,H=c.H;
  const HZ=H*.34,F=W*.95,CH=2.6,stand=crowdStrip(api.r,W,HZ),P=(x,y,z)=>({x:W/2+x*F/z,y:HZ+(CH-y)*F/z,k:F/z});
  let T=0,k=0,wins=0,st='wait',t0=0,p=.15,f=0,hold=false,ph=[0,0,0,1],band=.5,stride=0,run=0;const log=[];
  // where he wants the pressure: a slow drift, plus sudden surges on the harder levels
  const zone=t=>{let v=.52+Math.sin(t*L.dr*1.3+ph[0])*.16+Math.sin(t*L.dr*2.9+ph[1])*.08;if(L.sg)v+=Math.pow(Math.max(0,Math.sin(t*1.7+ph[2])),10)*.22*L.sg*ph[3];return Math.min(.8,Math.max(.24,v))};
  const next=()=>{if(k>=N){api.finish({...fracR(api.lv,wins/N,10),txt:`${wins}/${N} duels won`,html:rev(log)});return}
   ph=[api.r()*7,api.r()*7,api.r()*7,api.r()<.5?-1:1];st='go';t0=T;p=.15;f=0;c.msg(`Duel ${k+1}: hold PUSH`);api.top(`Duel <b>${k+1}</b>/${N} · ${wins} won`)};
  const end=(won,why)=>{st='done';if(won)wins++;log.push([`Duel ${k+1}: ${why}`,won]);c.msg(why);k++;api.after(next,1300)};
  const pb=$('#pb');pb.onpointerdown=e=>{e.preventDefault();hold=true};pb.onpointerup=pb.onpointercancel=pb.onpointerleave=()=>{hold=false};
  api.key(e=>{if(e.key===' '){e.preventDefault();hold=true}});
  const ku=e=>{if(!api.alive)return removeEventListener('keyup',ku);if(e.key===' ')hold=false};addEventListener('keyup',ku);
  c.loop(dt=>{T+=dt;const t=T-t0;
   if(st==='go'){p=Math.max(0,Math.min(1,p+(hold?.95:-.7)*dt));band=zone(t);const lo=band-L.bw/2,hi=band+L.bw/2;
    if(p>=lo&&p<=hi)f+=dt;else f=Math.max(0,f-dt*.6);
    if(p>hi+FOUL)end(false,'Foul! You went in too hard 🟨');else if(f>=NEED)end(true,'Ball won! 💪');else if(t>=L.time)end(false,'He held you off and got there first')}
   stride+=dt*(st==='go'?13:3);if(st==='go')run+=dt*7;
   // stands and pitch running towards you
   stand(ctx,0);ctx.fillStyle='#1D7036';ctx.fillRect(0,HZ,W,H-HZ);
   for(let m=Math.floor(run/3)*3-6;m<run+120;m+=3){if((m/3)%2)continue;const za=Math.max(2.8,m-run+5.6),zb=m+3-run+5.6;if(zb<=za)continue;const ya=P(0,0,za).y,yb=P(0,0,zb).y;ctx.fillStyle='#23803F';ctx.fillRect(0,yb,W,ya-yb+1)}
   const w=st==='done'&&k>0&&log[log.length-1][1]?1:Math.min(1,f/NEED),zb=5.6+Math.max(.8,(L.time-Math.min(t,L.time))*2.2+1);
   const bp=P(.2,.11,zb);ballAt(ctx,bp.x,bp.y,Math.max(4,.11*bp.k*2));
   // him (blue) and you (red), shoulder to shoulder; the one winning nudges the other wide
   const a=P(.42+w*.55,0,5.9),y=P(-.42+w*.3,0,5.6);
   backRunner(ctx,a.x,a.y,a.k,'#2E6BE0',9,stride+1.2,-.05-w*.12);backRunner(ctx,y.x,y.y,y.k,'#E0353B',4,stride,hold?.13:.03);
   // pressure gauge: green zone, red foul zone, your marker
   const gx=W-46,g0=H*.16,g1=H*.84,gy=v=>g1-(g1-g0)*v;ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.roundRect(gx-14,g0-26,40,g1-g0+44,8);ctx.fill();
   ctx.fillStyle='#2A2B30';ctx.fillRect(gx,g0,12,g1-g0);
   if(st!=='wait'){const lo=band-L.bw/2,hi=band+L.bw/2;ctx.fillStyle='rgba(239,68,68,.55)';ctx.fillRect(gx,g0,12,gy(Math.min(1,hi+FOUL))-g0);ctx.fillStyle='#22C55E';ctx.fillRect(gx,gy(hi),12,gy(lo)-gy(hi))}
   const inZ=p>=band-L.bw/2&&p<=band+L.bw/2;ctx.fillStyle=inZ?'#fff':'#FFC93C';ctx.fillRect(gx-6,gy(p)-2,24,4);
   ctx.fillStyle='#C9D3DD';ctx.font='800 9px system-ui,sans-serif';ctx.textAlign='center';ctx.fillText('PUSH',gx+6,g0-12);
   // ball-won meter and the clock
   const my=H-56;ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.roundRect(W/2-110,my,220,44,6);ctx.fill();ctx.fillStyle='#2A2B30';ctx.fillRect(W/2-96,my+26,192,8);ctx.fillStyle='#22C55E';ctx.fillRect(W/2-96,my+26,192*Math.min(1,f/NEED),8);
   ctx.fillStyle='#fff';ctx.font='800 12px system-ui,sans-serif';ctx.textAlign='left';ctx.fillText('WIN THE BALL',W/2-96,my+16);ctx.textAlign='right';ctx.fillText(st==='go'?Math.max(0,L.time-t).toFixed(1)+' s':'',W/2+96,my+16)});
  api.after(next,500)}},
mark:{ic:'🥾',name:'Slide Tackle',d:"A winger is running at your box, knocking the ball ahead with every touch. Time your slide for when the ball is away from his feet and inside your reach. Too early and he skips over you, too late and he's gone, and if the ball is still at his feet you take the man. 3 tackles.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Steady touches. Your reach and the loose ball are shown.',medium:'Quicker, and he keeps it closer. Only your reach is shown.',hard:'Fast, with short touches and changes of pace. Nothing shown.'},
 run(api){const L={easy:{v:5,tt:[.7,.7],lm:[2.6,2.6],loose:.9,reach:3,show:2},medium:{v:6.2,tt:[.5,.65],lm:[1.9,2.4],loose:1.05,reach:2.7,show:1},hard:{v:7.2,tt:[.35,.7],lm:[1.4,2.3],loose:1.15,reach:2.5,show:0}}[api.lv],N=3;
  const c=cvSetup(api,'<button class="go" id="slb" style="margin-top:10px">SLIDE IN</button><p class="sub" style="text-align:center;margin-top:8px">Tap the pitch, the button or press Space to go to ground.</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const TOP=Math.round(H*.1),S=Math.min(W/12,(H-TOP)/19),X=x=>W/2+x*S,Y=y=>TOP+(y+1.5)*S,stand=crowdStrip(api.r,W,TOP),R=Math.max(14,.9*S),rnd=(a,b)=>a+api.r()*(b-a);
  let T=0,k=0,won=0,st="wait",tt=0,ax=0,ay=0,tc=[],me={x:0,y:15.8},sl=null,bo=null,fall=0,skid=null,pops=[],dust=[],out='',card=0;const log=[];
  // his touches: each one pushes the ball out to l metres ahead and he runs back onto it
  const touch=t=>{if(!tc.length)return{q:{l:.35,d:1,v:1},p:0};let s=0;for(const q of tc){if(t<s+q.d)return{q,p:(t-s)/q.d};s+=q.d}return{q:tc[tc.length-1],p:.5}};
  const lead=(t=tt)=>{const{q,p}=touch(t);return .35+(q.l-.35)*Math.sin(Math.PI*p)};
  const ball=()=>({x:ax+.3,y:ay+lead()});
  const next=()=>{if(k>=N){api.finish({...fracR(api.lv,won/N,10),txt:`${won}/${N} clean tackles`,html:rev(log)});return}
   tc=[];for(let s=0;s<14;s++){const short=api.lv==='hard'&&api.r()<.3;tc.push({d:short?.3:rnd(...L.tt),l:short?.8:rnd(...L.lm),v:api.lv==='hard'?rnd(.8,1.2):1})}
   st='go';tt=0;ax=rnd(-2.5,2.5);ay=-1.5;me={x:ax*.4+rnd(-.8,.8),y:15.8};sl=null;bo=null;fall=0;skid=null;dust=[];out='';card=0;c.msg(`Tackle ${k+1}: wait for the loose touch`);api.top(`Tackle <b>${k+1}</b>/${N} · ${won} won`)};
  const done=o=>{out=o;st='done';const ok=o==='won';if(ok)won++;const why={won:'Clean tackle! Ball won 🥾',foul:'Foul! The ball was at his feet, you took the man',early:'Too early: he skipped over you',late:"Too late: he's gone past you"}[o];
   c.msg(why);log.push([`Tackle ${k+1}: ${why}`,ok]);const b=ball();pops.push({x:X(b.x),y:Y(b.y)-R*1.8,t:0,txt:{won:'Clean!',foul:'FOUL',early:'Skipped',late:'Beaten'}[o],bad:!ok});
   if(o==='won')bo={x:b.x,y:b.y,vx:(b.x<me.x?-1:1)*rnd(7,10),vy:rnd(-3,1)};if(o==='foul'){fall=.001;card=1}
   k++;api.after(next,1800)};
  const tackle=()=>{if(st!=='go')return;const b=ball(),dm=me.y-b.y,o=dm>L.reach?'early':lead()<L.loose?'foul':'won';
   // aim where the ball (or his feet, for a foul) will be when the slide lands
   const tf=.2,py=ay+L.v*tf+(o==='foul'?.2:lead(tt+tf)),px=o==='foul'?ax:ax+.3,vx=px-me.x,vy=py-me.y,len=Math.hypot(vx,vy)||1,m=Math.min(L.reach,Math.max(.6,len-.25));
   sl={t:0,from:{...me},to:{x:me.x+vx/len*m,y:me.y+vy/len*m},o,a:Math.atan2(vy,vx)};skid={...me};st='slide'};
  c.cv.onpointerdown=e=>{e.preventDefault();tackle()};$('#slb').onclick=tackle;api.key(e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();tackle()}});
  const legs=(x,y,ph,sc)=>{const f=Math.sin(ph);ctx.fillStyle='#14171F';for(const[s,o]of[[-1,f],[1,-f]]){ctx.beginPath();ctx.ellipse(x+s*R*.38,y+o*R*.95,R*.2,R*.28,0,0,7);ctx.fill()}};
  c.loop(dt=>{T+=dt;
   const run=(m=1)=>{const{q}=touch(tt);tt+=dt*m;ay+=L.v*q.v*dt*m};
   if(st==='go'){run();const b=ball();if(b.y>me.y-.1)done('late')}
   if(st==='slide'){run();sl.t+=dt;const u=Math.min(1,sl.t/.2),e=1-(1-u)*(1-u);me.x=sl.from.x+(sl.to.x-sl.from.x)*e;me.y=sl.from.y+(sl.to.y-sl.from.y)*e;
    if(api.r()<.7)dust.push({x:me.x+rnd(-.3,.3),y:me.y+rnd(-.3,.3),t:0});if(u>=1)done(sl.o)}
   if(st==='done'){if(out==='early'||out==='late')run();else if(out==='won')run(.45);if(fall)fall=Math.min(1,fall+dt*4)}
   // stands, grass, the edge of your box
   stand(ctx,0);stripes(ctx,W,TOP,H,9);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;const a5=Math.asin(5.5/9.15);
   ctx.beginPath();ctx.moveTo(X(-20),Y(17.2));ctx.lineTo(X(20),Y(17.2));ctx.stroke();
   ctx.beginPath();ctx.arc(X(0),Y(22.7),9.15*S,Math.PI+a5,2*Math.PI-a5);ctx.stroke();
   // the skid mark your slide leaves in the grass, and the turf it kicks up
   if(skid){ctx.save();ctx.strokeStyle='rgba(120,92,52,.55)';ctx.lineCap='round';ctx.lineWidth=R*.9;ctx.beginPath();ctx.moveTo(X(skid.x),Y(skid.y));ctx.lineTo(X(me.x),Y(me.y));ctx.stroke();ctx.restore()}
   dust=dust.filter(d=>(d.t+=dt)<.6);for(const d of dust){ctx.fillStyle=`rgba(150,120,70,${.5*(1-d.t/.6)})`;ctx.beginPath();ctx.arc(X(d.x),Y(d.y-d.t*.8),R*.18*(1+d.t*2),0,7);ctx.fill()}
   const b=ball();
   if(st==='go'&&L.show>=1){ctx.save();ctx.fillStyle='rgba(255,255,255,.07)';ctx.strokeStyle='rgba(255,255,255,.35)';ctx.setLineDash([5,5]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X(me.x),Y(me.y));ctx.arc(X(me.x),Y(me.y),L.reach*S,Math.PI*1.08,Math.PI*1.92);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
   if(st==='go'&&L.show>=2&&lead()>=L.loose){ctx.save();ctx.strokeStyle='#3DBE6B';ctx.lineWidth=3;ctx.shadowColor='#3DBE6B';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(X(b.x),Y(b.y),R*.75,0,7);ctx.stroke();ctx.restore()}
   // the winger: running feet, falls on a foul, hurdles your slide if you went too early
   const ph=tt*14,near=out==='early'&&Math.abs(ay-me.y)<1.6,sc=near?1.22:1;
   ctx.save();ctx.translate(X(ax),Y(ay));if(fall){ctx.rotate(fall*1.3);ctx.translate(fall*R*.6,fall*R*.4)}ctx.scale(sc,sc);if(!fall)legs(0,0,ph);if(near){ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(R*.5,R*.9,R*1.1,R*.5,0,0,7);ctx.fill()}topMan(ctx,0,0,R,"#2E6BE0","");ctx.restore();
   // you: standing, or sliding in feet first
   if(sl){const a=sl.a,ex=Math.min(1,sl.t/.12);ctx.save();ctx.translate(X(me.x),Y(me.y));ctx.rotate(a-Math.PI/2);ctx.lineCap='round';ctx.strokeStyle='#F4F6F8';ctx.lineWidth=R*.42;
    ctx.beginPath();ctx.moveTo(-R*.25,0);ctx.lineTo(-R*.35,R*1.75*ex);ctx.moveTo(R*.25,0);ctx.lineTo(R*.15,R*1.2*ex);ctx.stroke();ctx.fillStyle='#14171F';ctx.beginPath();ctx.ellipse(-R*.35,R*1.8*ex,R*.24,R*.32,0,0,7);ctx.ellipse(R*.15,R*1.25*ex,R*.22,R*.3,0,0,7);ctx.fill();
    topMan(ctx,0,0,R,'#E0353B','');ctx.restore()}
   else{legs(X(me.x),Y(me.y),0);topMan(ctx,X(me.x),Y(me.y),R,'#E0353B','5')}
   if(bo){bo.x+=bo.vx*dt;bo.y+=bo.vy*dt;bo.vx*=1-dt*1.2;bo.vy*=1-dt*1.2;ballAt(ctx,X(bo.x),Y(bo.y),R*.5)}else if(!fall)ballAt(ctx,X(b.x),Y(b.y),R*.5);else ballAt(ctx,X(ax+.8),Y(ay+1.1),R*.5);
   if(card){card+=dt;const x=W/2,y=TOP+50+Math.max(0,1-card*4)*-20;ctx.save();ctx.globalAlpha=Math.min(1,card*4);ctx.fillStyle='#FFD400';ctx.strokeStyle='#000';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-12,y,24,34,3);ctx.fill();ctx.stroke();ctx.restore()}
   pops=popText(ctx,pops,dt)});
  if(PRACTICE_ON)window.__slide={lead,L,me:()=>me,ball,tackle};
  api.after(next,500)}},
jockey:{ic:'🚩',name:'Hold the Line',d:"Your back four against two strikers waiting to run in behind. Watch the midfielder on the ball: step up just before he plays the pass and the runners are caught offside. Too early and they check their runs; too late and they're through. 3 attacks.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Long wind-up before the pass. Step up in the last second.',medium:'Shorter wind-up and the odd fake. Step up in the last 0.7 s.',hard:'Quick pass, fakes. Step up in the last 0.5 s.'},
 run(api){const L={easy:{tell:1,win:1,fake:0},medium:{tell:.75,win:.7,fake:.35},hard:{tell:.55,win:.5,fake:.75}}[api.lv],N=3;
  const c=cvSetup(api,'<button class="tapbtn" id="hb" style="margin-top:12px">STEP UP<small>tap · or Space</small></button>'),ctx=c.ctx,W=c.W,H=c.H;
  const BOT=Math.round(H*.11),S=(H-BOT-8)/44,X=x=>W/2+x*S,Y=y=>H-BOT-y*S,stand=crowdStrip(api.r,W,BOT),HW=W/2/S;
  const rnd=(a,b)=>a+api.r()*(b-a);
  let T=0,k=0,wins=0,st='wait',t0=0,tp=0,tf=-9,ts=-1,line=27,att=[],out='',pass=null,pops=[],flag=0;const log=[];
  const next=()=>{if(k>=N){api.finish({...fracR(api.lv,wins/N,10),txt:`${wins}/${N} caught offside`,html:rev(log)});return}
   st='go';t0=T;tp=rnd(2.4,4.2);tf=L.fake&&api.r()<L.fake&&tp>2.6?rnd(.8,tp-L.tell-.9):-9;ts=-1;line=27;flag=0;pass=null;
   att=[{x:rnd(-HW*.6,-3),y:27.4,ph:api.r()*7},{x:rnd(3,HW*.6),y:27.4,ph:api.r()*7}];c.msg(`Attack ${k+1}: watch the passer`);api.top(`Attack <b>${k+1}</b>/${N} · ${wins} offside`)};
  const end=(ok,why)=>{st='done';if(ok)wins++;log.push([`Attack ${k+1}: ${why}`,ok]);c.msg(why);k++;api.after(next,1500)};
  const step=()=>{if(st!=='go'||ts>=0)return;ts=T-t0};
  $('#hb').onpointerdown=e=>{e.preventDefault();step()};c.cv.onpointerdown=e=>{e.preventDefault();step()};api.key(e=>{if(e.key===' '&&!e.repeat){e.preventDefault();step()}});
  c.loop(dt=>{T+=dt;const t=T-t0;
   if(st==='go'){
    // your line steps up 3 m; strikers who see it coming early drop back level
    const stepped=ts>=0,early=stepped?tp-ts:0;line+=((stepped?30.5:27)-line)*Math.min(1,dt*10);
    for(const a of att){a.x+=Math.sin(T*1.3+a.ph)*dt*.8;const want=stepped&&early>L.win?line+.4:27.4;a.y+=(want-a.y)*Math.min(1,dt*(early>L.win?6:2))}
    if(t>=tp){const ok=stepped&&early<=L.win&&early>=-.04;pass={t:0,ok};st='pass';flag=ok?1:0;
     if(ok)pops.push({x:W/2,y:Y(line)-20,t:0,txt:'Offside! 🚩'})}}
   if(st==='pass'){pass.t+=dt;for(const a of att){a.y-=dt*7.5}if(pass.t>1.1){const early=ts>=0?tp-ts:0;end(pass.ok,pass.ok?'Offside! Flag up 🚩':ts<0||early<-.04?"Too late: he's through on goal":'Too early: they checked their runs')}}
   // stands below, pitch, our goal at the bottom
   stand(ctx,H-BOT,true);stripes(ctx,W,0,H-BOT,10);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0));ctx.rect(X(-20.16),Y(16.5),40.32*S,16.5*S);ctx.rect(X(-9.16),Y(5.5),18.32*S,5.5*S);ctx.stroke();
   ctx.beginPath();ctx.arc(X(0),Y(11),9.15*S,Math.PI+Math.asin(5.5/9.15),-Math.asin(5.5/9.15));ctx.stroke();topGoal(ctx,X(0),Y(0),3.66*S,Math.min(BOT*.7,1.6*S),true);
   // offside line
   ctx.setLineDash([8,7]);ctx.strokeStyle=flag?'#FFC93C':'rgba(255,255,255,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,Y(line));ctx.lineTo(W,Y(line));ctx.stroke();ctx.setLineDash([]);
   const R=Math.max(11,.95*S);for(const x of[-HW*.68,-HW*.24,HW*.24,HW*.68])topMan(ctx,X(x),Y(line),R,'#E0353B','');
   for(const a of att)topMan(ctx,X(a.x),Y(a.y),R,'#2E6BE0','');
   // the passer: a ring closes in as he winds up (fakes stop short)
   const px=0,py=41,wind=st==='go'?(t>=tp-L.tell?(t-(tp-L.tell))/L.tell:(tf>0&&t>=tf&&t<tf+L.tell*.7?(t-tf)/L.tell:0)):0;
   topMan(ctx,X(px),Y(py),R,'#2E6BE0','8');if(wind>0){ctx.strokeStyle='#FFC93C';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X(px),Y(py),R*(3.4-2.2*wind),0,7);ctx.stroke()}
   if(st==='pass'){const u=Math.min(1,pass.t/.6),tx=att[0].x*.4,ty=line-9;ballAt(ctx,X(px+(tx-px)*u),Y(py+(ty-py)*u),R*.5)}else ballAt(ctx,X(px),Y(py-1.1),R*.5);
   // assistant referee on the touchline
   const ax=W-14,ay=Y(line);ctx.fillStyle='#111';ctx.beginPath();ctx.arc(ax,ay,6,0,7);ctx.fill();ctx.strokeStyle='#ddd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax-(flag?2:10),ay-(flag?22:4));ctx.stroke();ctx.fillStyle=flag?'#FFC93C':'#E0353B';ctx.fillRect(ax-(flag?2:10)-8,ay-(flag?22:4)-6,8,6);
   pops=popText(ctx,pops,dt)});
  api.after(next,500)}},
header:{ic:'🦶',name:'Poke It Away',d:"One on one at the edge of your box. The striker shifts the ball from foot to foot and throws in step-overs. When he pushes the ball out away from his body, poke it away on that side. Go while it's still at his feet, or bite on a step-over, and he's past you. 3 duels.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Slow, and the ball stays out longer. No step-overs. The loose ball glows.',medium:'Quicker, with a few step-overs.',hard:'Quick, the ball is only out for a moment and lots of step-overs.'},
 run(api){const L={easy:{win:.65,gap:[.8,1.4],feint:0,sp:.85,adv:.5},medium:{win:.45,gap:[.6,1.2],feint:.35,sp:1.15,adv:.6},hard:{win:.32,gap:[.45,1],feint:.55,sp:1.45,adv:.7}}[api.lv],N=3;
  const c=cvSetup(api,'<div style="display:flex;gap:10px;margin-top:10px"><button class="go" id="pkl" style="flex:1">◀ Poke left</button><button class="go" id="pkr" style="flex:1">Poke right ▶</button></div><p class="sub" style="text-align:center;margin-top:8px">Or tap that side of the pitch, or use the arrow keys.</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const TOP=Math.round(H*.1),S=Math.min(W/8,(H-TOP)/10.5),X=x=>W/2+x*S,Y=y=>TOP+y*S,stand=crowdStrip(api.r,W,TOP),R=Math.max(18,.72*S),rnd=(a,b)=>a+api.r()*(b-a);
  let T=0,t=0,k=0,won=0,pushes=0,st="wait",ax=0,ay=0,bx=0,btx=0,act=null,na=0,me={x:0,y:8.4},pk=null,past=null,bo=null,lean=0,pops=[],out='';const log=[];
  const next=()=>{if(k>=N){api.finish({...fracR(api.lv,won/N,10),txt:`${won}/${N} duels won`,html:rev(log)});return}
   st='go';t=0;T=rnd(0,6);ay=3;bx=0;btx=0;act=null;pushes=0;na=rnd(.6,1.1);pk=null;past=null;bo=null;lean=0;out='';c.msg(`Duel ${k+1}: wait for him to show you the ball`);api.top(`Duel <b>${k+1}</b>/${N} · ${won} won`)};
  const done=o=>{out=o;st='done';const ok=o==='won';if(ok)won++;
   const why={won:'Poked away! Clean as a whistle 🦶',bite:'You bit on the step-over and he went the other way',wrong:'Wrong side: the ball was out on his other foot',early:'Too early: the ball was still at his feet',drive:'Too slow: he drove past you'}[o];
   c.msg(why);log.push([`Duel ${k+1}: ${why}`,ok]);pops.push({x:X(ax+bx),y:Y(ay)-R*1.6,t:0,txt:ok?'Won it!':'Beaten',bad:!ok});
   if(ok)bo={x:ax+bx,y:ay+.9,vx:Math.sign(bx)*rnd(5,7),vy:rnd(2,4)};else{const s=pk?-pk.s:(api.r()<.5?-1:1);past={s};act=null}
   k++;api.after(next,1800)};
  const poke=s=>{if(st!=='go')return;const ex=Math.abs(bx)>.8,o=ex&&Math.sign(bx)===s?'won':act&&act.k==='step'&&act.s===s?'bite':ex?'wrong':'early';
   pk={t:0,s,o,to:o==="won"?{x:ax+bx,y:ay+.9}:{x:ax+s*1.1,y:ay+1}};st='poke'};
  c.cv.onpointerdown=e=>{e.preventDefault();poke(c.pt(e).x<W/2?-1:1)};$('#pkl').onclick=()=>poke(-1);$('#pkr').onclick=()=>poke(1);
  api.key(e=>{if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();poke(-1)}if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();poke(1)}});
  const boot=(x,y,r)=>{ctx.fillStyle='#14171F';ctx.beginPath();ctx.ellipse(x,y,r*.85,r,0,0,7);ctx.fill()};
  const leg=(hx,hy,fx,fy,sock)=>{ctx.strokeStyle=sock;ctx.lineCap='round';ctx.lineWidth=R*.3;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(fx,fy);ctx.stroke();boot(fx,fy,R*.22)};
  c.loop(dt=>{T+=dt;
   if(st==='go'||st==='poke'){t+=dt;ax=Math.sin(T*.9*L.sp)*1.1;if(st==='go')ay+=L.adv*dt;me.x+=(ax*.75-me.x)*Math.min(1,dt*3);
    // what he does next: shift it, push it out (your chance) or a step-over (a trap)
    if(!act&&t>=na){const r=pushes||t<2?api.r():L.feint,s=api.r()<.5?-1:1;act=r<L.feint?{k:'step',s,t:0,d:.42/L.sp+.1}:r<L.feint+(1-L.feint)*.62?(pushes++,{k:"push",s,t:0,d:.15+L.win+.18}):{k:'shift',s,t:0,d:.3}}
    if(act){act.t+=dt;const u=Math.min(1,act.t/act.d);if(act.k==='push')btx=act.t<act.d-.18?act.s*1.15:0;if(act.k==='shift')btx=act.s*.3;
     lean=act.k==='shift'?0:act.s*.28*Math.sin(Math.PI*u);if(act.t>=act.d){act=null;lean=0;na=t+rnd(...L.gap)}}
    const v=9*L.sp*dt;bx+=Math.max(-v,Math.min(v,btx-bx));if(st==="go"&&ay>=me.y-2.2)done('drive')}
   if(st==='poke'){pk.t+=dt;if(pk.t>=.16)done(pk.o)}
   if(st==='done'){if(past){ax+=(me.x+past.s*1.9-ax)*Math.min(1,dt*5);ay+=6*dt;bx+=(past.s*.5-bx)*Math.min(1,dt*6)}if(pk)pk.t+=dt}
   // stands, grass, the edge of your box behind you
   stand(ctx,0);stripes(ctx,W,TOP,H,8);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;const a5=Math.asin(5.5/9.15);
   ctx.beginPath();ctx.moveTo(0,Y(9.7));ctx.lineTo(W,Y(9.7));ctx.stroke();ctx.beginPath();ctx.arc(X(0),Y(15.2),9.15*S,Math.PI+a5,2*Math.PI-a5);ctx.stroke();
   const bxw=ax+bx,byw=ay+.9,ex=Math.abs(bx)>.8;
   if(st==='go'&&api.lv==='easy'&&ex){ctx.save();ctx.strokeStyle='#3DBE6B';ctx.lineWidth=3;ctx.shadowColor='#3DBE6B';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(X(bxw),Y(byw),R*.7,0,7);ctx.stroke();ctx.restore()}
   // the striker, facing you: legs to the ball, leaning into his feints
   const cx=ax+lean,hy=Y(ay)+R*.2,BLUE='#F4F6F8';let fl={x:cx-.34,y:ay+.66},fr={x:cx+.34,y:ay+.66};
   if(Math.abs(bx)>.2){const f=bx<0?fl:fr;f.x=ax+bx*.62;f.y=ay+.72}
   if(act&&act.k==='step'){const u=Math.min(1,act.t/act.d),f=act.s<0?fl:fr,th=Math.PI*u;f.x=bxw+act.s*.42*-Math.cos(th);f.y=byw-.1-.45*Math.sin(th)}
   if(bo){bo.x+=bo.vx*dt;bo.y+=bo.vy*dt;bo.vx*=1-dt;bo.vy*=1-dt}
   ballAt(ctx,X(bo?bo.x:bxw),Y(bo?bo.y:byw),R*.42);
   leg(X(cx-.18),hy,X(fl.x),Y(fl.y),BLUE);leg(X(cx+.18),hy,X(fr.x),Y(fr.y),BLUE);topMan(ctx,X(cx),Y(ay),R,'#2E6BE0','');
   // you, facing up the pitch: the poke foot shoots out to the side you picked
   const mx=me.x+(pk?pk.s*.3*Math.min(1,pk.t/.1):0),my=me.y,mhy=Y(my)-R*.2,ext=pk?Math.min(1,pk.t/.12):0;
   for(const s of[-1,1]){const pf=pk&&pk.s===s,tx=pf?me.x+(pk.to.x-me.x)*ext+s*.1*(1-ext):mx+s*.32,ty=pf?my-.62+(pk.to.y-my+.62)*ext:my-.66;leg(X(mx+s*.18),mhy,X(tx),Y(ty),'#F4F6F8')}
   topMan(ctx,X(mx),Y(my),R,'#E0353B','4');
   pops=popText(ctx,pops,dt)});
  if(PRACTICE_ON)window.__poke={poke,state:()=>({bx,act,st})};
  api.after(next,500)}},
intercept:{ic:'🦵',name:'Clear Your Lines',d:"A cross is coming into your box. When the ball reaches your defender, swipe to clear it: away from goal and away from the strikers waiting for the second ball. A longer swipe clears it further. 3 crosses.",best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Slow crosses, 3 strikers, plenty of time.',medium:'Quicker crosses, 4 strikers.',hard:'Whipped crosses, 5 strikers, a short window.'},
 run(api){const L={easy:{ct:1.5,n:3,win:.6},medium:{ct:1.2,n:4,win:.45},hard:{ct:.95,n:5,win:.34}}[api.lv],N=3;
  const c=cvSetup(api,'<p class="sub" style="text-align:center;margin-top:10px">When the ring lights up, swipe from your defender in the direction you want to clear it. Longer swipe, longer clearance.</p>'),ctx=c.ctx,W=c.W,H=c.H;
  const BOT=Math.round(H*.11),S=(H-BOT)/30,X=x=>W/2+x*S,Y=y=>H-BOT-y*S,stand=crowdStrip(api.r,W,BOT),HW=W/2/S;
  const rnd=(a,b)=>a+api.r()*(b-a);
  let T=0,k=0,wins=0,st='wait',t0=0,me={x:0,y:9},cr=null,men=[],sw=null,cl=null,pops=[];const log=[];
  const next=()=>{if(k>=N){api.finish({...fracR(api.lv,wins/N,10),txt:`${wins}/${N} cleared`,html:rev(log)});return}
   st='go';t0=T;me={x:rnd(-4,4),y:rnd(8,10.5)};const side=api.r()<.5?-1:1;cr={x:side*(HW-1),y:rnd(14,22)};sw=null;cl=null;
   // strikers on the edge of the box waiting for the second ball (always some clear lanes)
   men=[];let tries=0;while(men.length<L.n&&tries++<200){const a=rnd(-150,-30)*Math.PI/180,d=rnd(9,17),m={x:me.x+Math.cos(a)*d,y:me.y-Math.sin(a)*d};if(Math.abs(m.x)<HW-1.5&&m.y<29&&men.every(o=>Math.hypot(o.x-m.x,o.y-m.y)>5.5))men.push(m)}
   if(api.lv==='hard')men.push({x:me.x+(side>0?-1.6:1.6),y:me.y-1.4,near:1});
   c.msg(`Cross ${k+1}: get ready…`);api.top(`Cross <b>${k+1}</b>/${N} · ${wins} cleared`)};
  const end=(ok,why)=>{st='done';if(ok)wins++;log.push([`Cross ${k+1}: ${why}`,ok]);c.msg(why);pops.push({x:X(me.x),y:Y(me.y)-26,t:0,txt:ok?'Cleared!':'Danger!',bad:!ok});k++;api.after(next,1400)};
  const win=t=>t>=L.ct-L.win*.6&&t<=L.ct+L.win*.4;
  c.cv.onpointerdown=e=>{e.preventDefault();if(st!=='go')return;sw={a:c.pt(e)};try{c.cv.setPointerCapture(e.pointerId)}catch(_){}};
  c.cv.onpointerup=e=>{if(st!=='go'||!sw)return;const b=c.pt(e),t=T-t0,dx=b.x-sw.a.x,dy=b.y-sw.a.y,len=Math.hypot(dx,dy);sw=null;
   if(t<L.ct-L.win*.6)return end(false,'Too early: it went over your head');
   let ux=dx/(len||1),uy=-dy/(len||1);if(len<25){ux=0;uy=1}   // a tap is a weak header straight up
   const D=len<25?9:14+Math.min(1,len/(W*.4))*24,to={x:me.x+ux*D,y:me.y+uy*D};cl={t:0,to,D};
   if(uy<-.15)return(cl.out='own',st='clear');
   for(const m of men){const px=m.x-me.x,py=m.y-me.y,along=px*ux+py*uy,lat=Math.abs(px*uy-py*ux);if(along>1.2&&along<D+2.5&&lat<2.4){cl.to={x:m.x,y:m.y};cl.out='int';break}}
   cl.out=cl.out||'ok';st='clear'};
  c.loop(dt=>{T+=dt;const t=T-t0;
   if(st==='go'&&t>L.ct+L.win*.4)end(false,'Too late: the striker got there first');
   if(st==='clear'){cl.t+=dt;if(cl.t>=.55)end(cl.out==='ok',{ok:'Cleared to safety 🦵',int:'Cleared straight to a striker',own:'Towards your own goal!'}[cl.out])}
   // stands below, pitch, our box and goal at the bottom
   stand(ctx,H-BOT,true);stripes(ctx,W,0,H-BOT,9);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;
   ctx.beginPath();ctx.moveTo(0,Y(0));ctx.lineTo(W,Y(0));ctx.rect(X(-20.16),Y(16.5),40.32*S,16.5*S);ctx.rect(X(-9.16),Y(5.5),18.32*S,5.5*S);ctx.stroke();
   ctx.beginPath();ctx.arc(X(0),Y(11),9.15*S,Math.PI+Math.asin(5.5/9.15),-Math.asin(5.5/9.15));ctx.stroke();topGoal(ctx,X(0),Y(0),3.66*S,Math.min(BOT*.7,1.6*S),true);
   const R=Math.max(10,.75*S);topMan(ctx,X(0),Y(.8),R,'#F2C230','1');for(const m of men)topMan(ctx,X(m.x),Y(m.y),R,'#2E6BE0','');topMan(ctx,X(me.x),Y(me.y),R,'#E0353B','5');
   if(st==='go'&&win(t)){ctx.strokeStyle='#FFC93C';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X(me.x),Y(me.y),R*2.2,0,7);ctx.stroke()}
   // the cross: shadow along the ground, the ball above it by its height
   if(cr&&(st==="go"||st==="wait")){const u=st==="go"?Math.min(1.15,t/L.ct):0,gx=cr.x+(me.x-cr.x)*u,gy=cr.y+(me.y-cr.y)*u,h=Math.max(0,Math.sin(Math.PI*Math.min(1,u))*S*2.4);
    if(cr){ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X(gx),Y(gy),R*.5,R*.25,0,0,7);ctx.fill();ballAt(ctx,X(gx),Y(gy)-h,R*.5+h/S*1.2)}}
   if(st==='clear'||(st==='done'&&cl)){const u=Math.min(1,cl.t/.55),x=me.x+(cl.to.x-me.x)*u,y=me.y+(cl.to.y-me.y)*u,h=Math.sin(Math.PI*u)*S*2;ballAt(ctx,X(x),Y(y)-h,R*.5+h/S)}
   pops=popText(ctx,pops,dt)});
  api.after(next,500)}}
});

/* ---------- the 4 stats and today's training lineup ---------- */
const STATS=[['fin','FIN','Finishing','#F59E0B'],['vis','VIS','Vision','#2DD4BF'],['spd','SPD','Speed','#38BDF8'],['tkl','PHY','Physicality','#A78BFA']];
const POOL={fin:['bins','pen','keepy','freekick','weighted'],vis:['pass','scan','through','track','memory'],spd:['blitz','shot','react','sprint','cones'],tkl:['tackle','mark','intercept','jockey','header']};
const STATOF={};for(const k in POOL)POOL[k].forEach(id=>STATOF[id]=k);
const SN=Object.fromEntries(STATS.map(x=>[x[0],x]));
const GAIN={easy:.4,medium:.65,hard:.9},SET_BONUS=.1;
const SANI={fin:`<i class="sani" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2.5 21V5h19v16" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M2.5 9h19M2.5 13h19M2.5 17h19M7.2 5v16M12 5v16M16.8 5v16" stroke="currentColor" stroke-opacity=".35" stroke-width=".8"/><circle class="fnet" cx="18" cy="8" r="3.2" fill="none" stroke="currentColor" stroke-width="1.4"/><circle class="fb" cx="11" cy="21" r="2.7" fill="#fff" stroke="currentColor" stroke-width="1.2"/></svg></i>`,
 vis:`<i class="sani" aria-hidden="true"><svg viewBox="0 0 24 24"><g class="vlid"><path d="M1.5 12C5.5 5 18.5 5 22.5 12C18.5 19 5.5 19 1.5 12Z" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><g class="viris"><circle cx="12" cy="12" r="4.4" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="#0A0D13"/><circle cx="13.4" cy="10.6" r=".9" fill="#fff"/></g></g><path class="vray" d="M12 1.5v2.2M4.5 4.5l1.4 1.6M19.5 4.5l-1.4 1.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></i>`,
 spd:`<i class="sani" aria-hidden="true"><svg viewBox="0 0 24 24"><g class="slines"><path d="M1 7h6M0 12h5M2 17h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></g><path class="sbolt" d="M15.5 1.5L8.5 13h5l-2.5 9.5L20 9.5h-5.2l3.2-8z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/></svg></i>`,
 tkl:`<i class="sani" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 1.8l7.5 3v5.4c0 4.6-3.3 7.4-7.5 8.9-4.2-1.5-7.5-4.3-7.5-8.9V4.8z" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-opacity=".55" stroke-width="1.3"/><path class="tsw" d="M1.5 21.5Q8 14.5 15.5 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" pathLength="1"/><path class="tdust" d="M3 23.3h2.2M7 23.6h1.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/><circle class="tball" cx="18" cy="19" r="2.6" fill="#fff" stroke="currentColor" stroke-width="1.3"/></svg></i>`};
/* ---------- tile art (animated) ---------- */
const dayNum=d=>Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
function statGame(k,n){const c=Math.floor(n/5),i=((n%5)+5)%5,p=shuf(POOL[k],rng('pulse-'+k+'-'+c)),prev=shuf(POOL[k],rng('pulse-'+k+'-'+(c-1)))[4];if(p[0]===prev)[p[0],p[1]]=[p[1],p[0]];return p[i]}
const lineup=d=>STATS.map(x=>statGame(x[0],dayNum(d)));
const todayLineup=()=>lineup(new Date());
// next date (from today) that a game is in the lineup, as a short label
function nextInLineup(id){for(let o=0;o<12;o++){const d=new Date();d.setDate(d.getDate()+o);if(lineup(d).includes(id))return o===0?'Today':o===1?'Tomorrow':d.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}return 'Later'}
// stat values: everyone starts at 50. Each finished training game adds GAIN[level] × how well it went,
// and every day all four training games are finished adds SET_BONUS to every stat (max 99)
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const readDaily=id=>{try{return JSON.parse(localStorage.getItem('pulse-daily-'+id)||'{}')||{}}catch(e){return{}}};
// date → set of stats trained that day
function trainDays(){const by={};for(const k in POOL)for(const id of POOL[k]){const S=readDaily(id);for(const d in S)if(S[d])(by[d]=by[d]||new Set()).add(k)}return by}
const setDays=()=>{const by=trainDays();return Object.keys(by).filter(d=>by[d].size===4)};
const trainedToday=()=>[...(trainDays()[dayKey()]||[])];
function squadStats(){const st={fin:50,vis:50,spd:50,tkl:50};
  for(const k in POOL)for(const id of POOL[k]){const S=readDaily(id);for(const d in S)if(S[d]&&S[d].gain)st[k]+=S[d].gain}
  const sb=setDays().length*SET_BONUS;
  for(const k in st)st[k]=Math.min(99,Math.round((st[k]+sb)*100)/100);return st}
const fmtS=v=>String(Math.round(v*100)/100);
const statTag=k=>{const [sk,sa,,sc]=SN[k];return `<span class="stag" style="--sc:${sc}">${SANI[sk]}${sa}</span>`};

// hook every training game into the shared page runner
for(const k in POOL)POOL[k].forEach(id=>{const g=G[id],[,sa,sn,sc]=SN[k];
  TCOL[id]=[`color-mix(in srgb,${sc} 55%,#1A1B1F)`,'#1A1B1F'];
  ART[id]=`<span class="emo" style="--sc:${sc}">${g.ic}</span>`;
  HOWTO[id]=`<p>${esc(g.d)}</p><p>Trains <b style="color:${sc}">${sn} (${sa})</b>: up to +${GAIN.easy} on Easy, +${GAIN.medium} on Medium and +${GAIN.hard} on Hard, scaled by how well you do.</p>`;
  g.stat=k;
  g.tag=statTag(k);
  g.today=()=>todayLineup().includes(id);
  g.notToday=()=>`Not in today's training. Next in the lineup: ${nextInLineup(id)}.`;
  g.onDone=(rec,practice)=>{if(practice)return '';rec.stat=k;rec.gain=Math.round(GAIN[rec.lv]*rec.frac*100)/100;
    // finishing the fourth training game of the day earns the set bonus (the record is saved just after this)
    const full=trainedToday().filter(x=>x!==k).length===3,now=squadStats();
    return `<div class="note" style="border-left-color:${sc}">📈 <b>+${fmtS(rec.gain)} ${sa}</b> (${Math.round(rec.frac*100)}% of the ${LVN[rec.lv]} max +${GAIN[rec.lv]}) · ${sn} is now ${fmtS(Math.min(99,now[k]+rec.gain+(full?SET_BONUS:0)))}</div>`
      +(full?`<div class="note bonus-note">🎯 <b>Full training set!</b> All four stats trained today: <b>+${SET_BONUS} to every stat</b>.</div>`:'')};
});
