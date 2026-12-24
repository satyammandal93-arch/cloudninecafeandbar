/* Cloud Nine corkboard: event posters the visitor can drag around (mouse, or press-and-hold on touch). */
(function(){
  var board=document.getElementById('board'); if(!board) return;
  var CFG=window.C9_CONFIG||{}, EV=window.C9_EVENTS||[];
  var hint=null, KEY='c9-board-v1';
  var DAY=864e5, tz='Asia/Kathmandu';
  function ymd(d){ return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(d); }
  var todayS=ymd(new Date());
  function addDays(s,n){ var p=s.split('-'); var d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n)); return d.toISOString().slice(0,10); }
  function fmtTime(t){ var p=t.split(':'),h=+p[0],m=p[1]; return (h%12||12)+(m==='00'?'':':'+m)+' '+(h<12?'AM':'PM'); }
  function fmtDate(s){ var p=s.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]));
    return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}); }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }

  /* build the list: upcoming first (soonest), then recent past; drop anything older than 14 days */
  var list=EV.map(function(e,i){
    var date=e.date||addDays(todayS,e.days||0);
    return {id:'e'+i+'-'+date, title:e.title, date:date, time:e.time||'18:00', text:e.text||'', img:e.img||'', sample:!!e.sample};
  }).filter(function(e){ return e.date>=addDays(todayS,-14); });
  var up=list.filter(function(e){return e.date>=todayS;}).sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:a.time<b.time?-1:1;});
  var past=list.filter(function(e){return e.date<todayS;}).sort(function(a,b){return a.date<b.date?1:-1;});
  var items=up.concat(past);

  var els=[];
  function pinOrTape(i){ return i%2? '<i class="tapeb"></i>':'<i class="pin"></i>'; }
  items.forEach(function(e,i){
    var tonight=e.date===todayS, isPast=e.date<todayS, el=document.createElement('article');
    el.className='pst'+(tonight?' tonight':'')+(isPast?' past':''); el.dataset.id=e.id;
    var when=tonight?'Today':fmtDate(e.date);
    el.innerHTML=pinOrTape(i)+(tonight?'<span class="tag">tonight!</span>':'')+(e.sample?'<span class="smp">sample</span>':'')+
      '<div class="pb">'+(e.img?'<img src="'+esc(e.img)+'" alt="" loading="lazy" draggable="false">':'')+
      '<span class="d">'+when+' &middot; '+fmtTime(e.time)+'</span><h3>'+esc(e.title)+'</h3><p>'+esc(e.text)+'</p>'+
      (isPast?'':'<div class="ac"><button class="go" type="button" data-a="res">'+(tonight?'Reserve for tonight':'Reserve')+'</button><button type="button" data-a="cal">+ Calendar</button></div>')+'</div>';
    el._ev=e; board.appendChild(el); els.push(el);
  });
  var idea=document.createElement('article'); idea.className='pst idea'; idea.dataset.id='idea';
  var msg='Hi Cloud Nine! I have an idea for a night on the roof: '; 
  var href=CFG.whatsapp?('https://wa.me/'+String(CFG.whatsapp).replace(/\D/g,'')+'?text='+encodeURIComponent(msg)):('mailto:'+(CFG.email||'')+'?subject='+encodeURIComponent('A night on the roof')+'&body='+encodeURIComponent(msg));
  idea.innerHTML='<i class="pin"></i><div class="pb"><h3>Got a night in mind?</h3><p>Birthdays, small gatherings, a band. Tell us and we will save the table.</p><div class="ac"><a class="go" href="'+href+'" target="_blank" rel="noopener">Message us</a></div></div>';
  board.appendChild(idea); els.push(idea);

  /* ---- layout ---- */
  var saved={}; try{ saved=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){}
  var Z=10, moved=false;
  function rot(i){ var r=[-1.8,1.6,-1,2.1,-2.2,1.2,-.6,1.9]; return r[i%r.length]; }
  function layout(reset){
    var W=board.clientWidth, pad=W<600?14:30, gap=W<600?12:24, cols=W>=900?4:W>=600?3:W>=460?2:1;
    var pw=Math.floor((W-pad*2-gap*(cols-1))/cols); if(pw>(cols===1?290:270)) pw=(cols===1?290:270);
    var total=pw*cols+gap*(cols-1), x0=Math.round((W-total)/2), col=[]; for(var c=0;c<cols;c++) col.push(pad+8);
    els.forEach(function(el,i){
      el.style.setProperty('--w',pw+'px'); el.style.setProperty('--r',rot(i)+'deg'); el.style.setProperty('--ih',Math.round(pw*(W<600?.62:.6))+'px');
    });
    els.forEach(function(el,i){
      var c=0; for(var k=1;k<cols;k++) if(col[k]<col[c]) c=k;
      var x=x0+c*(pw+gap)+((i*13)%9-4), y=col[c]+((i*7)%11-5);
      var s=!reset&&saved[el.dataset.id];
      if(s){ x=s[0]*Math.max(1,W-el.offsetWidth); y=s[1]*Math.max(1,board.offsetHeight-el.offsetHeight); }
      el.style.left=Math.round(x)+'px'; el.style.top=Math.round(y)+'px'; el.style.zIndex=el.style.zIndex||String(i+1);
      col[c]+=el.offsetHeight+gap;
    });
    if(reset||!board._h){ var H=Math.max.apply(null,col)+pad; board.style.height=Math.max(H,W<600?520:360)+'px'; board._h=1; }
    if(!reset&&Object.keys(saved).length){ /* re-apply saved y against final height */
      els.forEach(function(el){ var s=saved[el.dataset.id]; if(s){ el.style.top=Math.round(s[1]*Math.max(1,board.offsetHeight-el.offsetHeight))+'px'; } });
    }
  }
  function save(){ try{ localStorage.setItem(KEY,JSON.stringify(saved)); }catch(e){} }
  var imgs=[].slice.call(board.querySelectorAll('img')), pend=imgs.length;
  imgs.forEach(function(im){ if(im.complete) pend--; else im.addEventListener('load',function(){ if(--pend<=0){ board._h=0; layout(false);} }); });
  layout(false);
  var rz; addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ board._h=0; layout(false); },150); });
  document.getElementById('tidy').addEventListener('click',function(){ saved={}; try{localStorage.removeItem(KEY);}catch(e){} board._h=0; layout(true); });

  /* ---- dragging ---- */
  var D=null;
  function startDrag(el,e){
    D.on=true; el.classList.add('drag'); el.style.zIndex=99999; try{ el.setPointerCapture(e.pointerId); }catch(_){}
    if(navigator.vibrate&&e.pointerType==='touch') navigator.vibrate(12);
    if(hint) hint.classList.add('gone');
  }
  board.addEventListener('pointerdown',function(e){
    if(e.button>0) return; var el=e.target.closest('.pst'); if(!el) return;
    if(e.target.closest('button,a')) return;
    D={el:el,id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:el.offsetLeft,oy:el.offsetTop,on:false,touch:e.pointerType==='touch',t:0};
    if(D.touch){ D.t=setTimeout(function(){ if(D&&!D.on) startDrag(el,e); },230); }
  });
  board.addEventListener('pointermove',function(e){
    if(!D||e.pointerId!==D.id) return;
    var dx=e.clientX-D.sx, dy=e.clientY-D.sy;
    if(!D.on){
      if(Math.hypot(dx,dy)>(D.touch?9:4)){ if(D.touch){ clearTimeout(D.t); D=null; return; } startDrag(D.el,e); } else return;
    }
    var W=board.clientWidth, H=board.clientHeight, el=D.el;
    el.style.left=Math.max(-10,Math.min(W-el.offsetWidth+10,D.ox+dx))+'px';
    el.style.top=Math.max(-6,Math.min(H-el.offsetHeight+6,D.oy+dy))+'px';
  });
  function end(e){
    if(!D||(e&&e.pointerId!==D.id)) return; clearTimeout(D.t);
    if(D.on){ var el=D.el, W=board.clientWidth, H=board.clientHeight;
      el.classList.remove('drag'); el.style.zIndex=String(++Z+10);
      var cl=function(v){return Math.max(0,Math.min(1,v));}; saved[el.dataset.id]=[ +cl(el.offsetLeft/Math.max(1,W-el.offsetWidth)).toFixed(4), +cl(el.offsetTop/Math.max(1,H-el.offsetHeight)).toFixed(4) ]; save(); }
    D=null;
  }
  board.addEventListener('pointerup',end); board.addEventListener('pointercancel',end);
  board.addEventListener('touchmove',function(e){ if(D&&D.on) e.preventDefault(); },{passive:false});
  board.addEventListener('contextmenu',function(e){ if(e.target.closest('.pst')&&D&&D.on) e.preventDefault(); });
  if(matchMedia('(pointer:coarse)').matches){ var cs=document.getElementById('csub'); if(cs) cs.innerHTML=cs.innerHTML.replace('Move the posters around','Press and hold a poster to move it'); }

  /* ---- buttons ---- */
  function ics(e){
    var d=e.date.replace(/-/g,''), t=e.time.replace(':','')+'00', eh=(+e.time.split(':')[0]+3), end=(eh>23?23:eh), et=String(end).padStart(2,'0')+e.time.split(':')[1]+'00';
    var L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Cloud Nine//Events//EN','BEGIN:VEVENT','UID:'+e.id+'@cloudnine','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),
      'DTSTART;TZID=Asia/Kathmandu:'+d+'T'+t,'DTEND;TZID=Asia/Kathmandu:'+d+'T'+et,'SUMMARY:'+e.title+' at Cloud Nine','LOCATION:Cloud Nine Café and Bar\\, Biratnagar',
      'DESCRIPTION:'+(e.text||'').replace(/[,;]/g,'\\$&'),'END:VEVENT','END:VCALENDAR'];
    var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([L.join('\r\n')],{type:'text/calendar'})); a.download='cloud-nine-'+e.date+'.ics';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500);
  }
  board.addEventListener('click',function(ev){
    var b=ev.target.closest('button[data-a]'); if(!b) return; var e=b.closest('.pst')._ev;
    if(b.dataset.a==='cal') return ics(e);
    var fd=document.getElementById('f-date'), ft=document.getElementById('f-time'), fn=document.getElementById('f-note');
    if(fd) fd.value=e.date; if(ft) ft.value=e.time; if(fn) fn.value='For: '+e.title+' ('+fmtDate(e.date)+')';
    var v=document.getElementById('visit'); if(v) v.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    setTimeout(function(){ var n=document.getElementById('f-name'); if(n) n.focus({preventScroll:true}); },700);
  });
})();
