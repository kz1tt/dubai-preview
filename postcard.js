(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const scene=$('.weekend'),sky=$('.resort'),paper=$('.prints'),seal=$('.postmark');
  const layer=$('.post-route'),plane=$('#post-plane'),track=$('#post-track'),title=$('#trail');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const limit=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>x*x*(3-2*x);
  const route=document.createElementNS('http://www.w3.org/2000/svg','path');
  const titleLength=title.getTotalLength();
  const startTime=performance.now()+820;
  let intro=scrollY||location.hash||reduce.matches?1:0;
  let progress=0,speed=0,target=0,frame=0,lastTime=0,refreshFrame=0;
  let height,zoom,peak,opening,flight,dashes=[],tail,geometry='';

  // Sample once per layout. Interpolate positions and use a centred tangent through turns.
  function sample(path,length,scale=1,dx=0,dy=0){
    const count=Math.ceil(length*scale/1.5);
    const points=Array.from({length:count+1},(_,i)=>{
      const p=path.getPointAtLength(length*i/count);
      return {x:dx+p.x*scale,y:dy+p.y*scale};
    });
    function point(t){
      const f=limit(t)*count,i=Math.min(count-1,Math.floor(f)),a=points[i],b=points[i+1];
      return {x:a.x+(b.x-a.x)*(f-i),y:a.y+(b.y-a.y)*(f-i)};
    }
    const step=2/count;
    return t=>{
      const a=point(t-step),b=point(t+step),p=point(t);
      return {...p,angle:Math.atan2(b.y-a.y,b.x-a.x)};
    };
  }
  function position(p){
    return 'translate3d('+p.x+'px,'+p.y+'px,0) rotate('+p.angle+'rad)';
  }
  function measure(){
    refreshFrame=0;
    if(reduce.matches){
      cancelAnimationFrame(frame);frame=0;lastTime=0;intro=1;geometry='';
      layer.classList.remove('fly');
      title.style.strokeDashoffset='0';
      seal.style.opacity='1';seal.style.scale='1';
      return;
    }
    const base=scene.getBoundingClientRect(),origin=$('.flight').getBoundingClientRect();
    const card=paper.getBoundingClientRect(),w=base.width;
    const transform=getComputedStyle(paper).transform;
    const shift=transform==='none'?0:new DOMMatrixReadOnly(transform).m42;
    const endX=card.left-base.left+.95*card.width,endY=card.top-shift-base.top+.06*card.height;
    const left=origin.left-base.left,top=origin.top-base.top;
    height=sky.offsetHeight;
    const key=[w,height,origin.width,left,top,endX,endY].map(Math.round).join('/');
    if(key===geometry)return;
    const first=!geometry;
    geometry=key;
    zoom=origin.width/216;
    opening=sample(title,titleLength,zoom,left,top);
    const {x:sx,y:sy}=opening(1);
    const mobile=w<=850,edge=mobile?w-14:w*.963;
    peak=mobile?.61:.96;
    const bend=Math.max(4,Math.min(56,(edge-sx)*.74));
    const turn=Math.min(146,w*.123),loopX=endX-turn*.96;
    const loopY=endY-Math.min(84,height*.09);
    // Keep the mobile descent by the edge. Both sides of the loop share a tangent.
    const bottom=Math.max(sy+52,height-48);
    const d=mobile?
      'M'+sx+' '+sy+' c'+bend+' '+(-bend*.68)+' '+(edge-sx)+' -3 '+(edge-sx)+' 48'+
      ' V'+bottom+' C'+edge+' '+(bottom+48)+' '+(loopX+40)+' '+(loopY-24)+' '+loopX+' '+loopY+
      ' c-57 34 -76 -44 -23 -27 C'+(loopX+20)+' '+(loopY-13)+' '+(endX-62)+' '+(endY+29)+' '+endX+' '+endY:
      'M'+sx+' '+sy+' C'+(sx+w*.133)+' '+(sy-w*.09)+' '+edge+' '+(sy+26)+' '+edge+' '+(height*.77)+
      ' C'+edge+' '+(loopY-30)+' '+(loopX+turn*.12)+' '+(loopY+42)+' '+loopX+' '+loopY+
      ' c'+(-turn*.17)+' -48 '+(turn*.37)+' -43 '+(turn*.2)+' 5 C'+(loopX-turn*.08)+' '+(loopY+100)+' '+(endX-58)+' '+(endY+31)+' '+endX+' '+endY;
    route.setAttribute('d',d);
    const length=route.getTotalLength();
    flight=sample(route,length);
    tail=Math.min(360/length,.44);
    // Fixed dashes avoid repainting a two-screen SVG mask on every frame.
    dashes=[];
    const fragment=document.createDocumentFragment();
    for(let i=6;i<length;i+=11){
      const dash=document.createElement('i'),at=i/length;
      dash.style.transform=position(flight(at));
      dashes.push({dash,at,alpha:0});
      fragment.append(dash);
    }
    track.replaceChildren(fragment);
    title.style.strokeDasharray=String(titleLength+1);
    target=destination();
    if(first){progress=target;speed=0}
    layer.classList.add('fly');
    render();
    schedule();
  }
  const openingPose=t=>opening(1-(1-t)**1.37);
  // Keep the nose from snapping across the loop on a fast flick or direction change.
  function steer(path,from,to,dt){
    const heading=path(from).angle;
    for(let i=0;i<5;i++){
      const delta=path(to).angle-heading;
      const turn=Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)));
      if(turn<=dt*20)break;
      to=from+(to-from)*Math.max(.15,dt*18/turn);
    }
    return to;
  }
  function render(){
    const t=1-(1-intro)**1.37;
    const p=intro<1?openingPose(intro):flight(progress);
    const scale=intro<1?zoom*(.32+.68*smooth(limit(t*2))):zoom+(peak-zoom)*Math.sin(progress*Math.PI);
    const land=smooth(limit((progress-.91)/.09));
    plane.style.transform=position(p)+' scale('+scale+')';
    plane.style.opacity=limit(t*6)*(1-land);
    if(intro<1||title.style.strokeDashoffset!=='0')title.style.strokeDashoffset=String((1-t)*(titleLength+1));
    for(const dot of dashes){
      const gap=progress-dot.at;
      const alpha=limit(gap*75)*limit((tail-gap)*10)*.84*(1-land);
      if(dot.alpha!==alpha){dot.alpha=alpha;dot.dash.style.opacity=alpha}
    }
    seal.style.opacity=land;
    seal.style.scale=String(.72+.28*land+.22*Math.sin(land*Math.PI));
  }
  function destination(){return limit((scrollY/height-.025)/.83)}
  function tick(now){
    frame=0;
    const dt=Math.max(0,Math.min(.034,(now-lastTime)/1000));
    lastTime=now;
    if(intro<1){
      // Early swipes finish the opening curve instead of jumping to a second plane.
      const next=target>0?Math.min(1,intro+dt*3):Math.max(intro,limit((now-startTime)/1480));
      intro=steer(openingPose,intro,next,dt);
    }else{
      // Critically damped tracking in seconds. Scrolling itself stays native.
      const k=23,decay=Math.exp(-k*dt);
      const error=progress-target,v=speed+k*error;
      const next=target+(error+v*dt)*decay;
      const step=Math.max(-2.2*dt,Math.min(2.2*dt,next-progress));
      speed=Math.max(-2.2,Math.min(2.2,(speed-v*k*dt)*decay));
      progress=steer(flight,progress,limit(progress+step),dt);
      if(Math.abs(progress-target)<.00015&&Math.abs(speed)<.004){progress=target;speed=0}
    }
    render();
    if(intro<1||progress!==target||speed)frame=requestAnimationFrame(tick);
  }
  function schedule(){
    if(!geometry||reduce.matches||document.hidden)return;
    target=destination();
    if(frame||intro===1&&target===progress&&!speed)return;
    lastTime=performance.now();
    frame=requestAnimationFrame(tick);
  }
  function refresh(){if(!refreshFrame)refreshFrame=requestAnimationFrame(measure)}
  const observer=new ResizeObserver(refresh);
  [scene,sky,paper,$('.flight')].forEach(el=>observer.observe(el));
  document.fonts.ready.then(refresh);
  reduce.addEventListener('change',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('scroll',schedule,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0}
    else schedule();
  });
  measure();
})();
