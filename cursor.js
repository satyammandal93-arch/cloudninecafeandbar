/* Cloud Nine mood-aware cloud cursor: sun by day, warm sun at golden hour, moon at night. Desktop mouse only. */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const css=document.createElement('style');
  css.textContent=`
  html.c9cur,html.c9cur *{cursor:none!important}
  html.c9cur input,html.c9cur textarea{cursor:text!important}
  #c9cur{position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;z-index:99999;pointer-events:none;opacity:0;transition:opacity .25s;will-change:transform}
  #c9cur.on{opacity:1}
  #c9cur .in{width:100%;height:100%;transition:transform .25s cubic-bezier(.2,.8,.2,1)}
  #c9cur .in{transform-origin:50% 50%}
  #c9cur .rays{transform-origin:24px 24px;animation:c9spin 14s linear infinite}
  @keyframes c9spin{to{transform:rotate(360deg)}}
  #c9cur.hov .in{transform:scale(.8)}
  #c9cur.hov .halo{opacity:0}
  
  #c9cur.down .in{transform:scale(.88)}
  #c9cur .in{position:relative}
  #c9cur .halo{position:absolute;inset:-16px;border-radius:50%;pointer-events:none;-webkit-backdrop-filter:blur(9px) saturate(1.5) brightness(1.08);backdrop-filter:blur(9px) saturate(1.5) brightness(1.08);background:radial-gradient(circle at 38% 32%,rgba(255,255,255,.16),rgba(255,255,255,.05) 45%,transparent 70%);transition:opacity .25s;-webkit-mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.75) 28%,rgba(0,0,0,.3) 52%,transparent 72%);mask:radial-gradient(circle,#000 0%,rgba(0,0,0,.75) 28%,rgba(0,0,0,.3) 52%,transparent 72%)}
  #c9cur svg{position:relative;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 7px rgba(5,10,20,.28))}
  #c9cur .m{opacity:0;transition:opacity .6s}
  body[data-mood=day] #c9cur .m-day,body[data-mood=golden] #c9cur .m-golden,body[data-mood=night] #c9cur .m-night{opacity:1}
  body:not([data-mood]) #c9cur .m-day{opacity:1}
  #c9cur .tw{animation:c9tw 2.4s ease-in-out infinite}
  @keyframes c9tw{50%{opacity:.25}}
  .c9puff{position:fixed;left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;pointer-events:none;z-index:99998;background:#fff4e6;will-change:transform,opacity}
  `;
  document.head.appendChild(css);
  const el=document.createElement('div'); el.id='c9cur';
  el.innerHTML=`<div class="in"><i class="halo"></i><svg viewBox="0 0 48 48" aria-hidden="true">
    <g class="m m-day"><g class="rays" stroke="#FFC857" stroke-width="2.8" stroke-linecap="round"><path d="M24 5v5M24 38v5M5 24h5M38 24h5M10.6 10.6l3.5 3.5M33.9 33.9l3.5 3.5M10.6 37.4l3.5-3.5M33.9 14.1l3.5-3.5"/></g>
      <circle cx="24" cy="24" r="10.5" fill="#FFC857"/></g>
    <g class="m m-golden"><circle cx="24" cy="24" r="16" fill="#F25C7A" opacity=".45" style="filter:blur(4px)"/>
      <circle cx="24" cy="24" r="11.5" fill="#FF8A3D"/></g>
    <g class="m m-night"><path d="M29 6a17 17 0 1 0 12 28A14 14 0 0 1 29 6z" fill="#FFF4E6"/>
      <path class="tw" d="M38 8l1 2.6L41.6 12 39 13l-1 2.6L37 13l-2.6-1L37 10.6z" fill="#FFF4E6"/><circle class="tw" cx="42" cy="22" r="1.5" fill="#FFF4E6" style="animation-delay:.9s"/></g>
  </svg></div>`;
  document.body.appendChild(el);
  document.documentElement.classList.add('c9cur');
  const N=0, puffs=[];
  for(let i=0;i<N;i++){const p=document.createElement('i');p.className='c9puff';p.style.opacity=0;document.body.appendChild(p);puffs.push({p,x:0,y:0});}
  let mx=-100,my=-100,x=-100,y=-100,seen=false;
  addEventListener('mousemove',e=>{mx=e.clientX;my=e.clientY;if(!seen){seen=true;x=mx;y=my;puffs.forEach(o=>{o.x=mx;o.y=my});el.classList.add('on');}
    el.classList.toggle('hov',!!e.target.closest&&!!e.target.closest('a,button,summary,select,label,[role=button],.add'));},{passive:true});
  document.addEventListener('mouseleave',()=>el.classList.remove('on'));
  document.addEventListener('mouseenter',()=>{if(seen)el.classList.add('on')});
  addEventListener('mousedown',()=>el.classList.add('down'));
  addEventListener('mouseup',()=>el.classList.remove('down'));
  function tick(){
    x+=(mx-x)*(reduce?1:.35); y+=(my-y)*(reduce?1:.35);
    el.style.transform=`translate(${x}px,${y}px)`;
    let px=x,py=y;
    puffs.forEach((o,i)=>{o.x+=(px-o.x)*.28;o.y+=(py-o.y)*.28;px=o.x;py=o.y;
      const f=1-(i+1)/(N+1), moving=Math.hypot(mx-o.x,my-o.y)>3;
      o.p.style.opacity=seen&&moving?(f*.55).toFixed(2):0;
      o.p.style.transform=`translate(${o.x+4}px,${o.y+4}px) scale(${(f*.9+.1).toFixed(2)})`;});
    requestAnimationFrame(tick);
  }
  tick();
})();
