/* Cloud Nine Café and Bar: page behaviour. No build step, no dependencies. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const CFG=window.C9_CONFIG, REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const SMALL=matchMedia('(max-width:820px)').matches;
const SAVE=(navigator.connection&&navigator.connection.saveData)||false;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const MOODS={day:'Daytime',golden:'Golden hour',night:'Night'};

/* ---------- Nepal time ---------- */
function nepalNow(){
  const p=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kathmandu',hour:'numeric',minute:'numeric',hour12:false}).formatToParts(new Date());
  const h=+p.find(x=>x.type==='hour').value%24, m=+p.find(x=>x.type==='minute').value;
  return {h,m,dec:h+m/60,text:new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kathmandu',hour:'numeric',minute:'2-digit'}).format(new Date())};
}
function moodForNow(){ const t=nepalNow().dec; if(t>=16.5&&t<18.5) return 'golden'; if(t>=5.5&&t<16.5) return 'day'; return 'night'; }

/* ---------- logo drawing ---------- */
const logoT=$('#logoT');
function logoSVG(){ return logoT.content.firstElementChild.cloneNode(true); }
function drawLogo(svg,delay=0,total=1){
  const S=(sel)=>$(sel,svg), ease='cubic-bezier(.65,0,.25,1)';
  const seq=[['.p-cloud',0,1100],['.p-nine',900,800],['.p-tail',1600,380],['.p-smile',1900,420]];
  seq.forEach(([sel,t0,d])=>{ const el=S(sel); el.style.strokeDasharray='1'; el.style.strokeDashoffset='1';
    if(REDUCE){el.style.strokeDashoffset='0';return;}
    el.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:d*total,delay:delay+t0*total,easing:ease,fill:'forwards'}); });
  const eye=S('.p-eye'), fk=S('.p-fork');
  eye.style.fill='var(--cream)'; fk.style.strokeDasharray='1'; fk.style.strokeDashoffset='1';
  eye.style.transformBox='fill-box'; eye.style.transformOrigin='center';
  if(REDUCE){fk.style.strokeDashoffset='0';return;}
  eye.animate([{transform:'scale(0)'},{transform:'scale(1.4)'},{transform:'scale(1)'}],{duration:450,delay:delay+2250*total,easing:'ease-out',fill:'backwards'});
  fk.querySelectorAll('path').forEach(p=>{p.style.strokeDasharray='1';p.style.strokeDashoffset='1';p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:500,delay:delay+2400*total,easing:ease,fill:'forwards'});});
  fk.style.strokeDashoffset='0';
}
function mountLogos(){
  const h=logoSVG(); $('#heroLogo').appendChild(h);
  const n=logoSVG(); n.querySelectorAll('path,circle').forEach(e=>{e.style.stroke='var(--cream)'}); $('#navLogo').appendChild(n);
  const f=logoSVG(); f.querySelectorAll('path,circle').forEach(e=>{e.style.stroke='var(--cream)'}); $('#footLogo').appendChild(f);
  [n,f].forEach(s=>{s.querySelectorAll('path').forEach(p=>{p.style.strokeDasharray='none'}); s.querySelector('.p-eye').style.fill='var(--cream)'; s.querySelector('.p-fork').style.stroke='var(--cream)'; s.querySelectorAll('.p-fork path').forEach(p=>p.style.strokeDasharray='none')});
  return h;
}

