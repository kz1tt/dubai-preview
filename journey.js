(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const phone=matchMedia('(pointer:coarse), (max-width:840px)');
  const nativeScroll=CSS.supports('animation-timeline: scroll(root block)')&&CSS.supports('animation-range: 0px 100px');
  const stage=$('.resort'),dock=$('.dock');
  const sections=[...document.querySelectorAll('.lodging,.outings')];
  const exterior=$('#winter'),shade=$('.veil');
  let last=-1;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function enterRoom(progress){
    if(progress===last)return;
    last=progress;
    if(!reduced.matches&&!(phone.matches&&nativeScroll)){
      exterior.style.transform='translate3d(0,'+(-progress*24)+'%,0) scale('+(1+.84*progress)+')';
      shade.style.backgroundColor='rgba(6,22,37,'+(clamp(progress*2.7)*.44)+')';
    }
    const hideDock=progress<.91;
    if(dock.hidden!==hideDock)dock.hidden=hideDock;
  }
  let pending=false;
  function paint(){
    pending=false;
    const height=stage.offsetHeight;
    const viewport=phone.matches?height:innerHeight;
    const progress=clamp(scrollY/height);
    if(!reduced.matches){
      const rects=sections.map(block=>block.getBoundingClientRect());
      rects.forEach((r,i)=>{
        if(r.bottom<0||r.top>viewport)return;
        sections[i].style.setProperty('--s',((viewport-r.top)/(r.height+viewport)-.5).toFixed(4));
      });
    }
    enterRoom(progress);
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',schedule,{passive:true});
  function reset(){
    last=-1;
    exterior.style.removeProperty('transform');
    shade.style.removeProperty('background-color');
    schedule();
  }
  new ResizeObserver(schedule).observe(stage);
  phone.addEventListener('change',reset);
  reduced.addEventListener('change',reset);
  paint();
})();
