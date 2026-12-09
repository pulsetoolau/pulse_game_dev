/* Pick the Answer — data and game logic from Pulse Play. */
Object.assign(G,{
quiz:{ic:'❓',name:'Pick the Answer',d:'Answer as many football questions as you can before time runs out.',best:'+5 / 10 / 15 pts · 1–6 XP',
 lv:{easy:'Questions any football watcher can answer. 60 seconds, 3 answers to choose from.',medium:'For fans with decent football knowledge. 45 seconds, 4 answers.',hard:'For die-hard fans. 30 seconds, 4 answers. Wrong answers cost 3 seconds.'},
 run(api){const [secs,nOpt,pen]={easy:[60,3,0],medium:[45,4,0],hard:[30,4,3]}[api.lv],Q=shuf(QUIZ.filter(x=>x[3]==={easy:'e',medium:'m',hard:'h'}[api.lv]),api.r);let t=secs*1000,last=Date.now(),i=0,over=false,lock=false;const log=[];
  api.el.innerHTML=`<div class="clock" id="qc">${secs}</div><div class="qcard" id="qq" style="min-height:96px;display:grid;place-items:center"></div><div class="opts" id="qo"></div><div class="msg" id="qm"></div>`;
  const show=()=>{const [q,a,w]=Q[i%Q.length],o=shuf([a,...pickN(w,nOpt-1,api.r)],api.r);$('#qq').textContent=q;lock=false;
   $('#qo').innerHTML=o.map(x=>`<button class="opt" data-a="${esc(x)}">${esc(x)}</button>`).join('');api.top(`<b>${log.filter(l=>l[1]).length}</b> correct`);
   $('#qo').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(lock||over)return;lock=true;const ok=b.dataset.a===a;b.classList.add(ok?'ok':'no');if(!ok){$('#qo').querySelectorAll('.opt').forEach(x=>{if(x.dataset.a===a)x.classList.add('ok')});t-=pen*1000;$('#qm').textContent=pen?`−${pen} s`:'Not quite'}else $('#qm').textContent='Correct!';
    log.push([`${q} ${a}`,ok]);api.after(()=>{i++;if(!over)show()},ok?350:800)})};
  const tm=api.every(()=>{const n=Date.now();t-=n-last;last=n;const c=$('#qc');if(c){c.textContent=Math.max(0,Math.ceil(t/1000));c.classList.toggle('low',t<10000)}
   if(t<=0&&!over){over=true;clearInterval(tm);const c=log.filter(l=>l[1]).length;api.finish({...fracR(api.lv,c/10,10),txt:`${c} correct (10 = full marks)`,html:rev(log.map(([q,o])=>[q,o]))})}},100);
  show()}},
});