/* ---------- loader: mood-matched live sketch of the hero that blends in ---------- */
function runLoader(mood,onFinish,ready){
  const ld=$('#loader'), cv=$('#ldCanvas'), pct=$('#ldPct');
  const ldLogoWrap=$('#ldLogo'), ldTop=$('#ldTop'), ldWm=$('#ldWm'), ldH1=$('#ldH1'), ldSub=$('#ldSub'), ldCta=$('#ldCta'), ldMood=$('#ldMood');
  const ldPen=$('#ldPen'), ldPenNib=$('#ldPenNib');
  ld.dataset.mood=mood;
  if(ldMood){ $$('i',ldMood).forEach(i=>i.classList.toggle('act',i.dataset.m===mood)); }

  const PAPER={day:'#f7f6f1',golden:'#f8efe0',night:'#0c1422'};
  const POS={day:[0.62,0.50],golden:[0.70,0.50],night:[0.72,0.50]};
  const [posX,posY]=POS[mood]||[0.5,0.5];

  /* mount exact Cloud Nine logo stroke SVG into the loader mirror */
  const ldLogoSvg=logoSVG();
  ldLogoSvg.querySelectorAll('path,circle,line').forEach(el=>{ el.style.stroke='var(--ld-ink)'; });
  ldLogoWrap.innerHTML='';
  ldLogoWrap.appendChild(ldLogoSvg);

  let isReady=false, finished=false, sketchReady=false;
  ready.then(()=>{ isReady=true; });

  const sketchImg=new Image();
  sketchImg.decoding='async';
  sketchImg.src='media/sketch-'+mood+'-'+(SMALL?'1280':'2560')+'.webp';
  sketchImg.addEventListener('load',()=>{ sketchReady=true; },{once:true});
  sketchImg.addEventListener('error',()=>{ sketchReady=true; },{once:true});

  const ctx=cv.getContext('2d');
  const maskCv=document.createElement('canvas');
  const mctx=maskCv.getContext('2d');
  const bufCv=document.createElement('canvas');
  const bctx=bufCv.getContext('2d');

  let vw=0, vh=0, dpr=1, crop={sx:0,sy:0,sw:0,sh:0}, lastDrawn=0;

  /* precompute organic diagonal artist sweep path (back-and-forth across the whole screen) */
  function buildStrokes(w,h){
    const strokes=[];
    const diag=w+h;
    const step=Math.max(46,Math.min(92,diag/18));
    let idx=0;
    for(let d=-step*0.4; d<=diag+step*0.6; d+=step){
      const x0=Math.max(0,d-h), y0=d-x0;
      const x1=Math.min(w,d), y1=d-x1;
      const forward=idx%2===0;
      const ax=forward?x0:x1, ay=forward?y0:y1;
      const bx=forward?x1:x0, by=forward?y1:y0;
      const j=(Math.sin(idx*2.7)*0.18)*step;
      strokes.push({ax:ax+j,ay:ay-j,bx:bx-j,by:by+j,w:step*1.65});
      idx++;
    }
    return strokes;
  }
  let strokes=[];

  function sizeCanvas(){
    vw=Math.max(1,innerWidth); vh=Math.max(1,innerHeight);
    dpr=Math.min(devicePixelRatio||1,SMALL?1.75:2);
    const pw=Math.round(vw*dpr), ph=Math.round(vh*dpr);
    if(cv.width===pw&&cv.height===ph) return;
    cv.width=pw; cv.height=ph;
    maskCv.width=pw; maskCv.height=ph;
    bufCv.width=pw; bufCv.height=ph;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    mctx.setTransform(dpr,0,0,dpr,0,0);
    bctx.setTransform(dpr,0,0,dpr,0,0);
    strokes=buildStrokes(vw,vh);
    computeCrop();
    if(lastDrawn>0) drawProgress(lastDrawn,true);
  }

  function computeCrop(){
    if(!sketchImg.naturalWidth||!sketchImg.naturalHeight) return;
    const iw=sketchImg.naturalWidth, ih=sketchImg.naturalHeight;
    const ir=iw/ih, vr=vw/vh;
    let sw, sh, sx, sy;
    if(vr>ir){
      sw=iw; sh=iw/vr;
      sx=0; sy=(ih-sh)*posY;
    } else {
      sh=ih; sw=ih*vr;
      sx=(iw-sw)*posX; sy=0;
    }
    crop={sx,sy,sw,sh};
  }

  function drawStrokeSegment(c,s,t0,t1,alpha,widthMul){
    const x0=s.ax+(s.bx-s.ax)*t0, y0=s.ay+(s.by-s.ay)*t0;
    const x1=s.ax+(s.bx-s.ax)*t1, y1=s.ay+(s.by-s.ay)*t1;
    c.save();
    c.lineCap='round';
    c.lineJoin='round';
    c.globalAlpha=alpha;
    c.lineWidth=s.w*widthMul;
    c.strokeStyle='#000';
    c.beginPath();
    c.moveTo(x0,y0);
    c.lineTo(x1,y1);
    c.stroke();
    c.restore();
  }

  function drawProgress(p,force){
    if(p===lastDrawn&&!force) return;
    lastDrawn=p;
    ctx.fillStyle=PAPER[mood];
    ctx.fillRect(0,0,vw,vh);
    if(!sketchImg.naturalWidth||!crop.sw) return;

    /* build progressive ragged-brush mask in two passes: light lay-in then rich finish */
    mctx.clearRect(0,0,vw,vh);
    const n=strokes.length;
    if(n>0){
      const pass1=clamp(p/0.86);
      const total1=pass1*n;
      for(let i=0;i<n;i++){
        if(i>=total1) break;
        const frac=clamp(total1-i);
        drawStrokeSegment(mctx,strokes[i],0,frac,0.72,1.0);
        if(frac>0.12) drawStrokeSegment(mctx,strokes[i],0,clamp(frac*1.08),0.28,1.35);
      }
      if(p>0.28){
        const pass2=clamp((p-0.28)/0.72);
        const total2=pass2*n;
        for(let i=0;i<n;i++){
          if(i>=total2) break;
          const frac=clamp(total2-i);
          drawStrokeSegment(mctx,strokes[i],0,frac,0.85,1.28);
        }
      }
    }
    /* composite sketch image through the hand-drawn stroke mask */
    bctx.clearRect(0,0,vw,vh);
    bctx.globalCompositeOperation='source-over';
    bctx.drawImage(sketchImg,crop.sx,crop.sy,crop.sw,crop.sh,0,0,vw,vh);
    bctx.globalCompositeOperation='destination-in';
    bctx.drawImage(maskCv,0,0,vw,vh);
    bctx.globalCompositeOperation='source-over';

    /* subtle overall fade-in at the very tail so 100% leaves zero gaps */
    if(p>0.88){
      const tail=clamp((p-0.88)/0.12);
      ctx.save();
      ctx.globalAlpha=tail;
      ctx.drawImage(sketchImg,crop.sx,crop.sy,crop.sw,crop.sh,0,0,vw,vh);
      ctx.restore();
    }
    ctx.drawImage(bufCv,0,0,vw,vh);
    updatePen(p,n);
  }

  let penCurX=0, penCurY=0, penInit=false;
  function updatePen(p,n){
    if(!ldPen||REDUCE||n<=0||!sketchImg.naturalWidth) return;
    /* follow the active leading sweep stroke across the canvas */
    const usePass1=p<0.92;
    const total=usePass1?clamp(p/0.86)*n:clamp((p-0.28)/0.72)*n;
    const idx=Math.min(n-1,Math.max(0,Math.floor(total)));
    const frac=clamp(total-idx);
    const s=strokes[idx];
    const tx=s.ax+(s.bx-s.ax)*frac;
    const ty=s.ay+(s.by-s.ay)*frac;
    /* tiny hand-drawn zig-zag tremor perpendicular to the sweep */
    const dx=s.bx-s.ax, dy=s.by-s.ay, len=Math.hypot(dx,dy)||1;
    const nx=-dy/len, ny=dx/len;
    const wob=Math.sin(p*Math.PI*28)*Math.min(18,s.w*0.24);
    const goalX=clamp(tx+nx*wob,10,vw-10);
    const goalY=clamp(ty+ny*wob,10,vh-10);
    if(!penInit){ penInit=true; penCurX=goalX; penCurY=goalY; ldPen.classList.add('on'); if(ldPenNib) ldPenNib.classList.add('on'); }
    else { penCurX+=(goalX-penCurX)*0.34; penCurY+=(goalY-penCurY)*0.34; }
    const tilt=(idx%2===0?-5:6)+Math.sin(p*Math.PI*24)*3.5;
    ldPen.style.transform='translate3d('+penCurX.toFixed(1)+'px,'+penCurY.toFixed(1)+'px,0) rotate('+tilt.toFixed(1)+'deg)';
    if(ldPenNib){
      const sc=0.85+Math.abs(Math.sin(p*Math.PI*36))*0.45;
      ldPenNib.style.transform='translate3d('+penCurX.toFixed(1)+'px,'+penCurY.toFixed(1)+'px,0) translate(-50%,-50%) scale('+sc.toFixed(2)+')';
    }
  }

  let uiStage=0, logoStarted=false;
  function updateUI(p){
    if(p>=0.10&&!logoStarted){ logoStarted=true; drawLogo(ldLogoSvg,0,0.72); }
    if(p>=0.28&&uiStage<1){ uiStage=1; if(ldTop) ldTop.classList.add('on'); }
    if(p>=0.40&&uiStage<2){ uiStage=2; if(ldWm) ldWm.classList.add('on'); }
    if(p>=0.52&&uiStage<3){ uiStage=3; if(ldH1) ldH1.classList.add('on'); }
    if(p>=0.66&&uiStage<4){ uiStage=4; if(ldSub) ldSub.classList.add('on'); if(ldCta) ldCta.classList.add('on'); }
    if(p>=0.78&&uiStage<5){ uiStage=5; if(ldMood) ldMood.classList.add('on'); }
  }

  const onResize=()=>{ sizeCanvas(); computeCrop(); drawProgress(lastDrawn,true); };
  addEventListener('resize',onResize,{passive:true});
  addEventListener('orientationchange',onResize,{passive:true});
  sizeCanvas();

  function finish(){
    if(finished) return;
    finished=true;
    removeEventListener('resize',onResize);
    removeEventListener('orientationchange',onResize);
    pct.textContent='100%';
    drawProgress(1,true);
    updateUI(1);
    onFinish();
    /* lift the pencil cleanly off the page as the sketch finishes */
    if(ldPen&&!REDUCE){
      ldPen.classList.add('lift');
      ldPen.style.transform='translate3d('+(penCurX+70).toFixed(1)+'px,'+(penCurY+55).toFixed(1)+'px,0) rotate(14deg) scale(1.06)';
    }
    if(ldPenNib) ldPenNib.classList.remove('on');
    /* brief beat to admire the completed sketch, then softly blend into the real hero */
    setTimeout(()=>{
      ld.classList.add('blending');
      setTimeout(()=>{
        ld.classList.add('done');
        setTimeout(()=>{ ld.hidden=true; },1450);
      },REDUCE?80:320);
    },REDUCE?60:380);
  }

  if(REDUCE){
    sketchImg.addEventListener('load',()=>{ computeCrop(); drawProgress(1,true); finish(); },{once:true});
    setTimeout(finish,450);
    return;
  }

  const dur=3000;
  let elapsed=0, last=performance.now();
  function tick(now){
    if(finished) return;
    const dt=Math.min(64,now-last); last=now;
    /* pause gently near 92% only if the sketch/hero images are still downloading */
    const readyAll=isReady&&sketchReady;
    const cap=readyAll?1:0.92;
    if(sketchReady&&!crop.sw) computeCrop();
    elapsed=Math.min(dur*cap,elapsed+dt);
    const raw=clamp(elapsed/dur);
    /* smooth ease-in-out so the pencil accelerates gently and settles softly */
    const p=raw<0.5?2*raw*raw:1-Math.pow(-2*raw+2,2)/2;
    drawProgress(p,false);
    updateUI(p);
    pct.textContent=Math.round(p*100)+'%';
    if(readyAll&&raw>=0.999) return finish();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  /* safety fallback so the site can never hang */
  setTimeout(()=>{ isReady=true; sketchReady=true; },10000);
}

/* ---------- moods, videos, clouds ---------- */
let manual=null, activeMood=null;
const layers={}, loops={};
function buildHero(){
  const vs=$('#vstack');
  ['day','golden','night'].forEach(m=>{
    const d=document.createElement('div'); d.className='vlayer'; d.dataset.m=m;
    d.innerHTML='<picture><source media="(max-width:820px)" srcset="media/'+m+'-1280.webp"><img src="media/'+m+'-2560.webp" alt="" decoding="async"></picture>';
    vs.appendChild(d); layers[m]=d;
  });
  buildClouds(); stars.init();
}
function makeLoop(m){
  if(loops[m]||REDUCE||SAVE) return loops[m];
  const layer=layers[m], vids=[0,1].map(()=>{ const v=document.createElement('video'); v.muted=true; v.loop=false; v.playsInline=true; v.setAttribute('playsinline',''); v.preload='auto';
    v.src='media/'+(m==='golden'?'golden':m)+(SMALL?'-m':'')+'.mp4'; layer.appendChild(v); return v; });
  const L={vids,cur:0,swapping:false,raf:0,on:false};
  const FADE=0.9;
  function tick(){
    if(!L.on) return;
    const v=L.vids[L.cur];
    if(v.duration&&!L.swapping&&v.duration-v.currentTime<FADE+0.15){
      L.swapping=true; const nx=L.vids[1-L.cur]; try{nx.currentTime=0}catch(e){}
      nx.play().catch(()=>{}); nx.classList.add('show');
      setTimeout(()=>{ v.classList.remove('show'); v.pause(); L.cur=1-L.cur; L.swapping=false; },FADE*1000);
    }
    L.raf=requestAnimationFrame(tick);
  }
  vids[0].addEventListener('playing',()=>vids[0].classList.add('show'),{once:true});
  L.start=()=>{ L.on=true; const v=L.vids[L.cur]; v.play().then(()=>v.classList.add('show')).catch(()=>{}); cancelAnimationFrame(L.raf); L.raf=requestAnimationFrame(tick); };
  L.stop=()=>{ L.on=false; cancelAnimationFrame(L.raf); setTimeout(()=>{ if(!L.on) L.vids.forEach(v=>v.pause()); },1700); };
  return loops[m]=L;
}
function setMood(m,isManual){
  if(isManual) manual=m;
  if(m===activeMood) return updateLabel();
  const prev=activeMood; activeMood=m; document.body.dataset.mood=m; applyCopy(m,!prev);
  Object.entries(layers).forEach(([k,el])=>el.classList.toggle('on',k===m));
  if(prev&&loops[prev]) loops[prev].stop();
  const L=makeLoop(m); if(L) L.start();
  $$('.moodbar button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));
  updateLabel();
}
function updateLabel(){
  const lab=$('#moodLab'); if(!lab) return;
  const bar=$('.moodbar'); if(bar){ if(manual) bar.removeAttribute('data-live'); else bar.setAttribute('data-live',''); bar.title=manual?'Showing '+MOODS[activeMood].toLowerCase()+'. Tap the lit icon to go back to live.':'Live in Biratnagar: '+MOODS[activeMood].toLowerCase(); }
  lab.textContent = manual ? 'Showing '+MOODS[activeMood].toLowerCase()+' · tap for live' : 'Live in Biratnagar: '+MOODS[activeMood].toLowerCase();
}
function initMoods(){
  $$('.moodbar button').forEach(b=>b.addEventListener('click',()=>{ if(manual&&b.dataset.m===activeMood){ manual=null; const n=moodForNow(); if(n!==activeMood) setMood(n); else updateLabel(); } else setMood(b.dataset.m,true); }));
  const lab=$('#moodLab'); lab.style.cursor='pointer'; lab.addEventListener('click',()=>{ manual=null; setMood(moodForNow()); updateLabel(); });
  setInterval(()=>{ if(!manual){ const m=moodForNow(); if(m!==activeMood) setMood(m); } },60000);
  document.addEventListener('visibilitychange',()=>{ const L=loops[activeMood]; if(!L) return; if(document.hidden) L.stop(); else L.start(); });
  const io=new IntersectionObserver(es=>{ const L=loops[activeMood]; if(!L) return; if(es[0].isIntersecting) L.start(); else L.stop(); },{threshold:.05});
  io.observe($('#hero'));
}

function cloudSVG(seed,w,h){
  let s=seed; const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  const P=1080; let out='';
  const clouds=[]; for(let i=0;i<4;i++) clouds.push({x:rnd()*P,y:h*(.25+rnd()*.5),w:130+rnd()*170});
  for(let c=0;c<3;c++) clouds.forEach(cl=>{
    const x0=cl.x+c*P; const n=5+Math.floor(rnd()*3);
    for(let k=0;k<n;k++){ const r=(cl.w*.18)*(.55+rnd()*.7); const cx=x0+(k/(n-1)-.5)*cl.w; const cy=cl.y+(Math.sin(k/(n-1)*Math.PI)*-cl.w*.12)+rnd()*6;
      out+='<ellipse cx="'+cx.toFixed(1)+'" cy="'+cy.toFixed(1)+'" rx="'+(r*1.35).toFixed(1)+'" ry="'+r.toFixed(1)+'"/>'; }
    out+='<ellipse cx="'+x0.toFixed(1)+'" cy="'+(cl.y+cl.w*.1).toFixed(1)+'" rx="'+(cl.w*.62).toFixed(1)+'" ry="'+(cl.w*.1).toFixed(1)+'"/>';
  });
  return '<svg class="cl" viewBox="0 0 2400 '+h+'" preserveAspectRatio="none">'+out+'</svg>';
}
function buildClouds(){
  const c=$('#clouds');
  [['c1',11,300,.012],['c2',23,260,.02],['c3',37,220,.034]].forEach(([cls,seed,h,f])=>{
    const px=document.createElement('div'); px.className='px'; px.dataset.f=f;
    px.innerHTML=cloudSVG(seed,0,h).replace('class="cl"','class="cl '+cls+'"'); c.appendChild(px); });
  if(!REDUCE){
    let tx=0,ty=0,cx=0,cy=0;
    addEventListener('pointermove',e=>{ tx=(e.clientX/innerWidth-.5); ty=(e.clientY/innerHeight-.5); },{passive:true});
    (function loop(){ cx+=(tx-cx)*.06; cy+=(ty-cy)*.06; const sy=Math.min(scrollY,innerHeight);
      $$('.px',c).forEach(p=>{ const f=+p.dataset.f; p.style.transform='translate3d('+(-cx*f*innerWidth).toFixed(1)+'px,'+(-cy*f*innerHeight+sy*f*6).toFixed(1)+'px,0)'; });
      requestAnimationFrame(loop); })();
  }
}
const COPY={
  day:{note:'start here',a:'Come up into',b:'the light.',sub:'Iced coffee, pizza from 24-hour dough and plants all around you. The rooftop opens at 9 AM, so come and stay a while.',
    words:['cold brews','lemonade','plants everywhere','fresh air','lazy lunch','24-hour dough','sunny corners','one more coffee']},
  golden:{note:'grab a seat',a:'Golden hour',b:'is on us.',sub:'Take a table facing the sky and watch it change. Sunsets are on the house.',
    words:['sunsets','golden hour','good company','pink skies','warm light','one more coffee','west-facing','almost evening']},
  night:{note:'come on up',a:'Lights low.',b:'Stay late.',sub:'Fairy lights, live music, a full bar and the city glowing below. Open until 10 PM.',
    words:['fairy lights','live music','slow evenings','cheers','late laughs','city lights','one more round','good company']}
};
function applyCopy(m,instant){
  const c=COPY[m]; if(!c) return;
  const set=()=>{ $('#h1a').textContent=c.a; $('#h1b').textContent=c.b; $('#heroSub').textContent=c.sub; const nb=$('#heroNote b'); if(nb) nb.textContent=c.note; buildFloaters(m); };
  if(instant||REDUCE){ set(); return; }
  const els=[$('#heroH'),$('#heroSub'),$('#floaters')]; els.forEach(e=>e.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}));
  setTimeout(()=>{ set(); els.forEach(e=>{ const an=e.animate([{opacity:0},{opacity:1}],{duration:500}); an.onfinish=()=>e.getAnimations().forEach(x=>x.cancel()); }); },420);
}
function buildFloaters(m){
  const words=(COPY[m]||COPY.day).words;
  const box=$('#floaters'), n=SMALL?4:8; box.innerHTML='';
  const slots=[['l',16],['r',22],['l',40],['r',46],['l',66],['r',70],['l',84],['r',88]];
  const order=SMALL?[0,1,4,5]:[0,1,2,3,4,5,6,7];
  order.slice(0,n).forEach((si,i)=>{
    const [side,top]=slots[si], s=document.createElement('span'); s.className='fw'; s.textContent=words[i];
    s.style[side==='l'?'left':'right']=(SMALL?3:2.5+Math.random()*3)+'%'; s.style.top=(top+Math.random()*4)+'%';
    s.style.setProperty('--t',(15+Math.random()*9)+'s'); s.style.setProperty('--d',(-Math.random()*14)+'s'); s.style.setProperty('--x',((side==='l'?1:-1)*(10+Math.random()*26))+'px');
    box.appendChild(s);
  });
}
const stars={ pts:[], init(){ const c=$('#stars'); this.c=c; this.x=c.getContext('2d'); const fit=()=>{c.width=c.clientWidth;c.height=c.clientHeight;this.pts=Array.from({length:110},()=>({x:Math.random()*c.width,y:Math.random()*c.height*.55,r:Math.random()*1.4+.3,p:Math.random()*6.28,s:.5+Math.random()*1.5}));}; fit(); addEventListener('resize',fit); if(!REDUCE) this.loop(); else this.draw(0); },
  draw(t){ const {x,c}=this; x.clearRect(0,0,c.width,c.height); this.pts.forEach(p=>{ x.globalAlpha=.35+.65*Math.abs(Math.sin(t/1000*p.s+p.p)); x.fillStyle='#fff4e6'; x.beginPath(); x.arc(p.x,p.y,p.r,0,6.283); x.fill(); }); },
  loop(){ const f=t=>{ if(document.body.dataset.mood==='night'&&scrollY<innerHeight) this.draw(t); requestAnimationFrame(f); }; requestAnimationFrame(f); } };

