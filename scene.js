(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const air = $('#air'), sky = air.getContext('2d');
  const winter = $('#winter'), summer = $('#summer');
  const film = $('#change'), mix = film.getContext('2d');
  const vista = $('.vista');
  const lerp = (a,b,t) => a+(b-a)*t;
  const clamp = n => Math.max(0, Math.min(1,n));
  const ease = n => n*n*(3-2*n);
  let live = false, previous = 0, seconds = 0;
  let width, height, density, specks, frame, panX=0, panY=0, x=0, y=0;
  let blend = 0, target = 0, origin = 0, started = 0, duration = 0;
  let passing = false, filmed = false;
  const pointer = {x:-900, y:-900, vx:0, vy:0};
  const snow = makeSprite('245,250,255', .27);
  const blur = makeSprite('240,247,255', .07);
  const mote = makeSprite('255,228,138', .11);
  const glow = makeSprite('255,183,66', 0);
  // Sixfold symmetry, with two sets of branches that vary between crystals.
  function crystal(kind){
    const flake=document.createElement('canvas');
    flake.width=flake.height=128;
    const c=flake.getContext('2d');
    c.translate(64,64);c.strokeStyle='#eef8ff';c.lineWidth=kind===2?3.5:4.7;c.lineCap='round';
    for(let arm=0;arm<6;arm++){
      c.rotate(Math.PI/3);
      c.beginPath();c.moveTo(0,0);c.lineTo(0,-56);
      for(const sign of [-1,1]){
        c.moveTo(0,-35);c.lineTo(14*sign,-49);
        c.moveTo(0,-23);c.lineTo((kind===1?10:17)*sign,-34);
        c.moveTo(0,-15);c.lineTo(11*sign,-18);
        if(kind!==1){c.lineTo(15*sign,-8);c.lineTo(0,-15)}
        if(kind===2){c.moveTo(0,-45);c.lineTo(7*sign,-53)}
      }
      c.stroke();
    }
    return flake;
  }
  const crystals=[0,1,2].map(crystal);
  function makeSprite(rgb, core) {
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=64;
    const c=sprite.getContext('2d'), fill=c.createRadialGradient(32,32,0,32,32,32);
    fill.addColorStop(0,'rgba('+rgb+',1)');
    fill.addColorStop(core,'rgba('+rgb+',.9)');
    fill.addColorStop(.52,'rgba('+rgb+','+(core>.18?.48:.22)+')');
    fill.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=fill;
    c.fillRect(0,0,64,64);
    return sprite;
  }
  function fit() {
    width=air.clientWidth; height=air.clientHeight;
    density=Math.min(devicePixelRatio||1,1.65,Math.sqrt(3000000/(width*height)));
    air.width=Math.round(width*density);air.height=Math.round(height*density);
    sky.setTransform(density,0,0,density,0,0);
    filmed=false;
    const sizeFactor = Math.min(1, width/1050+.51);
    specks=Array.from({length:Math.min(600, Math.ceil(width*height/3000)+49)}, (_,index)=>{
      const depth=Math.random()**2;
      return {x:Math.random()*width,y:Math.random()*height,z:depth,
        wave:Math.random()*Math.PI*2, rate: .37+Math.random()*.84,
        vx:0,vy:0,r:(1.8+depth*4.4+Math.random()*1.8+(index%19===0?depth*14:0))*sizeFactor,
        brightness:.28+Math.random()*.53}
    });
  }
  new ResizeObserver(fit).observe(air);
  fit();
  function drawAir(dt) {
    sky.clearRect(0,0,width,height);
    const breeze=6*Math.sin(seconds*.55)+3*Math.cos(seconds*1.1);
    const light=ease(blend);
    pointer.vx*=Math.exp(-dt*5);pointer.vy*=Math.exp(-dt*5);
    for(let i=0;i<specks.length;i++){
      const s=specks[i], t=s.wave+seconds*s.rate;
      const drift= Math.sin(t);
      const dx=s.x-pointer.x, dy=s.y-pointer.y;
      const force=clamp(1-(dx*dx+dy*dy)/22000);
      s.vx=lerp(s.vx, force*pointer.vx*(1+s.z)*3.2, dt*4);
      s.vy=lerp(s.vy, force*pointer.vy*3,dt*4);
      s.x+=(8+breeze+drift*(9+s.z*13)+s.vx)*dt;
      s.y+=lerp(11+s.z*47+7*Math.sin(t*.7), -7+Math.sin(t)*9,light)*dt+s.vy*dt;
      if(s.x>width+12)s.x=-11;
      if(s.x< -12)s.x=width+11;
      if(s.y>height+12)s.y=-11;
      if(s.y< -12)s.y=height+11;
      if(light===1 && i%4)continue;
      const r=s.r*(1-.12*light);
      sky.globalAlpha=s.brightness*lerp(.83+drift*.15,i%4?0:.78*(.5+.5*Math.sin(t*1.68)),light);
      if(i%31===0 && light<1){
        const d=(14+s.z*15)*Math.min(1,width/900+.54);
        sky.save();
        sky.translate(s.x+x*1.3,s.y+y*1.3);
        sky.rotate(t*(i%2?.47:-.37));
        sky.scale(.77+.21*Math.sin(t*.6),1);
        sky.globalAlpha=(.43+.22*drift)*(1-light);
        sky.drawImage(crystals[i%3],-d/2,-d/2,d,d);
        sky.restore();
      }else sky.drawImage(light>.52?mote:(r>8?blur:snow),s.x+x*s.z*1.55-r/2,s.y+y*s.z*1.55-r/2,r,r);
    }
    sky.globalAlpha=1;
  }
  function drawFrame(now){
    if (!live) return;
    const dt=Math.max(.001,Math.min(.045,(now-previous)/1000));
    previous=now; seconds+=dt;
    if(passing) {
      const t=clamp((now-started)/duration);
      blend=lerp(origin,target,ease(t));
      if(t>=1)settle();
      else dissolve(blend);
    }
    if(!reduce.matches){
      const vx=panX+Math.cos(seconds*.34)*1.6, vy=panY+Math.sin(seconds*.42)*1.1;
      x=lerp(x,vx,dt*2.85);y=lerp(y,vy,dt*2.85);
      vista.style.setProperty('--x',x.toFixed(2)+'px');
      vista.style.setProperty('--y',y.toFixed(2)+'px');
      drawAir(dt);
    }
    frame=requestAnimationFrame(drawFrame);
  }
  function run(){
    live=!document.hidden && !reduce.matches && !document.querySelector('dialog[open]');
    cancelAnimationFrame(frame);
    if(live){previous=performance.now();frame=requestAnimationFrame(drawFrame)}
    else if(passing)settle();
    if(reduce.matches){
      sky.clearRect(0,0,width,height);
      vista.style.transform='none';
    } else vista.style.removeProperty('transform');
  }
  document.addEventListener('visibilitychange',run);
  reduce.addEventListener('change',run);
  const observer=new MutationObserver(run);
  for (const dialog of document.querySelectorAll('dialog')) observer.observe(dialog,{attributes:true,attributeFilter:['open']});
  run();
  window.addEventListener('pointermove',e=>{
    if(!live)return;
    pointer.vx=e.movementX;pointer.vy=e.movementY;
    pointer.x=e.clientX;pointer.y=e.clientY;
    if(e.pointerType!=='mouse')return;
    panX=(.5-e.clientX/width)*Math.min(15,width*.015);
    panY=(.5-e.clientY/height)*Math.min(11,height*.014);
  });
  document.documentElement.addEventListener('pointerleave',()=>{panX=panY=0;pointer.x=-900});

  // Match object-fit and the responsive focal point when the two exposures overlap.
  let plate, centerX, centerY, radius;
  function prepareFilm(){
    const w=film.clientWidth,h=film.clientHeight;
    const scale=Math.min(1.35,Math.sqrt(2100000/(w*h)),devicePixelRatio||1);
    film.width=Math.round(w*scale); film.height=Math.round(h*scale);
    const cover=Math.max(film.width/summer.naturalWidth,film.height/summer.naturalHeight);
    const sw=summer.naturalWidth*cover,sh=summer.naturalHeight*cover;
    const [fx,fy]=getComputedStyle(summer).objectPosition.split(' ').map(v=>parseFloat(v)/100);
    const sx=(film.width-sw)*fx,sy=(film.height-sh)*fy;
    plate=document.createElement('canvas');
    plate.width=film.width;plate.height=film.height;
    plate.getContext('2d').drawImage(summer,sx,sy,sw,sh);
    centerX=Math.min(film.width*.94,sx+sw*.858);centerY=Math.max(0,sy+sh*.157);
    radius=Math.hypot(centerX,film.height-centerY);
    filmed=true;
  }
  function dissolve(amount){
    if(!filmed)prepareFilm();
    const w=film.width, h=film.height;
    const r=radius*(amount*1.56-.28), feather=radius*.28;
    const edge=Math.max(.1,r+feather);
    const gradient=mix.createRadialGradient(centerX,centerY,Math.max(0,r-feather),centerX,centerY,edge);
    const cut=clamp((feather-r)/(2*feather));
    for(let i=0;i<=12;i++){
      const f=i/12;
      gradient.addColorStop(f,'rgba(0,0,0,'+(1-ease(cut+f*(1-cut)))+')');
    }
    mix.globalCompositeOperation='source-over';
    mix.clearRect(0,0,w,h);
    mix.drawImage(plate,0,0);
    mix.globalCompositeOperation='destination-in';
    mix.fillStyle=gradient;
    mix.fillRect(0,0,w,h);
    mix.globalCompositeOperation='lighter';
    const flare=Math.sin(amount*Math.PI);
    mix.globalAlpha=.17*flare;
    const size=radius*(.38+amount*.97);
    mix.drawImage(glow,centerX-size,centerY-size,size*2,size*2);
    mix.globalAlpha=1;
    film.style.opacity='1';summer.style.opacity='0';
  }
  function settle(){
    passing=false;blend=target;
    summer.style.opacity=String(blend);film.style.opacity='0';
    if(filmed){film.width=film.height=1;plate=null;filmed=false}
  }
  let request=0;
  async function changeSeason(season){
    const id=++request;
    if(!summer.complete || !summer.naturalWidth){
      try{await summer.decode()}catch{return}
    }
    if(id!==request || root.dataset.season===season)return;
    root.dataset.season=season;
    for(const button of document.querySelectorAll('[data-weather]'))button.setAttribute('aria-pressed',String(season===button.dataset.weather));
    target=season==='summer'?1:0; origin=blend;
    started=performance.now();
    duration=1450*Math.sqrt(Math.abs(target-origin));
    passing=true;
    if(!live||duration<1)settle();
    document.querySelector('meta[name=theme-color]').content=target?'#14271b':'#12263c';
    if(audio)audio.season(target);
  }
  for(const button of document.querySelectorAll('[data-weather]'))button.addEventListener('click',()=>changeSeason(button.dataset.weather));

  // Follow the same Bézier that draws the dotted trail, including the loop.
  const path=$('#trail'), plane=$('#plane'), length=path.getTotalLength();
  function flight(){
    if(reduce.matches)return;
    const start=performance.now()+820;
    path.style.strokeDasharray=length;
    path.style.strokeDashoffset=length;
    plane.style.opacity='0';
    function fly(now){
      let t=reduce.matches?1:clamp((now-start)/1480);
      const distance=length*(1-(1-t)**1.37);
      const a=path.getPointAtLength(distance), b=path.getPointAtLength(Math.min(distance+1,length));
      const angle=distance>length-1?-39:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
      plane.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+angle+') scale('+(.32+.68*ease(clamp(t*2)))+')');
      plane.style.opacity=clamp(t*6);
      path.style.strokeDashoffset=length-distance;
      if(t<1)requestAnimationFrame(fly);
    }
    requestAnimationFrame(fly);
  }
  function signature(){
    if(reduce.matches)return;
    const strokes=[...document.querySelectorAll('#strokes path')];
    let delay=720;
    strokes.forEach((stroke,i)=>{
      const length=stroke.getTotalLength(), duration=length*.49+21;
      stroke.setAttribute('stroke-dasharray',length+1);
      stroke.animate([{strokeDashoffset:length+1},{strokeDashoffset:0}],{
        duration,delay,fill:'backwards',easing:'ease-in-out'
      });
      delay+=duration-4;
    });
  }
  flight();signature();

  // An opt-in, locally synthesised soundscape. No audio or tracking requests.
  let audio;
  function soundscape(){
    const ctx=new (window.AudioContext||window.webkitAudioContext)();
    const gain=ctx.createGain(), wind=ctx.createBiquadFilter(), tone=ctx.createBiquadFilter();
    gain.gain.value=0;gain.connect(ctx.destination);
    wind.type='lowpass';wind.Q.value=-3;wind.frequency.value=400;
    tone.type='highpass';tone.frequency.value=90;
    const noise=ctx.createBuffer(2,ctx.sampleRate*6,ctx.sampleRate);
    for(let i=0;i<2;i++){
      const samples=noise.getChannelData(i);
      for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1;
    }
    const source=ctx.createBufferSource();
    source.buffer=noise;source.loop=true;source.connect(wind).connect(tone).connect(gain);source.start();
    const variation=ctx.createOscillator(), swell=ctx.createGain();
    variation.frequency.value=.13;swell.gain.value=130;
    variation.connect(swell).connect(wind.frequency);variation.start();
    let enabled=false, timer, pause;
    function chirp(){
      if(!enabled)return;
      if(target){
        const note=1900+Math.random()*850;
        for(let i=0;i<3;i++){
          const bird=ctx.createOscillator(), amp=ctx.createGain(), start=ctx.currentTime+.17*i;
          bird.frequency.setValueAtTime(note*(i%2?.91:1),start);
          bird.frequency.exponentialRampToValueAtTime(note*(i%2?1.31:1.13),start+.056);
          bird.frequency.exponentialRampToValueAtTime(note*.89,start+.134);
          amp.gain.setValueAtTime(0,start);
          amp.gain.linearRampToValueAtTime(.013/(i+1),start+.024);
          amp.gain.exponentialRampToValueAtTime(.0001,start+.13);
          bird.connect(amp).connect(gain);bird.start(start);bird.stop(start+.14);
        }
      }
      timer=setTimeout(chirp,3900+Math.random()*5600);
    }
    function season(n){wind.frequency.setTargetAtTime(n?970:390,ctx.currentTime,.43)}
    return {season,play(on){
      clearTimeout(timer);clearTimeout(pause);enabled=on;
      if(on){ctx.resume();season(target);timer=setTimeout(chirp,1200)}
      else pause=setTimeout(()=>ctx.suspend(),850);
      gain.gain.setTargetAtTime(on?.37:0,ctx.currentTime,on?.32:.12);
    }};
  }
  const sound=$('.sound');
  if(!window.AudioContext&&!window.webkitAudioContext)sound.hidden=true;
  sound.addEventListener('click',()=>{
    audio ||= soundscape();
    const on=sound.getAttribute('aria-pressed')!=='true';
    sound.setAttribute('aria-pressed',String(on));
    sound.title=(on?'Выключить':'Включить')+' звуки природы';
    audio.play(on);
  });
  document.addEventListener('visibilitychange',()=>{
    if(audio && sound.getAttribute('aria-pressed')==='true')audio.play(!document.hidden)
  });
})();
