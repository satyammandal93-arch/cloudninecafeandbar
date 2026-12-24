/* Cloud Nine moments scrapbook: the photo cards can be dragged around (mouse, or press-and-hold on touch). */
(function(){
  var board=document.getElementById('mstrip'); if(!board) return;
  var els=[].slice.call(board.querySelectorAll('.pol')); if(!els.length) return;
  els.forEach(function(el,i){ el.dataset.id='m'+i; });
  var KEY='c9-moments-v1', saved={}, Z=10;
  try{ localStorage.removeItem(KEY); }catch(e){}   /* tidy on every refresh: moved cards are only remembered until the page is reloaded */
  function layout(reset){
    var W=board.clientWidth, small=W<700, gap=small?14:26, minW=small?150:225, pad=small?4:10;
    var cols=Math.max(2,Math.min(6,Math.floor((W-pad*2+gap)/(minW+gap)))), pw=Math.min(250,Math.floor((W-pad*2-gap*(cols-1))/cols));
    els.forEach(function(el){ el.style.setProperty('--w',pw+'px'); });
    /* rows are filled evenly and every row is centred (8 cards on 6 columns become 4 + 4, not 6 + 2) */
    var n=els.length, rows=Math.ceil(n/cols), per=Math.ceil(n/rows), y=pad+16, bottom=y;
    for(var r=0;r<rows;r++){
      var row=els.slice(r*per,(r+1)*per); if(!row.length) break;
      var rowW=row.length*pw+(row.length-1)*gap, x0=Math.round((W-rowW)/2), rh=0;
      row.forEach(function(el,k){
        var i=r*per+k, x=x0+k*(pw+gap)+((i*11)%13-6), yy=y+((i*17)%23-8), s=!reset&&saved[el.dataset.id];
        if(s){ x=s[0]*Math.max(1,W-el.offsetWidth); yy=s[1]*Math.max(1,(board._H||1)-el.offsetHeight); }
        el.style.left=Math.round(x)+'px'; el.style.top=Math.round(yy)+'px';
        rh=Math.max(rh,el.offsetHeight);
      });
      y+=rh+gap+10; bottom=y;
    }
    var H=bottom+pad; board._H=Math.max(H,small?420:360); board.style.height=board._H+'px';
    if(!reset){ els.forEach(function(el){ var s=saved[el.dataset.id]; if(s) el.style.top=Math.round(s[1]*Math.max(1,board._H-el.offsetHeight))+'px'; }); }
  }
  layout(false);
  var rz; addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ layout(false); },150); });
  addEventListener('load',function(){ layout(false); });
  var tidy=document.getElementById('mtidy');
  if(tidy) tidy.addEventListener('click',function(){ saved={}; try{localStorage.removeItem(KEY);}catch(e){} layout(true); });
  if(matchMedia('(pointer:coarse)').matches){ var h=document.getElementById('mhint'); if(h) h.textContent='press and hold a card, then move it'; }

  var D=null;
  function startDrag(el,e){ D.on=true; el.classList.add('drag'); try{ el.setPointerCapture(e.pointerId); }catch(_){} if(navigator.vibrate&&e.pointerType==='touch') navigator.vibrate(12); var h=document.getElementById('mhint'); if(h) h.style.opacity='0'; }
  board.addEventListener('pointerdown',function(e){
    if(e.button>0) return; var el=e.target.closest('.pol'); if(!el) return;
    D={el:el,id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:el.offsetLeft,oy:el.offsetTop,on:false,touch:e.pointerType==='touch',t:0};
    if(D.touch) D.t=setTimeout(function(){ if(D&&!D.on) startDrag(el,e); },230);
  });
  board.addEventListener('pointermove',function(e){
    if(!D||e.pointerId!==D.id) return;
    var dx=e.clientX-D.sx, dy=e.clientY-D.sy;
    if(!D.on){ if(Math.hypot(dx,dy)>(D.touch?9:4)){ if(D.touch){ clearTimeout(D.t); D=null; return; } startDrag(D.el,e); } else return; }
    var W=board.clientWidth, H=board.clientHeight, el=D.el;
    el.style.left=Math.max(-14,Math.min(W-el.offsetWidth+14,D.ox+dx))+'px';
    el.style.top=Math.max(-10,Math.min(H-el.offsetHeight+30,D.oy+dy))+'px';
  });
  function end(e){
    if(!D||(e&&e.pointerId!==D.id)) return; clearTimeout(D.t);
    if(D.on){ var el=D.el, W=board.clientWidth, H=board.clientHeight, cl=function(v){return Math.max(0,Math.min(1,v));};
      el.classList.remove('drag'); el.style.zIndex=String(++Z+10);
      saved[el.dataset.id]=[ +cl(el.offsetLeft/Math.max(1,W-el.offsetWidth)).toFixed(4), +cl(el.offsetTop/Math.max(1,H-el.offsetHeight)).toFixed(4) ];
      }
    D=null;
  }
  board.addEventListener('pointerup',end); board.addEventListener('pointercancel',end);
  board.addEventListener('touchmove',function(e){ if(D&&D.on) e.preventDefault(); },{passive:false});


  /* every card drifts gently in its own random direction, like paper in a breeze; a dragged card stays put, then drifts again from where it lands */
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches, vis=true;
  if(!reduce){
    var F=els.map(function(el,i){ var r=function(a,b){ return a+Math.random()*(b-a); };
      return {el:el,ax:r(5,10),ay:r(5,10),ar:r(.8,1.6),px:r(0,6.28),py:r(0,6.28),pr:r(0,6.28),wx:r(.35,.8),wy:r(.3,.75),wr:r(.3,.6)}; });
    if('IntersectionObserver' in window) new IntersectionObserver(function(en){ vis=en[0].isIntersecting; if(vis) requestAnimationFrame(loop); },{rootMargin:'120px'}).observe(board);
    var t0=performance.now();
    var loop=function(now){
      if(!vis) return; var t=(now-t0)/1000;
      F.forEach(function(f){ if(f.el.classList.contains('drag')) return; var s=f.el.style;
        s.setProperty('--fx',(Math.sin(t*f.wx+f.px)*f.ax).toFixed(1)+'px');
        s.setProperty('--fy',(Math.sin(t*f.wy+f.py)*f.ay).toFixed(1)+'px');
        s.setProperty('--fr',(Math.sin(t*f.wr+f.pr)*f.ar).toFixed(2)+'deg'); });
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* the torn bottom edge straightens as the tour comes in, and tears again when you scroll back */
  var tour=document.getElementById('tour'), mom=document.getElementById('moments'), q=0;
  if(tour&&mom){
    var edge=function(){ q=0; var r=tour.getBoundingClientRect().top, s=Math.max(0,Math.min(1,r/(innerHeight*.6))); s=s*s*(3-2*s); mom.style.setProperty('--tb',s.toFixed(3)); };
    addEventListener('scroll',function(){ if(!q) q=requestAnimationFrame(edge); },{passive:true});
    addEventListener('resize',edge); edge();
  }
})();