/* ---------- the slow pour: real photo, scroll zoom into the cup, drifting steam and light specks ---------- */
function initCup(){
  const sec=$('#pour'); if(!sec) return;
  const bg=$('#pbg'), img=$('#pimg'), line=$('#cupLine'), notes=$$('#pour .pn'), cv=$('#pfx'), ctx=cv.getContext('2d');
  const C=Object.assign({src:'media/night-2560.webp',w:2560,h:1429,x:.855,y:.71,sx:.855,sy:.615,mx:.5,my:.6},window.C9_CUP||{});
  img.src=C.src; img.style.objectPosition=(C.x*100)+'% '+(C.y*100)+'%';
  (window.C9_CUP_MOODS||[]).forEach(m=>{ const im=new Image(); im.className='pimg pm'; im.dataset.m=m; im.alt=''; im.src='media/cup-'+m+'.jpg'; im.onerror=()=>im.remove(); bg.appendChild(im); });
  const moodImgs=$$('#pour .pimg.pm'); let prog=0, vis=false, W=0, H=0, SW=0, SH=0;
  const MAXS=1.06;
  function size(){ const r=cv.getBoundingClientRect(); SW=r.width; SH=r.height; W=cv.width=Math.max(2,Math.round(SW/2)); H=cv.height=Math.max(2,Math.round(SH/2)); }
  size(); addEventListener('resize',size);
  // map a photo point (fractions) to bg-box coords for object-fit:cover + object-position
  function bgPoint(fx,fy){ const bw=SW*1.4, bh=SH*1.4, ir=C.w/C.h; let dw=bw, dh=bw/ir; if(dh<bh){dh=bh;dw=bh*ir;}
    return {x:(bw-dw)*C.x+fx*dw, y:(bh-dh)*C.y+fy*dh}; }
  let geo=null, last={s:1,tx:0,ty:0,bx:0,by:0};
  const fg=$('#pfg'), fgi=$('#fgi');
  const POLY=C.fg||[[.02,1.06],[.18,.66],[.375,.66],[.375,.60],[.5,.545],[.625,.60],[.675,.65],[1.03,.66],[1.03,1.06]];
  const mk=document.createElement('canvas'); mk.width=1024; mk.height=Math.round(1024*C.h/C.w); const mc=mk.getContext('2d');
  mc.filter='blur(7px)'; mc.fillStyle='#fff'; mc.beginPath(); POLY.forEach((p,i)=>mc[i?'lineTo':'moveTo'](p[0]*mk.width,p[1]*mk.height)); mc.closePath(); mc.fill();
  let maskUrl=''; try{ maskUrl='url('+mk.toDataURL('image/png')+')'; }catch(e){}
  fgi.style.backgroundImage='url("'+C.src+'")';
  fg.style.display='none';
  let mxp=0,myp=0,mcx=0,mcy=0; addEventListener('pointermove',e=>{mxp=e.clientX/innerWidth-.5; myp=e.clientY/innerHeight-.5;},{passive:true});
  function compute(){ const p=bgPoint(C.x,C.y), q=bgPoint(C.sx,C.sy), off=-.2;
    geo={p,q,tx:(C.mx*SW-(off*SW+p.x)),ty:(C.my*SH-(off*SH+p.y)),offx:off*SW,offy:off*SH}; }
  function layout(){ const bw=SW*1.4,bh=SH*1.4,ir=C.w/C.h; let dw=bw,dh=bw/ir; if(dh<bh){dh=bh;dw=bh*ir;}
    fgi.style.width=dw+'px'; fgi.style.height=dh+'px'; fgi.style.left=((bw-dw)*C.x)+'px'; fgi.style.top=((bh-dh)*C.y)+'px'; }
  compute(); layout(); addEventListener('resize',()=>{size();compute();layout();upd();});
  const steam=[], specks=[], rnd=(a,b)=>a+Math.random()*(b-a);
  function steamOrigin(){ const s=last.s; return {x:(geo.offx+geo.p.x+s*(geo.q.x-geo.p.x)+last.tx)/2, y:(geo.offy+geo.p.y+s*(geo.q.y-geo.p.y)+last.ty)/2}; }
  function spawnSteam(){ const o=steamOrigin(), sc=last.s; steam.push({x:o.x+rnd(-.012,.012)*W*sc,y:o.y,r:rnd(.025,.05)*H*sc,vy:rnd(.0007,.0014)*H,dx:rnd(-.0004,.0004)*W,life:0,max:rnd(240,380),a:rnd(.14,.3)}); }
  for(let i=0;i<22;i++) specks.push({x:rnd(0,1),y:rnd(0,1),r:rnd(1.5,4.5),vx:rnd(-.00008,.00008),vy:rnd(-.00018,-.00006),a:rnd(.12,.4),t:rnd(0,6)});
  function frame(){
    requestAnimationFrame(frame); if(!vis) return;
    mcx+=(mxp-mcx)*.06; mcy+=(myp-mcy)*.06; upd();
    ctx.clearRect(0,0,W,H);
    const k=1;
    if(!REDUCE && Math.random()<.5 && steam.length<70) spawnSteam();
    for(let i=steam.length-1;i>=0;i--){ const s=steam[i]; s.life++; s.y-=s.vy*16; s.x+=s.dx*16+Math.sin(s.life/38+i)*.12; s.r*=1.004;
      const t=s.life/s.max; if(t>=1){steam.splice(i,1);continue;}
      const al=s.a*Math.sin(Math.PI*t)*k; const g=ctx.createRadialGradient(s.x,s.y,0,s.x,s.y,s.r);
      g.addColorStop(0,'rgba(255,240,222,'+al+')'); g.addColorStop(1,'rgba(255,240,222,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,6.283); ctx.fill(); }
    if(!REDUCE){ const T=performance.now()/1000;
      LIGHTS.forEach(L=>{ const q=bgPoint(L.f[0],L.f[1]); const x=((geo.offx+geo.p.x+last.s*(q.x-geo.p.x)+last.bx)/2), y=((geo.offy+geo.p.y+last.s*(q.y-geo.p.y)+last.by)/2);
        const al=.28+.32*(.5+.5*Math.sin(T*L.sp+L.ph)), r=H*.035*(.9+.25*Math.sin(T*L.sp*.7+L.ph));
        const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(255,214,140,'+al+')'); g.addColorStop(1,'rgba(255,180,90,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,6.283); ctx.fill(); }); }
    specks.forEach(p=>{ p.t+=.012; p.x+=p.vx*16; p.y+=p.vy*16; if(p.y<-.05){p.y=1.05;p.x=rnd(0,1);} if(p.x<-.05)p.x=1.05; if(p.x>1.05)p.x=-.05;
      const x=p.x*W,y=p.y*H,r=p.r*(W/700),al=p.a*(.55+.45*Math.sin(p.t)); const g=ctx.createRadialGradient(x,y,0,x,y,r*3);
      g.addColorStop(0,'rgba(255,196,120,'+al+')'); g.addColorStop(1,'rgba(255,170,90,0)'); ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r*3,0,6.283); ctx.fill(); });
  }
  const LIGHTS=[[.022,.271],[.085,.272],[.128,.437],[.246,.593],[.395,.412],[.446,.59],[.555,.585],[.694,.585],[.718,.287],[.784,.286],[.796,.33],[.814,.344],[.85,.348],[.892,.355],[.952,.357],[.775,.355],[.918,.565],[.931,.547]].map((l,i)=>({f:l,ph:Math.random()*6.28,sp:.6+Math.random()*1.4}));
  frame();
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;},{threshold:0}).observe(sec);
  function mood(){ const m=document.body.dataset.mood; moodImgs.forEach(i=>i.classList.toggle('on',i.dataset.m===m)); }
  new MutationObserver(mood).observe(document.body,{attributes:true,attributeFilter:['data-mood']}); mood();
  function upd(){
    if(!geo) return;
    const r=sec.getBoundingClientRect(), total=r.height-innerHeight; prog=clamp(-r.top/total);
    const e=prog<.5?2*prog*prog:1-Math.pow(-2*prog+2,2)/2;            // ease in-out
    const s=MAXS, sc=REDUCE?0:1, d=(.5-prog)*SH*sc, m1=mcx*sc, m2=mcy*sc;
    const bx=0, by=0, fx=0, fy=0;   // parallax removed: photo stays still
    last={s,tx:fx,ty:fy,bx,by};
    const o=geo.p.x+'px '+geo.p.y+'px';
    bg.style.transformOrigin=o; fg.style.transformOrigin=o;
    bg.style.transform='translate3d('+bx.toFixed(1)+'px,'+by.toFixed(1)+'px,0) scale('+s+')';
    fg.style.transform='translate3d('+fx.toFixed(1)+'px,'+fy.toFixed(1)+'px,0) scale('+s+')';
    notes.forEach(n=>n.classList.toggle('in',prog>=parseFloat(n.dataset.at)));
    line.classList.toggle('in',prog>.88);
  }
  addEventListener('scroll',upd,{passive:true}); upd();
}
/* ---------- moments strip ---------- */
function initMoments(){
  const box=$('#mstrip'); if(!box) return;
  const list=window.C9_MOMENTS||[];
  const rot=[-3,2,-1.5,3,-2.5,1.5,-2,2.5];
  const jag=(n,amp)=>{ const p=[]; for(let k=0;k<=n;k++){ p.push((k/n*100+(k&&k<n?(Math.random()-.5)*1.6:0)).toFixed(1)+'% '+(Math.random()*amp).toFixed(1)+'%'); } return p; };
  const torn=(n,amp)=>{ const t=jag(n,amp), b=jag(n,amp).reverse().map(s=>{const q=s.split(' ');return q[0]+' '+(100-parseFloat(q[1])).toFixed(1)+'%';}); return 'polygon('+t.join(',')+','+b.join(',')+')'; };
  const one=(m,i)=>'<figure class="pol" style="--r:'+rot[i%rot.length]+'deg"><div class="pw"><div class="sheet" style="clip-path:'+torn(18,3.2)+'"></div><div class="pp" style="clip-path:'+torn(16,2.2)+'">'+(m[0]?'<img src="media/moments/'+esc(m[0])+'" alt="'+esc(m[1])+'" loading="lazy">':glyph(m[2]||'cup')+'<small>photo coming soon</small>')+'</div><i class="tp t1"></i><i class="tp t2"></i></div><figcaption>'+esc(m[1])+'</figcaption></figure>';
  const html=list.map(one).join('');
  box.innerHTML=html;
  const ig=$('#igBtn'); if(ig) ig.href='https://www.instagram.com/'+CFG.instagram+'/';
}

