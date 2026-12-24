/* hand-drawn arrows for .note elements; draws itself when scrolled into view */
(function(){
  const A={
    curve:{d:'M6 66C12 34 44 14 92 12',h:'M78 2L93 12L80 25'},
    swoop:{d:'M10 8C60 2 100 26 90 62',h:'M78 50L90 64L104 52'},
    bend:{d:'M6 14C42 0 84 16 102 54',h:'M89 47L103 55L102 38'},
    right:{d:'M6 40C26 10 58 10 94 36',h:'M80 33L95 37L92 22'},
    loop:{d:'M8 62C20 14 58 8 56 36C54 60 22 56 34 34C46 14 92 16 106 58',h:'M95 50L106 60L109 44',dash:true}
  };
  document.querySelectorAll('.note[data-a]').forEach(n=>{
    const a=A[n.dataset.a]||A.curve, ns='http://www.w3.org/2000/svg';
    const s=document.createElementNS(ns,'svg'); s.setAttribute('viewBox','0 0 120 72'); s.setAttribute('aria-hidden','true');
    const p=document.createElementNS(ns,'path'); p.setAttribute('d',a.d); p.setAttribute('class',a.dash?'dsh':'ln'); if(!a.dash) p.setAttribute('pathLength','1');
    const q=document.createElementNS(ns,'path'); q.setAttribute('d',a.h); q.setAttribute('class','hd'); q.setAttribute('pathLength','1');
    s.append(p,q); n.appendChild(s);
    if(a.dash) q.style.cssText='stroke-dasharray:none;stroke-dashoffset:0;opacity:0;transition:opacity .4s 1.5s';
    n.setAttribute('aria-hidden','true');
  });
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} }),{threshold:.6});
  document.querySelectorAll('.note:not([data-manual])').forEach(n=>io.observe(n));
  new MutationObserver(()=>{}).observe(document.body,{attributes:true});
})();
