/* Cloud Nine tour: scroll scrubs a pre-loaded frame sequence (same idea as the Arcadia film).
   Frames download quietly in the background from page load, so by the time the visitor
   reaches this section they are already stored; only a small window is decoded at once. */
(function(){
  var sec=document.getElementById('tour'); if(!sec) return;
  var stage=document.getElementById('tstage'), cv=document.getElementById('tcv'), cx=cv.getContext('2d');
  var lines=[].slice.call(sec.querySelectorAll('.tvl')), bar=document.getElementById('tprog'),
      hint=document.getElementById('thint'), wait=document.getElementById('twait');
  var CF=window.C9_TOURFRAMES||{}, FPS=CF.fps||16, N=CF.count||353, TOTAL=(N-1)/FPS;
  var REDUCE=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var NET=navigator.connection||{}, SAVE=!!NET.saveData||/(^|-)(2g|3g)$/.test(NET.effectiveType||'');
  var phone=matchMedia('(max-width:700px), (max-aspect-ratio:3/4)').matches;
  var DIR=phone?'frames-phone':'frames-web';
  var BASE='';
  var url=function(i){return BASE+DIR+'/f'+String(i+1).padStart(4,'0')+'.webp';};
  stage.style.backgroundImage='url('+url(0)+')';
  /* find the frames even if the zip was unpacked into an extra folder */
  function probe(cb){ var bases=['','cloud9-tour-frames/','frames/','cloud9-site/']; (function next(k){ if(k>=bases.length){ cb(); return; } var im=new Image(); im.onload=function(){ BASE=bases[k]; stage.style.backgroundImage='url('+url(0)+')'; cb(); }; im.onerror=function(){ next(k+1); }; im.src=bases[k]+DIR+'/f0001.webp'; })(0); }

  /* ---- scroll timeline, measured in screen heights; tune these to taste ---- */
  var MAXV=1.3; /* the film never runs faster than this many screens per second, however hard you flick the wheel */
  var R=.20, RF=.08, T=[], U=0;   /* R: screens per second of film; RF: faster pass over the weak stretch */
  function hold(t,len){T.push({k:0,t:t,a:U,b:U+len});U+=len;}
  function move(t0,t1,r){var len=(t1-t0)*r;T.push({k:1,t0:t0,t1:t1,a:U,b:U+len});U+=len;}
  hold(0,.25); move(0,4,R); hold(4,.3); move(4,7.2,R); hold(7.2,.3); move(7.2,9.6,R); move(9.6,11.4,RF);
  move(11.4,12.6,R); hold(12.6,.3); move(12.6,TOTAL,R); hold(TOTAL,.4);
  var UF=U, WR=phone?(REDUCE?1.2:2.0):(REDUCE?1.4:2.4); U+=WR;   /* after the film: the cafe's story is written out as you scroll (WR screens), then the menu slides up over the last frame */
  function timeAt(u){
    for(var i=0;i<T.length;i++){var s=T[i]; if(u<=s.b){ return s.k? s.t0+(s.t1-s.t0)*(u-s.a)/(s.b-s.a) : s.t; }}
    return TOTAL;
  }
  function setH(){ var vh=stage.offsetHeight||innerHeight; VH=vh; sec.style.height=Math.round((U+2)*vh)+'px'; document.documentElement.style.setProperty('--tvh',vh+'px'); }
  setH();
  addEventListener('resize',setH,{passive:true});
  addEventListener('orientationchange',setH,{passive:true});


  /* ---- floating notes ---- */
  var NOTES=(window.C9_TOURNOTES||[]).map(function(n){ return n; }), nEls=[];
  function sunsetMin(ds){
    var R=Math.PI/180, lat=26.4525, lon=87.2718, tz=5.75, p=ds.split('-').map(Number), y=p[0], m=p[1], dd=p[2];
    var Nn=Math.floor(275*m/9)-Math.floor((m+9)/12)*(1+Math.floor((y-4*Math.floor(y/4)+2)/3))+dd-30, lh=lon/15, t=Nn+((18-lh)/24);
    var M=0.9856*t-3.289, L=M+1.916*Math.sin(M*R)+0.020*Math.sin(2*M*R)+282.634; L=(L%360+360)%360;
    var RA=Math.atan(0.91764*Math.tan(L*R))/R; RA=(RA%360+360)%360; RA+=Math.floor(L/90)*90-Math.floor(RA/90)*90; RA/=15;
    var sd=0.39782*Math.sin(L*R), cd=Math.cos(Math.asin(sd)), ch=(Math.cos(90.833*R)-sd*Math.sin(lat*R))/(cd*Math.cos(lat*R));
    var H=Math.acos(Math.max(-1,Math.min(1,ch)))/R/15, T=H+RA-0.06571*t-6.622, UT=(T-lh)%24; if(UT<0) UT+=24;
    return Math.round(((UT+tz)%24)*60);
  }
  function clock(mm){ var h=Math.floor(mm/60), mi=mm%60; return ((h+11)%12+1)+':'+String(mi).padStart(2,'0')+' '+(h>=12?'PM':'AM'); }
  var sunMin=sunsetMin(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu'}).format(new Date()));
  var fill=function(s){ return String(s).replace('{sunset}',clock(sunMin)).replace('{golden}',clock(Math.floor((sunMin-50)/15)*15)); };
  var esc=function(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); };
  var holder=document.getElementById('tfloat');
  /* tidy placement: every note on a side sits in one of two fixed slots (top / middle) at the same margin, so nothing scatters or overlaps */
  var SLOTS=phone?[17,43]:[14,36,58], MARG=phone?3:4, taken={l:[[],[],[]],r:[[],[],[]]}, plan=[];
  NOTES.forEach(function(n,i){
    if(phone&&n.m===0) return;
    var rows=taken[n.side==='l'?'l':'r'], s=-1, a=n.t[0]-.35, b=n.t[1]+.35;
    var ord=n.l?[0,1]:[2,1,0]; for(var oi=0;oi<ord.length&&s<0;oi++){ var k=ord[oi]; if(k>=SLOTS.length) continue; var clash=rows[k].some(function(q){ return a<q[1]&&b>q[0]; }); if(!clash) s=k; }
    if(s<0) return;
    rows[s].push([a,b]); plan[i]=s;
  });
  if(holder) NOTES.forEach(function(n,i){
    if(plan[i]==null) return;
    var el=document.createElement(n.link?'a':'div'); el.className='tfn'; if(n.link){ el.href=n.link; if(/^http/.test(n.link)){ el.target='_blank'; el.rel='noopener'; } }
    var x=phone&&n.mx!=null?n.mx:n.x, y=phone&&n.my!=null?n.my:n.y;
    el.style[n.side==='l'?'left':'right']=MARG+'%'; el.style.top=SLOTS[plan[i]]+'%';
    el.innerHTML='<div class="tfi" style="--dl:'+(-i*.9)+'s"><i class="tft"></i><div class="tfp"><b>'+esc(fill(n.b))+'</b><span>'+esc(fill(n.s))+'</span>'+(n.l?'<ul>'+n.l.map(function(x){var p=String(x).split('|');return '<li>'+esc(p[0])+(p[1]?'<i>'+esc(p[1])+'</i>':'')+'</li>';}).join('')+'</ul>':'')+(n.cta?'<em>'+esc(n.cta)+' &rarr;</em>':'')+'</div></div>';
    holder.appendChild(el); nEls.push({el:el,a:n.t[0],b:n.t[1],sp:n.sp||10,r:(n.side==='l'?1:-1)*(1+(i%3)*.5),on:false});
  });
  function updNotes(t){
    nEls.forEach(function(n){ var on=!broken&&t>=n.a&&t<n.b; if(on!==n.on){ n.on=on; n.el.classList.toggle('on',on); }
      if(on) n.el.style.transform='translate3d(0,'+(REDUCE?0:-(t-n.a)*n.sp).toFixed(1)+'px,0) rotate('+n.r+'deg)'; });
  }

  /* ---- the story, written out as you scroll ---- */
  var ab=document.getElementById('tabout'), abP=ab?[].slice.call(ab.querySelectorAll('p')):[], abT=abP.map(function(p){ return p.textContent.trim(); }), abL=abT.reduce(function(a,s){ return a+s.length; },0), abN=-1;
  abP.forEach(function(p,i){ p.innerHTML='<span class="d"></span><span class="h"></span>'; p.querySelector('.h').textContent=abT[i]; });
  function writeStory(cur){
    if(!ab) return; var w=Math.max(0,Math.min(1,(cur-UF)/WR)), on=!broken&&w>.015;
    stage.classList.toggle('wr',on);
    ab.style.setProperty('--wo',on?Math.min(1,w/.1).toFixed(3):0);
    var n=Math.round(Math.min(1,w/.96)*abL); if(n===abN) return; abN=n;
    var left=n, act=-1; abP.forEach(function(p,i){ var s=abT[i], k=Math.max(0,Math.min(s.length,left)); left-=s.length;
      p.firstChild.textContent=s.slice(0,k); p.lastChild.textContent=s.slice(k); p.classList.toggle('act',k>0&&k<s.length||(k===s.length&&left<=0&&n<abL&&false)); if(k>0&&k<=s.length&&left<=0) act=i; });
    abP.forEach(function(p,i){ p.classList.toggle('act',i===act&&n<abL); });
  }

  /* ---- frame storage ---- */
  var blobs=new Array(N), tries=new Array(N), pend={}, bmps={}, dec={}, nDec=0, inflight=0, MAXF=phone?4:6, fetching=false;
  var curF=0, W=0, H=0, DPR=1, secTop=0, VH=innerHeight, tgt=0, cur=0, raf=0, near=false;
  function active(){ var r=sec.getBoundingClientRect(); return r.top<VH*2.2 && r.bottom>-VH*1.2; }
  function pick(){
    if(active()){ for(var i=Math.max(0,curF-6);i<Math.min(N,curF+70);i++) if(!blobs[i]&&!pend[i]&&(tries[i]||0)<3) return i; }
    for(var j=0;j<N;j++) if(!blobs[j]&&!pend[j]&&(tries[j]||0)<3) return j;
    return -1;
  }
  var FILE=location.protocol==='file:', TOUR_V='c9-tour-v1', nLoaded=0, nFail=0, broken=false;
  var cacheP=(!FILE&&window.caches)?caches.open(TOUR_V).catch(function(){return null;}):Promise.resolve(null);
  if(!FILE&&window.caches){ caches.keys().then(function(ks){ ks.forEach(function(k){ if(/^c9-tour-/.test(k)&&k!==TOUR_V) caches.delete(k); }); }).catch(function(){}); }
  /* a frame comes from the browser cache if we have it, otherwise from the network (and is then cached for next visit) */
  function getBlob(i){
    var u=url(i);
    return cacheP.then(function(c){
      var net=function(){ return fetch(u).then(function(r){ if(!r.ok) throw 0; if(c) c.put(u,r.clone()).catch(function(){}); return r.blob(); }); };
      return c? c.match(u).then(function(hit){ return hit? hit.blob() : net(); }) : net();
    });
  }
  function loadOne(i,cb){
    if(FILE){ var im=new Image(); im.onload=function(){ bmps[i]=im; blobs[i]=true; cb(true); }; im.onerror=function(){ cb(false); }; im.src=url(i); return; }
    getBlob(i).then(function(b){ blobs[i]=b; cb(true); },function(){ cb(false); });
  }
  function progress(){
    var pct=Math.round(nLoaded/N*100);
    wait.textContent='Loading the view\u2026 '+pct+'%';
  }
  function fallback(){ /* frames are missing: show one still instead of hanging */
    if(broken) return; broken=true; document.documentElement.classList.add('tb'); try{ console.warn('[tour] frames not found at '+DIR+'/ - showing a still. Put the frames-web and frames-phone folders next to index.html.'); }catch(e){} sec.style.height='100svh'; stage.style.backgroundImage='url(media/tour-poster.jpg)';
    wait.hidden=true; hint.classList.add('gone'); lines.forEach(function(l){ l.classList.remove('on'); }); lines[lines.length-1].classList.add('on'); bar.parentNode.hidden=true; cv.style.display='none';
  }
  function pump(){
    while(inflight<MAXF&&!broken){
      var i=pick(); if(i<0) break;
      pend[i]=1; inflight++;
      (function(i){
        loadOne(i,function(ok){
          if(ok){ nLoaded++; } else { tries[i]=(tries[i]||0)+1; if(tries[i]>=3){ nFail++; if(i===0||nFail>=6) fallback(); } }
          delete pend[i]; inflight--; progress(); pump(); decodeAround(); if(Math.abs(i-curF)<40) schedule();
        });
      })(i);
    }
  }
  function decode(i){
    dec[i]=1; nDec++;
    var done=function(bm){ delete dec[i]; nDec--; if(bm){ if(Math.abs(i-curF)>80){ bm.close&&bm.close(); } else { bmps[i]=bm; } } decodeAround(); schedule(); };
    if(window.createImageBitmap){ createImageBitmap(blobs[i]).then(done,function(){done(null);}); }
    else { var im=new Image(), u=URL.createObjectURL(blobs[i]); im.onload=function(){URL.revokeObjectURL(u); done(im);}; im.onerror=function(){done(null);}; im.src=u; }
  }
  function decodeAround(){
    if(!active()) return;
    var lo=Math.max(0,curF-10), hi=Math.min(N-1,curF+36);
    for(var i=lo;i<=hi&&nDec<4;i++){ if(blobs[i]&&!bmps[i]&&!dec[i]&&!FILE) decode(i); }
    if(!FILE) for(var k in bmps){ if(k<curF-26||k>curF+80){ var b=bmps[k]; delete bmps[k]; b.close&&b.close(); } }
  }

  /* ---- drawing ---- */
  function size(){
    var r=stage.getBoundingClientRect(); DPR=Math.min(devicePixelRatio||1,1.5);
    W=Math.round(r.width*DPR); H=Math.round(r.height*DPR); if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
    VH=innerHeight; setH();
  }
  function frameFor(f){
    if(bmps[f]) return bmps[f];
    for(var d=1;d<=30;d++){ if(bmps[f-d]) return bmps[f-d]; if(bmps[f+d]) return bmps[f+d]; }
    return null;
  }
  function draw(f){
    var im=frameFor(f); if(!im) return false;
    var iw=im.width, ih=im.height, s=Math.max(W/iw,H/ih), dw=iw*s, dh=ih*s;
    cx.imageSmoothingEnabled=true; cx.imageSmoothingQuality='high';
    cx.drawImage(im,(W-dw)/2,(H-dh)/2,dw,dh); return true;
  }
  function render(){
    raf=0;
    var now=performance.now(), dt=Math.min(.05,(now-(render.t||now))/1000||.016); render.t=now;
    if(REDUCE){ cur=tgt; } else { var step=(tgt-cur)*.14, cap=MAXV*dt; cur+=Math.max(-cap,Math.min(cap,step)); if(Math.abs(tgt-cur)<.0006) cur=tgt; }
    var t=timeAt(cur), f=Math.max(0,Math.min(N-1,Math.round(t*FPS)));
    curF=f; decodeAround(); pump();
    var ok=draw(f);
    wait.hidden=broken||ok||!!bmps[f]||!active();
    updNotes(t); writeStory(cur);
    if(!broken) lines.forEach(function(l){ l.classList.toggle('on', t>=+l.dataset.in && t<+l.dataset.out); });
    bar.style.width=Math.min(100,cur/U*100)+'%';
    hint.classList.toggle('gone',cur>.12);
    if(cur!==tgt) schedule(); else render.t=0;
  }
  function schedule(){ if(!raf) raf=requestAnimationFrame(render); }
  function onScroll(){
    var u=-sec.getBoundingClientRect().top/(VH||innerHeight); tgt=Math.max(0,Math.min(U,u));
    if(active()) schedule();
  }

  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',function(){ size(); onScroll(); schedule(); });
  size(); onScroll(); cur=tgt; schedule();
  /* start the quiet download once the page itself has loaded; slow connections wait until the section is close */
  try{ console.info('[tour] frames:',DIR,N,'@',FPS,'fps; section height',sec.offsetHeight+'px','; reduced motion:',REDUCE,'; file mode:',FILE); }catch(e){}
  function start(){ if(fetching) return; fetching=true; probe(function(){ progress(); pump(); }); }
  function boot(){ if(SAVE){ var iv=setInterval(function(){ if(active()){ clearInterval(iv); start(); } },700); } else start(); }
  /* start right after the page is usable (not after every video has finished): the first screen gets a head start, then the frames stream in */
  if(document.readyState==='loading') addEventListener('DOMContentLoaded',function(){ setTimeout(boot,1200); }); else setTimeout(boot,1200);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) schedule(); });
})();