/* ---------- menu ---------- */
const tray=new Map(), qty=new Map(); let curTab='all', slideTimer=null;
const GL={
  cup:'<path d="M12 22h30v14a14 14 0 0 1-14 14h-2a14 14 0 0 1-14-14zM42 26h6a6 6 0 0 1 0 12h-6M20 10c-3 4 3 6 0 10M30 10c-3 4 3 6 0 10"/>',
  glass:'<path d="M18 12h28l-4 40H22zM20 26h24M36 4l-6 22"/>',
  tea:'<path d="M10 24h36v10a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14zM46 28h5a5 5 0 0 1 0 10h-5M22 8c-3 4 3 6 0 10M32 8c-3 4 3 6 0 10"/>',
  shake:'<path d="M18 22h28l-4 32H22zM16 22c0-8 8-12 16-12s16 4 16 12M38 4l-4 18"/>',
  plate:'<ellipse cx="32" cy="38" rx="24" ry="9"/><path d="M14 36c2-14 34-14 36 0M26 24c-2-5 2-6 0-11M38 24c-2-5 2-6 0-11"/>',
  pizza:'<path d="M8 20c14-10 34-10 48 0L32 56z"/><circle cx="26" cy="26" r="3"/><circle cx="38" cy="28" r="3"/><circle cx="32" cy="40" r="3"/>',
  cake:'<path d="M10 36h44v16H10zM14 36c0-10 8-16 18-16s18 6 18 16M32 20v-8M28 12h8"/>',
  sandwich:'<path d="M8 28l24-14 24 14-24 14zM8 38l24 14 24-14M8 28v10M56 28v10"/>',
  bowl:'<path d="M8 28h48c0 14-10 24-24 24S8 42 8 28zM22 22c-2-5 2-6 0-11M32 22c-2-5 2-6 0-11M42 22c-2-5 2-6 0-11"/>',
  bottle:'<path d="M26 6h12v12c6 4 8 8 8 14v22H18V32c0-6 2-10 8-14zM18 36h28M18 46h28"/>',
  wine:'<path d="M20 6h24c0 16-2 28-12 28S20 22 20 6zM32 34v20M22 56h20M21 18h22"/>'
};
function glyph(g){ return '<svg class="gl" viewBox="0 0 64 64" aria-hidden="true">'+(GL[g]||GL.cup)+'</svg>'; }
function ph(id,g){ return '<div class="ph">'+glyph(g)+''+(C9_PHOTOS.includes(id)?'<img src="media/menu/'+esc(id)+'.jpg" alt="" loading="lazy">':'<span class="soon">photo coming soon</span>')+'</div>'; }
function ctlHtml(id,label){
  const on=tray.has(id), q=qty.get(id)||1;
  return on?'<div class="step"><button type="button" class="sb" data-dec="'+esc(id)+'" aria-label="One less">\u2212</button><span class="sq"><b>'+q+'</b> on my table</span><button type="button" class="sb" data-inc="'+esc(id)+'" aria-label="One more">+</button></div>'
           :'<button type="button" class="add" data-add="'+esc(id)+'" data-label="'+esc(label)+'" aria-pressed="false">Add to my table</button>';
}
const DET=window.C9_DETAILS||{};
function dots(n){ let h=''; for(let k=1;k<=5;k++) h+='<i'+(k<=n?' class="f"':'')+'></i>'; return '<span class="dots" role="img" aria-label="'+n+' out of 5">'+h+'</span>'; }
function menuCard(i){
  const id=i[0], d=DET[id]||{}, drink=['coffee','tea','cold'].includes(i[1]), ML=drink?(window.C9_DRINK_METERS||[]):(window.C9_FOOD_METERS||[]);
  const price=/^[\u2014\u2013-]$/.test(String(i[3]).trim())?'<span class="ask">Ask us</span>':'<small>Rs</small> '+esc(i[3]);
  const same=C9_ITEMS.filter(x=>x[1]===i[1]&&x[0]!==id&&(!i[7]||true)).slice(0,3);
  const opts=(d.o||[]), nOpt=opts.length+same.length;
  let h='<article class="mi rv in" data-id="'+esc(id)+'"><div class="mtop"><div class="tagrow"><span>'+esc(i[4])+'</span>'+(d.k&&d.k.toLowerCase()!==String(i[4]).toLowerCase()&&String(i[4]).length+d.k.length<=16?'<span class="k2">'+esc(d.k)+'</span>':'')+'</div><div class="pricepill">'+price+'</div></div>'+ph(id,i[6])+'<div class="nd"><h3>'+esc(i[2])+'</h3><p class="d">'+esc(d.s||i[5])+'</p></div>';
  if(d.m&&ML.length) h+='<div class="mt">'+ML.map((l,k)=>'<div><small>'+esc(l)+'</small>'+dots(d.m[k]||1)+'</div>').join('')+'</div>';
  if(d.p) h+='<div class="pr">\u2726 Pairs with: <b>'+esc(d.p)+'</b></div>';
  if(nOpt){
    h+='<button type="button" class="ob" data-ob aria-expanded="false">View options <em>'+nOpt+'</em><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5"/></svg></button><div class="opw"><div class="op"><div class="opi">'+(d.s?'<p class="oh">About</p><p class="oa">'+esc(i[5])+'</p>':'');
    if(opts.length) h+='<p class="oh">Ways to have it</p><ul>'+opts.map(o=>'<li><span>'+esc(o[0])+'</span><b>'+esc(o[1])+'</b></li>').join('')+'</ul>';
    if(same.length) h+='<p class="oh">Also try</p><ul>'+same.map(x=>'<li><span>'+esc(x[2])+'</span><b>Rs '+esc(String(x[3]).split(/\s*[|\u2013]\s*/)[0])+'</b>'+addBtn(x[0],x[2],'radd')+'</li>').join('')+'</ul>';
    h+='</div></div></div>';
  }
  return h+'<div class="ctl" data-ctl="'+esc(id)+'" data-label="'+esc(i[2])+'">'+ctlHtml(id,i[2])+'</div></article>';
}
function addBtn(id,label,cls){ const on=tray.has(id); return '<button type="button" class="'+(cls||'add')+'" data-add="'+esc(id)+'" data-label="'+esc(label)+'" aria-pressed="'+on+'">'+(cls==='radd'?(on?'✓':'+'):(on?'On my list ✓':'Add to my table'))+'</button>'; }
function count(t){ return t==='all'?C9_ITEMS.filter(i=>i[7]).length:C9_ITEMS.filter(i=>i[1]===t).length; }
function renderTabs(){
  $('#tabs').innerHTML=C9_CATS.map(t=>'<button type="button" role="tab" id="tab-'+t[0]+'" aria-selected="'+(t[0]===curTab)+'" data-t="'+t[0]+'">'+t[1]+'</button>').join('');
  $$('#tabs button').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.t)));
}
function setTab(t,scroll){
  curTab=t; $$('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));
  $('#slider').hidden=(t!=='all');
  const items=t==='all'?C9_ITEMS.filter(i=>i[7]):C9_ITEMS.filter(i=>i[1]===t);
  $('#grid').innerHTML=items.map(menuCard).join(''); $('#grid').classList.toggle('tall',items.some(i=>i[2].length>19));
  renderLists(t); syncAdd();
  if(scroll) $('#tabs').scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'start'});
}
function renderLists(t){
  const more=$('#more'); let h='';
  if(t==='all'){ more.innerHTML='<p class="listh" style="text-align:center">Pick a section above to see every item and price</p>'; return; }
  const lists=C9_LISTS.filter(l=>l.t===t);
  h+='<p class="listh">Full price list</p><div class="lists">';
  lists.forEach(l=>{ h+='<div class="pl"><h4>'+esc(l.h)+'</h4><ul>'+l.rows.map(r=>{ const id=(l.h+'-'+r[0]).toLowerCase().replace(/[^a-z0-9]+/g,'-'); return '<li><span>'+esc(r[0])+'</span><i></i><b>'+esc(r[1])+'</b>'+addBtn(id,r[0],'radd')+'</li>'; }).join('')+'</ul>'+(l.note?'<p class="pn">'+esc(l.note)+'</p>':'')+'</div>'; });
  if(t==='bar'){
    const B=C9_BAR;
    h+='<div class="pl" style="grid-column:1/-1"><h4>Spirits &amp; liqueur</h4><div class="scrollx"><table class="bar-t"><thead><tr><th></th>'+B.cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+
      B.groups.map(g=>'<tr class="gh"><td colspan="6">'+esc(g.h)+'</td></tr>'+g.rows.map(r=>'<tr><td>'+esc(r[0])+'</td>'+r.slice(1).map(v=>'<td class="n">'+esc(v)+'</td>').join('')+'</tr>').join('')).join('')+'</tbody></table></div><p class="pn">Prices in NPR by bottle size and by 60 ml serve.</p></div>';
    h+='<div class="pl"><h4>Beer</h4><ul>'+B.beer.map(r=>'<li><span>'+esc(r[0])+'</span><i></i><b>'+r[1]+'</b></li>').join('')+'</ul></div>';
    h+='<div class="pl"><h4>Wine</h4><ul>'+B.wine.map(r=>'<li><span>'+esc(r[0])+'</span><i></i><b>'+r[1]+'</b></li>').join('')+'</ul><p class="pn">Per bottle, as printed.</p></div>';
  }
  h+='</div>'; more.innerHTML=h;
}
function syncAdd(){
  $$('.ctl').forEach(c=>{ c.innerHTML=ctlHtml(c.dataset.ctl,c.dataset.label); const ph=c.closest('.mi').querySelector('.ph'), id=c.dataset.ctl; let b=ph.querySelector('.qb'); if(tray.has(id)){ if(!b){ b=document.createElement('span'); b.className='qb'; ph.appendChild(b); } b.textContent='\u00d7'+(qty.get(id)||1); } else if(b) b.remove(); });
  $$('[data-add]').forEach(b=>{ const on=tray.has(b.dataset.add); b.setAttribute('aria-pressed',on); b.textContent=b.classList.contains('radd')?(on?'✓':'+'):(on?'On my list ✓':'Add to my table'); }); updateTray(); }
