(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=$('.resort'),dock=$('.dock');
  const sections=[...document.querySelectorAll('.lodging,.outings')];
  const exterior=$('#winter'),shade=$('.veil');
  let last=-1;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function enterRoom(progress){
    if(progress===last)return;
    last=progress;
    const zoom=reduced.matches?0:progress;
    exterior.style.transform='translate3d(0,'+(-zoom*24)+'%,0) scale('+(1+.84*zoom)+')';
    shade.style.backgroundColor='rgba(6,22,37,'+(clamp(progress*2.7)*.44)+')';
    dock.hidden=progress<.91;
  }
  let pending=false;
  function paint(){
    pending=false;
    const height=stage.offsetHeight;
    enterRoom(clamp(scrollY/height));
    if(reduced.matches)return;
    for(const block of sections){
      const r=block.getBoundingClientRect();
      if(r.bottom<0||r.top>innerHeight)continue;
      block.style.setProperty('--s',((innerHeight-r.top)/(r.height+innerHeight)-.5).toFixed(4));
      block.style.setProperty('--entry',Math.min(1,(innerHeight-r.top)/innerHeight*1.65).toFixed(4));
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(paint)}}
  addEventListener('scroll',schedule,{passive:true});
  function reset(){last=-1;schedule()}
  addEventListener('resize',reset);
  reduced.addEventListener('change',reset);
  paint();
})();
