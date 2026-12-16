(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const scene=$('.weekend'),sky=$('.resort'),plane=$('#post-plane'),seal=$('.postmark');
  const paper=$('.prints'),trail=$('#post-track'),reveal=$('#post-reveal'),layer=$('.post-route');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const limit=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>x*x*(3-2*x);
  let length=0,flightHeight=0,zoom=1,ink=0,queued=false,last=-1,measureId,mobile=false;
  // Measure only when the composition changes, never during a touch scroll.
  function measure(){
    const base=scene.getBoundingClientRect(),origin=$('.flight').getBoundingClientRect();
    const card=paper.getBoundingClientRect(),w=base.width;
    flightHeight=sky.offsetHeight;
    zoom=origin.width/216;
    const sx=origin.left-base.left+176*zoom,sy=origin.top-base.top+29*zoom;
    const endX=card.left-base.left+.95*card.width;
    // Measure the destination before its scroll translation, even on a toolbar resize.
    const transform=getComputedStyle(paper).transform;
    const shift=transform==='none'?0:new DOMMatrixReadOnly(transform).m42;
    const endY=card.top-shift-base.top+.06*card.height;
    mobile=w<=850;
    const edge=mobile?w-12:w*.963;
    const turn=Math.min(146,w*.123);
    const loopX=endX-turn*.96;
    const loopY=endY-Math.min(84,flightHeight*.09);
    // The flight stays in the margin on phones, clear of the two main actions.
    const d=mobile?
      'M'+sx+' '+sy+' C'+(sx+42*zoom)+' '+(sy-35*zoom)+' '+edge+' '+sy+' '+edge+' '+(sy+58)+
      ' L'+edge+' '+Math.max(sy+62,flightHeight-56)+' C'+edge+' '+(loopY-40)+' '+(loopX+20)+' '+(loopY-27)+' '+(loopX-9)+' '+loopY+
      ' c-44 36 -49 -29 -16 -18 C'+(loopX+12)+' '+(loopY+1)+' '+(endX-62)+' '+(endY+29)+' '+endX+' '+endY:
      'M'+sx+' '+sy+' C'+(sx+w*.133)+' '+(sy-w*.12)+' '+edge+' '+(sy+26)+' '+edge+' '+(flightHeight*.77)+
      ' C'+edge+' '+(loopY-30)+' '+(loopX+turn*.12)+' '+(loopY+42)+' '+loopX+' '+loopY+
      ' c'+(-turn*.17)+' -48 '+(turn*.37)+' -43 '+(turn*.2)+' 5 C'+(loopX-turn*.08)+' '+(loopY+100)+' '+(endX-58)+' '+(endY+31)+' '+endX+' '+endY;
    trail.setAttribute('d',d);reveal.setAttribute('d',d);
    length=trail.getTotalLength();ink=Math.min(360,length*.44);
    reveal.setAttribute('stroke-dasharray',ink+' '+(length+ink));
    last=-1;paint();
  }
  function paint(){
    queued=false;
    const p=limit((scrollY/flightHeight-.025)/.83);
    if(!length||p===last)return;
    last=p;
    const enabled=!reduce.matches&&p>0;
    layer.classList.toggle('fly',enabled);
    if(!enabled){
      seal.style.opacity=reduce.matches?'1':'0';
      return;
    }
    const distance=p*length;
    reveal.setAttribute('stroke-dashoffset',ink-distance);
    const a=trail.getPointAtLength(distance),b=trail.getPointAtLength(Math.min(length,distance+1.5));
    const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    const scale=zoom+((mobile?.61:.96)-zoom)*Math.sin(p*Math.PI);
    plane.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+angle+') scale('+scale+')');
    const land=smooth(limit((p-.91)/.09));
    plane.style.opacity=1-land;
    trail.style.opacity=.8*(1-land);
    seal.style.opacity=land;
    seal.style.scale=String(.72+.28*land+.22*Math.sin(land*Math.PI));
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
  const refresh=()=>{
    cancelAnimationFrame(measureId);measureId=requestAnimationFrame(measure);
  };
  document.fonts.ready.then(refresh);
  const observer=new ResizeObserver(refresh);
  observer.observe(scene);observer.observe(sky);observer.observe(paper);
  reduce.addEventListener('change',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('scroll',schedule,{passive:true});
})();