function updateTray(){ const n=tray.size; $('#trayN').textContent=n; $('#tray').classList.toggle('on',n>0&&menuInView); renderTL(); }
let menuInView=false;
function renderTL(){ const tl=$('#tl'), h=$('#tlh'); tl.innerHTML=[...tray.entries()].map(([id,l])=>'<button type="button" data-rm="'+esc(id)+'">'+((qty.get(id)||1)>1?(qty.get(id))+'\u00d7 ':'')+esc(l)+'</button>').join(''); h.hidden=!tray.size; }
function initMenu(){
  renderTabs(); renderSlider(); setTab('all');
  document.addEventListener('click',e=>{
    const a=e.target.closest('[data-add]'); if(a){ const id=a.dataset.add; if(tray.has(id)){ tray.delete(id); qty.delete(id); } else { tray.set(id,a.dataset.label); qty.set(id,1); } syncAdd(); return; }
    const inc=e.target.closest('[data-inc]'); if(inc){ const id=inc.dataset.inc; qty.set(id,Math.min(20,(qty.get(id)||1)+1)); syncAdd(); return; }
    const dec=e.target.closest('[data-dec]'); if(dec){ const id=dec.dataset.dec, q=(qty.get(id)||1)-1; if(q<1){ tray.delete(id); qty.delete(id); } else qty.set(id,q); syncAdd(); return; }
    const ob=e.target.closest('[data-ob]'); if(ob){ const p=ob.nextElementSibling, open=!p.classList.contains('open'); p.classList.toggle('open',open); ob.setAttribute('aria-expanded',open); return; }
    const r=e.target.closest('[data-rm]'); if(r){ tray.delete(r.dataset.rm); qty.delete(r.dataset.rm); syncAdd(); }
  });
  $('#trayGo').addEventListener('click',()=>$('#visit').scrollIntoView({behavior:REDUCE?'auto':'smooth'}));
  $('#trayX').addEventListener('click',()=>{ tray.clear(); qty.clear(); syncAdd(); });
  new IntersectionObserver(es=>{ menuInView=es[0].isIntersecting; updateTray(); },{threshold:.03}).observe($('#menu'));
}
function renderSlider(){
  const el=$('#slider'), S=C9_SPECIALS;
  el.innerHTML='<div class="strack" id="strack">'+S.map(s=>'<div class="slide"><div>'+ph(s.id,s.glyph).replace('class="ph"','class="ph" style="aspect-ratio:16/11"')+'</div><div><p class="eb">'+esc(s.tag)+'</p><h3>'+esc(s.name)+'</h3><p>'+esc(s.desc)+'</p><div class="chips">'+s.chips.map(c=>'<span>'+esc(c)+'</span>').join('')+'</div><div class="sfoot"><div class="price"><small>RS</small>'+esc(s.price)+'</div>'+addBtn(s.id,s.name)+'</div></div></div>').join('')+'</div>'+
    '<button class="snav p" type="button" aria-label="Previous special">&#8592;</button><button class="snav n" type="button" aria-label="Next special">&#8594;</button><div class="sdots">'+S.map((s,i)=>'<button type="button" aria-label="Show '+esc(s.name)+'"><i></i></button>').join('')+'</div>';
  let i=0; const track=$('#strack'), dots=$$('.sdots button',el); const DUR=6500; el.style.setProperty('--dur',DUR+'ms');
  function go(n){ i=(n+S.length)%S.length; track.style.transform='translateX(-'+(i*100)+'%)'; dots.forEach((d,k)=>{ d.classList.remove('on'); void d.offsetWidth; if(k===i) d.classList.add('on'); }); clearTimeout(slideTimer); if(!REDUCE&&!paused) slideTimer=setTimeout(()=>go(i+1),DUR); }
  let paused=false;
  el.addEventListener('mouseenter',()=>{paused=true;clearTimeout(slideTimer);dots.forEach(d=>d.style.animationPlayState='paused');});
  el.addEventListener('mouseleave',()=>{paused=false;dots.forEach(d=>d.style.animationPlayState='');go(i);});
  $('.snav.p',el).addEventListener('click',()=>go(i-1)); $('.snav.n',el).addEventListener('click',()=>go(i+1));
  dots.forEach((d,k)=>d.addEventListener('click',()=>go(k)));
  let sx=0; el.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true}); el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>40) go(i+(dx<0?1:-1));});
  go(0);
}

/* ---------- Sip. Eat. Cheers. ---------- */
/* ---------- visit & reserve ---------- */
const ICON={pin:'<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>',clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',phone:'<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',ig:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8"/></svg>'};
function todayStr(){ const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu'}).format(new Date()); return p; }
function initVisit(){
  $$('.hrs-open').forEach(e=>e.textContent=CFG.openLabel); $$('.hrs-close').forEach(e=>e.textContent=CFG.closeLabel);
  const n=nepalNow(), open=n.dec>=CFG.open&&n.dec<CFG.close;
  const hl=x=>{ x=Math.round(x)%24; return ((x+11)%12+1)+' '+(x>=12?'PM':'AM'); };
  const DAYS=['MON','TUE','WED','THU','FRI','SAT','SUN'], tdy=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kathmandu',weekday:'short'}).format(new Date()).slice(0,3).toUpperCase();
  const pc=v=>(v/24*100).toFixed(2)+'%';
  $('#info').innerHTML=
   '<div class="ib"><p class="il">Opening hours</p>'+
     '<div class="hs'+(open?'':' off')+'"><i></i><b>'+(open?'Open now':'Closed right now')+'</b><span>'+(open?'\u00b7 until '+hl(CFG.close):'\u00b7 opens '+hl(CFG.open))+'</span></div>'+
     '<div class="htl"><i class="fill" style="left:'+pc(CFG.open)+';width:'+pc(CFG.close-CFG.open)+'"></i><span class="now" id="hnow" style="left:0"><em>NOW</em></span></div>'+
     '<div class="htk"><span>12 AM</span><span>6 AM</span><span>12 PM</span><span>6 PM</span><span>12 AM</span></div>'+
     '<div class="hdy">'+DAYS.map(d=>'<span'+(d===tdy?' class="td"':'')+'>'+d+'</span>').join('')+'</div>'+
     '<p class="hev">Every day \u00b7 '+hl(CFG.open)+' \u2013 '+hl(CFG.close)+'</p></div>'+
   '<div class="ib"><p class="il">Find us</p><p>'+esc(CFG.plus)+'<span class="sep">\u00b7</span><a href="'+CFG.maps+'" target="_blank" rel="noopener">Open map</a></p></div>'+
   '<div class="ib"><p class="il">Call or message</p><p><a href="tel:+'+CFG.phoneIntl+'">'+CFG.phone+'</a><span class="sep">\u00b7</span>'+(CFG.whatsapp?'<a href="https://wa.me/'+CFG.whatsapp.replace(/\D/g,'')+'" target="_blank" rel="noopener">WhatsApp</a><span class="sep">\u00b7</span>':'')+'<a href="mailto:'+CFG.email+'">Email</a></p></div>'+
   '<div class="ib"><p class="il">Follow</p><p><a href="https://www.instagram.com/'+CFG.instagram+'/" target="_blank" rel="noopener">@'+CFG.instagram+'</a></p></div>';
  { const nw=$('#hnow'); if(nw) requestAnimationFrame(()=>requestAnimationFrame(()=>{ nw.style.left=pc(n.dec); })); }
  $('#ftContact').innerHTML='<h4>Contact</h4><a href="tel:+'+CFG.phoneIntl+'">'+CFG.phone+'</a><a href="mailto:'+CFG.email+'">'+CFG.email+'</a><a href="https://www.instagram.com/'+CFG.instagram+'/" target="_blank" rel="noopener">@'+CFG.instagram+'</a><a href="'+CFG.maps+'" target="_blank" rel="noopener">Google Maps</a>';
  $('#dl1').href=CFG.delivery[0][1]; $('#dl2').href=CFG.delivery[1][1];
  const g=$('#f-guests'); g.innerHTML=Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'"'+(i===1?' selected':'')+'>'+(i+1)+(i?' guests':' guest')+'</option>').join('')+'<option value="13+">13 or more</option>';
  const d=$('#f-date'); d.min=todayStr(); d.value=todayStr();

  /* ---- sunset time for Biratnagar (NOAA formula), quick table types, opening-hours check ---- */
  function sunsetMin(ds){
    const R=Math.PI/180, lat=26.4525, lon=87.2718, tz=5.75, [y,m,dd]=ds.split('-').map(Number);
    const N=Math.floor(275*m/9)-Math.floor((m+9)/12)*(1+Math.floor((y-4*Math.floor(y/4)+2)/3))+dd-30, lh=lon/15, t=N+((18-lh)/24);
    const M=0.9856*t-3.289; let L=M+1.916*Math.sin(M*R)+0.020*Math.sin(2*M*R)+282.634; L=(L%360+360)%360;
    let RA=Math.atan(0.91764*Math.tan(L*R))/R; RA=(RA%360+360)%360; RA+=Math.floor(L/90)*90-Math.floor(RA/90)*90; RA/=15;
    const sd=0.39782*Math.sin(L*R), cd=Math.cos(Math.asin(sd)), ch=(Math.cos(90.833*R)-sd*Math.sin(lat*R))/(cd*Math.cos(lat*R));
    const H=Math.acos(Math.max(-1,Math.min(1,ch)))/R/15, T=H+RA-0.06571*t-6.622; let UT=(T-lh)%24; if(UT<0) UT+=24;
    return Math.round(((UT+tz)%24)*60);
  }
  const fmt=mm=>{ const h=Math.floor(mm/60), m=mm%60; return ((h+11)%12+1)+':'+String(m).padStart(2,'0')+' '+(h>=12?'PM':'AM'); };
  const hhmm=mm=>String(Math.floor(mm/60)).padStart(2,'0')+':'+String(mm%60).padStart(2,'0');
  const r15=mm=>Math.floor(mm/15)*15;
  const sun=$('#sun'), sunTxt=$('#sunTxt'), ft=$('#f-time');
  function showSun(){
    const s=sunsetMin(d.value||todayStr()); sun.classList.remove('warn'); $('#sunBtn').hidden=false;
    sunTxt.textContent='Sunset that day is around '+fmt(s)+'. Best light from about '+fmt(r15(s-50))+'.'; return s;
  }
  d.addEventListener('change',()=>{ const s=showSun(); const k=document.querySelector('.chip.on'); if(k&&/sunset|date|friends/.test(k.dataset.k)) ft.value=hhmm(r15(s-(k.dataset.k==='date'?15:30))); });
  $('#sunBtn').addEventListener('click',()=>{ ft.value=hhmm(r15(showSun()-30)); });
  showSun();
  const TYPES={sunset:{g:2,off:30,note:'Sunset table'},date:{g:2,off:15,note:'Date night, a quiet corner'},friends:{g:6,off:30,note:'Group of friends'},bday:{g:8,off:45,note:'Birthday celebration'}};
  let lastNote=''; const note=$('#f-note');
  $$('#chips .chip').forEach(c=>c.addEventListener('click',()=>{
    const on=c.classList.contains('on'); $$('#chips .chip').forEach(x=>x.classList.remove('on'));
    if(on){ if(note.value===lastNote) note.value=''; lastNote=''; return; }
    c.classList.add('on'); const T=TYPES[c.dataset.k], s=showSun();
    g.value=String(T.g); ft.value=hhmm(r15(s-T.off));
    note.value=(note.value&&note.value!==lastNote)?note.value+'; '+T.note:T.note; lastNote=T.note;
  }));
  /* map card */
  $('#mapAddr').textContent=CFG.plus; $('#mapDir').href=CFG.maps;
  $('#mapCopy').addEventListener('click',async e=>{ const b=e.currentTarget; try{ await navigator.clipboard.writeText('Cloud Nine Café and Bar, '+CFG.plus); b.textContent='Copied ✓'; }catch(err){ b.textContent='Select & copy'; } setTimeout(()=>b.textContent='Copy address',1800); });
  if(navigator.share){ const sb=$('#mapShare'); sb.hidden=false; sb.addEventListener('click',()=>navigator.share({title:'Cloud Nine Café and Bar',text:'Cloud Nine, rooftop café and bar in Biratnagar',url:CFG.maps}).catch(()=>{})); }
  const f=$('#book'), out=$('#out'); let text='';
  f.addEventListener('submit',e=>{
    e.preventDefault(); const name=$('#f-name').value.trim(); if(!name||!d.value){ (name?d:$('#f-name')).focus(); return; }
    { const [a,b]=ft.value.split(':').map(Number), mm=a*60+b; if(mm<CFG.open*60||mm>CFG.close*60-30){ sun.classList.add('warn'); sunTxt.textContent='We are open '+CFG.openLabel+' to '+CFG.closeLabel+'. Please pick a time in between (last table '+hl(CFG.close-.5)+').'; $('#sunBtn').hidden=true; ft.focus(); return; } }
    const dt=new Date(d.value+'T12:00:00'), ds=dt.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});
    const [hh,mm]=$('#f-time').value.split(':'), h12=((+hh+11)%12)+1, tm=h12+':'+mm+' '+(+hh>=12?'PM':'AM');
    text='Hello Cloud Nine! I would like to reserve a table.\nName: '+name+'\nGuests: '+g.value+'\nDate: '+ds+'\nTime: '+tm+(tray.size?'\nFrom the menu: '+[...tray.entries()].map(([id,l])=>((qty.get(id)||1)>1?qty.get(id)+'x ':'')+l).join(', '):'')+($('#f-note').value.trim()?'\nNote: '+$('#f-note').value.trim():'');
    $('#msg').textContent=text; out.classList.add('on');
    const wa=$('#wa'); if(CFG.whatsapp){ wa.href='https://wa.me/'+CFG.whatsapp.replace(/\D/g,'')+'?text='+encodeURIComponent(text); wa.hidden=false; }
    $('#mail').href='mailto:'+CFG.email+'?subject='+encodeURIComponent('Table reservation: '+name)+'&body='+encodeURIComponent(text);
    out.scrollIntoView({behavior:REDUCE?'auto':'smooth',block:'nearest'});
  });
  $('#copy').addEventListener('click',async e=>{ try{ await navigator.clipboard.writeText(text); e.target.textContent='Copied ✓'; }catch(err){ const r=document.createRange(); r.selectNodeContents($('#msg')); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent='Selected: press copy'; } setTimeout(()=>e.target.textContent='Copy message',2200); });
}

/* ---------- misc ---------- */
function initMisc(){
  $('#yr').textContent=new Date().getFullYear();
  const top=$('#top'); const s=()=>top.classList.toggle('solid',scrollY>40); addEventListener('scroll',s,{passive:true}); s();
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{threshold:.12});
  $$('.rv').forEach(el=>io.observe(el));
  const vc=$('#vinylCard'), bgm=$('#bgm');
  if(vc||bgm){
    const disc=vc&&$('.vc-disc',vc), px=vc&&$('.vc-parallax',vc);
    const BASE_VOL=0.36, QUIET_VOL=0.14;
    let paused=false, hovered=false, pxRaf=0, tx=0, ty=0, rampRaf=0, curRate=1;
    const discAnim=()=>disc&&disc.getAnimations&&disc.getAnimations()[0];
    const inQuietZone=()=>{
      const mid=innerHeight*0.5;
      return ['#menu','#visit'].some(sel=>{ const el=$(sel); if(!el) return false; const r=el.getBoundingClientRect(); return r.top<=mid&&r.bottom>=mid; });
    };
    const targetVol=()=>inQuietZone()?QUIET_VOL:BASE_VOL;
    const rampTo=({vol,rate,dur=800,onDone})=>{
      if(rampRaf) cancelAnimationFrame(rampRaf);
      const v0=bgm?bgm.volume:0, r0=curRate, t0=performance.now();
      const step=now=>{
        const p=clamp((now-t0)/dur), e=p*p*(3-2*p);
        if(bgm&&vol!==undefined) bgm.volume=clamp(v0+(vol-v0)*e);
        if(rate!==undefined){ curRate=r0+(rate-r0)*e; const a=discAnim(); if(a) a.playbackRate=curRate; }
        if(p<1){ rampRaf=requestAnimationFrame(step); }
        else { rampRaf=0; if(onDone) onDone(); }
      };
      rampRaf=requestAnimationFrame(step);
    };
    if(bgm){
      const hintBtn=$('#bgmHint');
      const EV=['click','touchend','keydown'];
      const rm=()=>{ EV.forEach(ev=>document.removeEventListener(ev,unlock,true)); if(hintBtn) hintBtn.classList.remove('on'); };
      const unlock=e=>{
        if(paused||(vc&&vc.contains(e.target))) return;
        bgm.volume=targetVol();
        const p=bgm.play();
        if(p&&p.then) p.then(rm,()=>{}).catch(()=>{});
        else rm();
      };
      bgm.addEventListener('play',rm,{once:true});
      if(hintBtn) hintBtn.addEventListener('click',e=>{ e.stopPropagation(); if(!paused){ bgm.volume=targetVol(); bgm.play().then(rm,()=>{}); } });
      const startBgm=()=>{
        if(paused||!bgm.paused) return;
        bgm.volume=targetVol();
        const p=bgm.play();
        if(p&&p.catch) p.catch(()=>{
          if(hintBtn) hintBtn.classList.add('on');
          EV.forEach(ev=>document.addEventListener(ev,unlock,{capture:true,passive:true}));
        });
      };
      startBgm();
      let lastQuiet=inQuietZone(), volTick=0;
      addEventListener('scroll',()=>{
        if(volTick) return;
        volTick=requestAnimationFrame(()=>{
          volTick=0;
          const q=inQuietZone();
          if(q!==lastQuiet){ lastQuiet=q; if(!paused&&!bgm.paused) rampTo({vol:q?QUIET_VOL:BASE_VOL,dur:700}); }
        });
      },{passive:true});
    }
    if(vc){
      const toggle=()=>{
        paused=!paused;
        vc.classList.toggle('vc-paused',paused);
        vc.setAttribute('aria-pressed',String(paused));
        const a=discAnim();
        if(paused){
          rampTo({vol:0,rate:0,dur:950,onDone:()=>{ if(bgm) bgm.pause(); if(a) a.pause(); }});
        } else {
          if(a) a.play();
          if(bgm) bgm.play().catch(()=>{});
          rampTo({vol:targetVol(),rate:hovered?2.8:1,dur:950});
        }
      };
      vc.addEventListener('click',toggle);
      vc.addEventListener('keydown',e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); toggle(); } });
      if(!REDUCE&&disc){
        vc.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse'){ hovered=true; if(!paused) rampTo({rate:2.8,dur:500}); } });
        vc.addEventListener('pointerleave',e=>{
          if(e.pointerType==='mouse'){ hovered=false; if(!paused) rampTo({rate:1,dur:600}); if(px) px.style.transform=''; }
        });
        if(px){
          vc.addEventListener('pointermove',e=>{
            if(e.pointerType!=='mouse') return;
            const r=vc.getBoundingClientRect();
            tx=((e.clientX-r.left)/r.width-0.5)*10;
            ty=((e.clientY-r.top)/r.height-0.5)*8;
            if(!pxRaf) pxRaf=requestAnimationFrame(()=>{ pxRaf=0; px.style.transform='translate3d('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px,0)'; });
          });
        }
        new IntersectionObserver(es=>{ vc.classList.toggle('vc-offscreen',!es[0].isIntersecting); },{threshold:0.05}).observe(vc);
      }
    }
  }
  $$('[data-go]').forEach(a=>a.addEventListener('click',e=>{ const id=a.getAttribute('href').slice(1), el=document.getElementById(id); if(el){ e.preventDefault(); el.scrollIntoView({behavior:REDUCE?'auto':'smooth'}); } }));
}

/* ---------- sticky scroll-driven corner-grow transition: #menu -> #events ---------- */
function initEventsWipe(){
  if(REDUCE) return;
  const menu=$('#menu'), spacer=$('#evWipeSpacer'), ev=$('#events'), wipe=$('#evWipe'), ring=$('#evWipeRing');
  if(!menu||!spacer||!ev||!wipe||!ring) return;
  let raf=0, active=false;
  const viewH=()=>Math.round((window.visualViewport&&window.visualViewport.height)||innerHeight);
  const syncSticky=()=>{
    const vh=viewH();
    const top=Math.min(0,vh-menu.offsetHeight);
    menu.style.setProperty('--menu-stick-top',top+'px');
  };
  const update=()=>{
    raf=0;
    const vh=innerHeight, vw=innerWidth;
    const sr=spacer.getBoundingClientRect();
    const er=ev.getBoundingClientRect();
    if(sr.top>=vh||er.top<=0){
      if(active){
        active=false;
        wipe.style.visibility='hidden';
        ring.style.visibility='hidden';
        ev.classList.remove('wiping');
        ev.style.clipPath='';
      }
      return;
    }
    const p=clamp((vh-sr.top)/Math.max(1,sr.height));
    const e=p*p*(3-2*p);
    const maxR=Math.hypot(vw,vh)*1.04;
    const r=e*maxR;
    const d=(r*2).toFixed(1)+'px';
    if(!active){
      active=true;
      wipe.style.visibility='visible';
      ring.style.visibility='visible';
      ev.classList.add('wiping');
    }
    wipe.style.clipPath='circle('+r.toFixed(1)+'px at 100% 100%)';
    wipe.style.backgroundPosition='0px '+(er.top%400)+'px';
    ring.style.width=d;
    ring.style.height=d;
    ring.style.opacity=String(clamp(1-(p-0.84)/0.16));
    if(p<1){
      const ox=vw-er.left, oy=vh-er.top;
      ev.style.clipPath='circle('+r.toFixed(1)+'px at '+ox.toFixed(1)+'px '+oy.toFixed(1)+'px)';
    } else if(ev.style.clipPath){
      ev.style.clipPath='';
    }
  };
  const schedule=()=>{ if(!raf) raf=requestAnimationFrame(update); };
  const onResize=()=>{ syncSticky(); schedule(); };
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',onResize,{passive:true});
  addEventListener('orientationchange',onResize,{passive:true});
  if(window.visualViewport) window.visualViewport.addEventListener('resize',onResize,{passive:true});
  if(window.ResizeObserver) new ResizeObserver(onResize).observe(menu);
  syncSticky();
  update();
}

/* ---------- start ---------- */
const heroLogo=mountLogos();
buildHero(); initMoods();
const first=moodForNow();
const ready=new Promise(res=>{ const img=$('img',layers[first]); if(img.complete) res(); else { img.addEventListener('load',res,{once:true}); img.addEventListener('error',res,{once:true}); } });
initMenu(); initVisit(); initMisc(); initCup(); initMoments(); initEventsWipe();
document.body.classList.add('loading');
runLoader(first,()=>{ setMood(first); document.body.classList.add('in-hero'); drawLogo(heroLogo,120); },ready);
})();