(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const asset = key => window.resortMedia?.[key] || 'assets/'+key+'.webp';
  const image = (key,alt='') => '<img src="'+asset(key)+'" alt="'+alt+'">';
  const drawer=$('#drawer'), contents=$('#contents'), box=$('#lightbox');
  contents.addEventListener('scroll',()=>drawer.classList.toggle('scrolled',contents.scrollTop>24),{passive:true});
  const {media,photos,services,houses,allHouses=houses,primary,guide}=window.resortCatalog;
  let cabin=0, spot='park', partySize=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wrap=i=>(i+houses.length)%houses.length;
  const guestCount=n=>n===1?'1 гость':n>=2&&n<=4?n+' гостя':n+' гостей';
  function itinerary(){
    return '<h2 id="panel-title" class="accessible" tabindex="-1">Меню</h2>'+
      '<nav class="stops" aria-label="Направления">'+
      primary.map(key=>
        '<a class="chapter" href="#'+address(key)+'" data-panel="'+key+'"><span>'+services[key].name+'</span></a>').join('')+
      '</nav><nav class="secondary" aria-label="Для гостей">'+
      '<a href="#'+address('guide')+'" data-panel="guide"><span>Гид по комплексу</span></a>'+
      '<a href="#gallery" data-panel="gallery"><span>Фотографии</span></a>'+
      '<a href="#route" data-panel="route"><span>Как добраться</span></a></nav>';
  }
  const digitsOf=item=>{const d=String(item.tel||'').replace(/\D/g,'');return d.length===11&&d[0]==='8'?'7'+d.slice(1):d};
  const linkTo=item=>item.max?item.max:'tel:+'+digitsOf(item);
  const waTo=item=>'https://wa.me/'+digitsOf(item);
  const external='target="_blank" rel="noopener noreferrer"';
  function directory(){
    const number=(key,caption)=>{
      const item=services[key];
      return '<a class="call-line" href="tel:+'+digitsOf(item)+'">'+
        '<span class="line-name">'+(caption||item.name)+'</span>'+
        '<span class="digits">'+item.tel+'</span></a>';
    };
    return title('Контакты')+'<section class="book">'+
      (services.hall.tel===services.houses.tel?number('houses','Дома и банкетный зал'):number('houses')+number('hall'))+number('museum')+
      number('pool','Открытый бассейн · летом')+
      number('sport','Спорткомплекс и крытый бассейн')+number('farm')+'</section>'+
      '<button class="find" data-panel="route">'+icon('pin')+'Как добраться</button>';
  }
  function fieldGuide(){
    return title('Гид по комплексу')+'<div class="places">'+
      guide.map(key=>{
        const {name,desc,tel,max,photos}=services[key];
        const call=tel?'<a href="tel:+'+digitsOf(services[key])+'">'+icon('phone')+tel+'</a><a href="'+waTo(services[key])+'" '+external+'>WhatsApp '+icon('diagonal')+'</a>'+(max?'<a href="'+max+'" '+external+'>MAX '+icon('diagonal')+'</a>':''):'';
        const album=photos?'<button data-photos="'+photos.join(',')+'" data-index="0">'+icon('photo')+'Фотографии</button>':'';
        return '<section><h3><button data-spot="'+key+'" aria-controls="info-'+key+'" aria-expanded="'+(spot===key)+'">'+name+'</button></h3>'+
          '<div id="info-'+key+'" class="more" '+(spot===key?'':'inert')+'><div>'+para(desc)+'<div class="ways">'+album+call+'</div></div></div></section>';
      }).join('')+'</div><button class="find" data-panel="contacts">'+icon('phone')+'Все контакты</button>';
  }
  function keyFob(h,i,lobby=false){
    const stamp=h.key==='deer'?'<text class="deer-label" x="40" y="74" text-anchor="middle">Охотничий</text>':'<text x="40" y="'+(h.key==='2'?81:77)+'">'+h.key+'</text>';
    const seats=h.seatLabel||(h.capacity+' мест');
    return '<button class="room-key" data-'+(lobby?'lobby-':'')+'unit="'+i+'" aria-label="'+h.name+', '+seats+'" aria-pressed="'+(i===cabin)+'">'+
      '<svg class="pendant" viewBox="0 0 80 124" aria-hidden="true">'+
        '<path d="M37 38C15 32 26 10 40 10S61 36 42 39" fill="none" stroke="#50321d" stroke-width="4"/>'+
        '<path d="M37 38C15 32 26 10 40 10S61 36 42 39" fill="none" stroke="url(#ring)" stroke-width="2.8"/>'+
        '<use href="#charm"/><use class="gold" href="#silhouette" fill="url(#satin)" transform="translate(2.4 4.2) scale(.94)"/>'+
        '<g class="engraving"><use href="#trim"/>'+stamp+'</g>'+
        '<g clip-path="url(#enamel)"><path class="glint" fill="url(#shine)" d="M-20 1H100V37H-20Z"/></g>'+
        '<path d="M40 38C60 37 59 10 40 10" fill="none" stroke="#5b3e23" stroke-width="4.3" stroke-linecap="round"/>'+
        '<path d="M40 37C60 36 59 9 40 9" fill="none" stroke="url(#ring)" stroke-width="3" stroke-linecap="round"/>'+
      '</svg><svg class="peg" viewBox="0 0 80 24" aria-hidden="true"><circle cx="40" cy="12" r="8" fill="#221415"/><circle cx="40" cy="11" r="7.5" fill="url(#stud)"/></svg>'+
      '<span>'+seats+'</span></button>';
  }
  function cabinPicture(i){
    const h=houses[i];
    return '<div class="exposure" data-slide="'+i+'">'+image(h.photos[0],media[h.photos[0]])+'</div>';
  }
  function caption(h){
    return icon('expand')+'<span>'+(h.photos.length===1?'Фото':'Все фото ('+h.photos.length+')')+'</span>';
  }
  function amenities(h){
    const pictures=h.photos.map((key,i)=>'<a href="#houses/'+h.key+'/photo/'+(i+1)+'" data-destination="houses/'+h.key+'/photo/'+(i+1)+'">'+
      '<img loading="lazy" src="'+asset(key)+'" alt="'+media[key]+'"></a>').join('');
    return '<details class="amenities"><summary>Что есть в доме</summary><dl>'+
      h.amenities.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+
      '</dl><div class="room-roll">'+pictures+'</div></details>';
  }
  function description(h){
    return '<div class="room-name"><h3 class="'+(h.key==='deer'?'long':'')+'">'+h.name+'</h3>'+
      '<p class="capacity">до '+h.capacity+' гостей</p></div>'+
      '<p class="room-spec">'+(h.seatNote||(h.beds+' основных '+(h.beds===4?'места':'мест')+' и '+h.extra+' дополнительных'))+'</p>'+
      '<p class="room-detail">'+h.detail+'</p>'+(h.rate?'<p class="rate">'+h.rate+'</p>':'')+(window.resortCatalog.priceNote?'<p class="rate-note">'+window.resortCatalog.priceNote+'</p>':'')+amenities(h);
  }
  function houseBook(){
    const h=houses[cabin];
    return '<h2 id="panel-title" class="accessible" tabindex="-1">Гостевые дома</h2>'+
      '<div class="room-scene">'+
        '<div class="room-window">'+
          '<div class="exposures">'+cabinPicture(cabin)+'</div>'+
          '<button class="open-photos" data-photos="'+h.photos.join(',')+'" data-index="0" aria-label="Открыть фотографии. '+h.name+'">'+caption(h)+'</button>'+
        '</div>'+
        '<div class="room-panel">'+
          '<article class="room-story" aria-live="polite" aria-atomic="true">'+description(h)+'</article>'+
          '<div class="rack" role="group" aria-label="Выбрать дом по номеру">'+houses.map((h,i)=>keyFob(h,i)).join('')+'</div>'+
          '<div class="hold">'+action('Узнать свободные даты','call-houses')+'</div>'+
        '</div>'+
      '</div>';
  }
  const motionEase='cubic-bezier(.17,.8,.25,1)';
  function swing(el,angle,delay=0){
    if(reduced.matches)return;
    const tag=el.querySelector('.pendant');
    tag.getAnimations().forEach(a=>a.cancel());
    const from=parseFloat(tag.dataset.angle)||0;
    const frames=[];
    for(let i=0;i<=60;i++){
      const t=i/60;
      const rotation=(angle*Math.sin(t*14.5)+from*Math.cos(t*14.5))*Math.exp(-4.3*t)*(1-t**4);
      frames.push({transform:'rotate('+rotation+'deg)'});
    }
    tag.animate(frames,{duration:1250,delay});
    tag.style.removeProperty('transform');
    delete tag.dataset.angle;
  }
  function animateBook(){
    if(reduced.matches)return;
    contents.querySelectorAll('.room-key').forEach((el,i)=>swing(el,(-19+2*i),i*58+80));
    const glass=$('.exposure img');
    glass.animate([{transform:'scale(1.11)'},{transform:'scale(1)'}],{duration:1380,easing:motionEase});
  }
  function preloadCabins(){
    // Only the five covers are needed for a continuous gesture.
    for(const h of houses){
      const cover=new Image();
      cover.fetchPriority='low';
      cover.src=asset(h.photos[0]);
    }
  }
  let drag=null, ignoreTap=false;
  function showNextSlide(dest,direction,fraction,settle=false,undo=false){
    const reel=$('.exposures');
    if(!reel)return;
    const base=reel.querySelector('[data-slide="'+cabin+'"]');
    let next=reel.querySelector('[data-slide="'+dest+'"]');
    for(const layer of reel.children){
      if(layer!==base&&layer!==next)layer.remove();
    }
    if(!next){
      reel.insertAdjacentHTML('beforeend',cabinPicture(dest));
      next=reel.lastElementChild;
    }
    const finish=undo?0:1;
    const shift=(amount,depth)=>'translate3d('+(direction*amount*depth)+'%,0,0)';
    const track=[
      [base,x=>shift(-x,26)],
      [next,x=>shift(1-x,100)],
      [next.firstElementChild,x=>shift(x-1,33)]
    ];
    next.style.zIndex=2;
    base.style.zIndex=1;
    for(const [el,at] of track){
      el.getAnimations().forEach(a=>a.cancel());
      el.style.transform=at(settle?finish:fraction);
      if(settle&&!reduced.matches){
        el.animate([{transform:at(fraction)},{transform:at(finish)}],{
          duration:undo?340:Math.max(260,820*(1-fraction)),easing:motionEase
        });
      }
    }
    if(settle){
      const obsolete=undo?next:base;
      const transition=next.getAnimations()[0];
      if(!transition)obsolete.remove();
      else transition.finished.then(()=>{if(obsolete.dataset.slide!==String(cabin))obsolete.remove()}).catch(()=>{});
    }
  }
  function turnPage(next,fraction=0){
    if(active!=='houses')return;
    const dest=wrap(next), sign=Math.sign(next-cabin);
    const target=contents.querySelector('[data-unit="'+dest+'"]');
    swing(target,sign===0?22:-sign*29);
    if(dest===cabin)return;
    showNextSlide(dest,sign,fraction,true);
    cabin=dest;
    syncAddress();
    const selected=houses[cabin];
    for(const btn of contents.querySelectorAll('[data-unit]')){
      btn.setAttribute('aria-pressed',String(Number(btn.dataset.unit)===cabin));
    }
    const photo=$('.open-photos');
    photo.dataset.photos=selected.photos.join(',');
    photo.setAttribute('aria-label','Открыть фотографии. '+selected.name);
    photo.innerHTML=caption(selected);
    const article=$('.room-story');
    article.innerHTML=description(selected);
    if(contents.scrollTop>24)contents.scrollTo({top:0,behavior:reduced.matches?'auto':'smooth'});
    if(reduced.matches)return;
    const name=article.querySelector('h3');
    name.animate([{opacity:0,transform:'translateY(26%)',clipPath:'inset(0 0 90% 0)'},{opacity:1,transform:'none',clipPath:'inset(-20% -2% -25% -2%)'}],{duration:640,easing:motionEase});
    article.querySelector('.capacity').animate([{clipPath:'inset(-30% 100% -30% -10%)'},{clipPath:'inset(-30% -10% -30% -10%)'}],{delay:120,duration:620,fill:'backwards',easing:motionEase});
    for(const p of article.querySelectorAll('.room-spec,.room-detail'))p.animate([{opacity:0,transform:'translateX('+sign*12+'px)'},{opacity:1,transform:'none'}],{duration:480,easing:motionEase});
  }

  function options(){
    const eligible=houses.filter(h=>h.capacity>=partySize).sort((a,b)=>a.capacity-b.capacity);
    return eligible.map(h=>{
      const extra=Math.max(0,partySize-h.beds);
      const note=partySize?(extra?extra+' доп. '+(extra===1?'место':extra<5?'места':'мест'):'Без доп. мест'):h.beds+' осн. + '+h.extra+' доп.';
      return '<button class="pick" data-pick="'+houses.indexOf(h)+'">'+
        '<span class="pick-title">'+h.name+'</span><span class="places-total">до '+h.capacity+' гостей</span>'+
        '<span class="pick-detail">'+h.feature+'</span><span class="pick-beds">'+note+'</span></button>';
    }).join('');
  }
  function compareBook(){
    return '<div class="ledger">'+title('Сравнить дома')+
      '<div class="party"><label for="party-size">Сколько вас?</label><output for="party-size">'+(partySize?guestCount(partySize):'Все дома')+'</output>'+
      '<input type="range" min="0" max="'+maxParty+'" step="1" value="'+partySize+'" id="party-size" aria-valuetext="'+(partySize?guestCount(partySize):'Все дома')+'" style="--pct:'+partySize*100/maxParty+'%"></div>'+
      '<div class="choices" aria-live="polite">'+options()+'</div></div>';
  }
  contents.addEventListener('input',e=>{
    if(e.target.id!=='party-size')return;
    partySize=e.target.valueAsNumber;
    const output=partySize?guestCount(partySize):'Все дома';
    $('.party output').value=output;
    e.target.setAttribute('aria-valuetext',output);
    e.target.style.setProperty('--pct',partySize*100/maxParty+'%');
    $('.choices').innerHTML=options();
    syncAddress();
  });
  let active, opener, innerFocus, album=[], index=0, swipeStart=null;
  const title = text => '<h2 class="display" id="panel-title" tabindex="-1">'+text+'</h2>';
  const para = text => '<p class="desc">'+text+'</p>';
  const action = (label,to) => '<button class="pill filled" data-panel="'+to+'">'+label+icon('diagonal')+'</button>';
  function contact(item) {
    const digits=item.tel.replace(/\D/g,'');
    const link=linkTo(item);
    return '<div class="contact-card"><div class="number"><span>'+item.tel+'</span><button class="circle copy" data-copy="+'+digits+'" aria-label="Скопировать номер">'+icon('copy')+'</button></div>'+
      '<a class="pill filled" href="tel:+'+digitsOf(item)+'">'+icon('phone')+'Позвонить</a>'+
      '<a class="pill" href="'+waTo(item)+'" target="_blank" rel="noopener noreferrer">WhatsApp '+icon('diagonal')+'</a>'+
      (item.max?'<a class="pill" href="'+item.max+'" target="_blank" rel="noopener noreferrer">MAX '+icon('diagonal')+'</a>':'')+
      '<span class="feedback" aria-live="polite"></span></div>';
  }
  function photoStrip(keys) {
    if(!keys)return '';
    return '<div class="strip">'+keys.map((key,i)=>'<button data-photos="'+keys.join(',')+'" data-index="'+i+'" aria-label="Увеличить фото. '+media[key]+'">'+image(key,media[key])+'<span>'+icon('diagonal')+'</span></button>').join('')+'</div>';
  }
  const {esc}=window.resortCatalog;
  const settings=window.resortSettings||{};
  const inquiry=h=>window.resortInquiry(h,partySize);
  function miniResortMap(activeKey){
    const points=[
      [24,250,'М-7','highway',''],[117,64,'Въезд 2','arrival',''],[117,455,'Въезд 1','arrival',''],
      [244,31,'Музей','tag',''],[156,126,'Ресторан','plain',''],[267,99,'Парковка','plain',''],
      [446,126,'Озеро','plain',''],[151,211,'Бассейн','tag',''],
      [86,293,'1','plot','1'],[151,293,'2','plot','2'],[217,293,'3','plot','3'],
      [350,251,'4','plot','4'],[350,133,'9','plot','9'],
      [146,376,'Мечеть','plain',''],[121,414,'АЗС','plain',''],[337,401,'Спорт','tag',''],
      [483,401,'Ферма','tag',''],[705,280,'Парк','tag','']
    ];
    const groves=[[350,29],[548,52],[611,60],[690,76],[768,38],[804,111],
      [620,201],[675,185],[732,204],[782,174],[791,294],[643,324],[733,358],[777,414],[673,430],[602,451],
      [518,244],[458,281],[403,228],[299,250],[390,446],[552,375],[73,142],[75,229]];
    const woods=groves.flatMap(([x,y],i)=>[[x-10,y+3,.72],[x+10,y-2,1],[x+24,y+9,.55]].slice(i%3===0?1:0)
      .map(([cx,cy,s])=>'<use href="#gm-fir" transform="translate('+cx+' '+cy+') scale('+s+')"/>')).join('');
    const labels=points.map(([x,y,txt,kind,hk])=>{
      const isHere=hk&&hk===activeKey;
      const cls='gm-'+kind+(isHere?' is-here':'');
      return (isHere?'<em class="gm-here-pill" style="left:'+(x/8.4).toFixed(2)+'%;top:'+(y/5-8.5).toFixed(2)+'%">Вы здесь</em>':'')+
        '<span class="'+cls+'" style="left:'+(x/8.4).toFixed(2)+'%;top:'+(y/5).toFixed(2)+'%">'+txt+'</span>';
    }).join('');
    return '<div class="guest-map-card">'+
      '<div class="guest-map-head"><h3>Схема комплекса</h3><a href="guide.html#plan">Открыть крупно ↗</a></div>'+
      '<div class="guest-mini-map">'+
        '<svg viewBox="0 0 840 500" aria-hidden="true" fill="none">'+
          '<defs><g id="gm-fir"><path d="M0 10v9" stroke="#6b7966" stroke-width="2.5"/><path d="M0-19 -9-1H-5L-13 13H13L5-1H9Z" fill="#739b88"/><path d="M0-19V13H13L5-1H9Z" fill="#4a786a"/></g>'+
          '<path id="gm-roads" d="M46 64H455Q532 64 532 138Q532 187 465 187H225M46 455H233Q265 455 265 425V119M94 335H517Q563 335 563 286V197Q563 169 531 155"/></defs>'+
          '<rect width="840" height="500" fill="#ecf0e7"/>'+
          '<path fill="#d2e2d4" d="M570 0Q596 86 655 113C596 126 573 209 594 281S548 388 622 454Q656 485 723 465Q792 444 840 476V0Z"/>'+
          '<path fill="#d8e6d9" d="M48 0V44Q169 66 172 0ZM285 207Q420 220 450 203T546 212V284Q535 331 473 307C391 272 326 358 285 290Z"/>'+
          '<path fill="#abd4dc" stroke="#fff" stroke-width="4" d="M385 129C385 89 425 79 455 90S515 102 504 140 447 161 427 166 383 159 385 129Z"/>'+
          '<circle cx="151" cy="211" r="55" fill="#b6dce4" stroke="#fff" stroke-width="5"/>'+
          '<path d="M24 0V500" stroke="#bcbcb1" stroke-width="42"/>'+
          '<path d="M24 0V500" stroke="#fcfaf4" stroke-dasharray="10 9" stroke-width="2"/>'+
          '<g stroke-linejoin="round" stroke-linecap="round">'+
            '<use href="#gm-roads" stroke="#d1d8ce" stroke-width="23"/>'+
            '<use href="#gm-roads" stroke="#fffef8" stroke-width="20"/>'+
            '<rect x="252" y="198" width="26" height="118" rx="3" fill="#4f86ae" stroke="#245376" stroke-width="2"/>'+
            '<path d="M255 206h20M255 215h20M255 224h20M255 233h20M255 242h20M255 251h20M255 260h20M255 269h20M255 278h20M255 287h20M255 296h20M255 305h20" stroke="#d8ecf8" stroke-width="2" stroke-linecap="butt"/>'+
            '<path d="M250 198v118M280 198v118" stroke="#1d496b" stroke-width="3.2" stroke-linecap="round"/>'+
            '<rect x="252" y="128" width="26" height="48" rx="3" fill="#4f86ae" stroke="#245376" stroke-width="2"/>'+
            '<path d="M255 135h20M255 144h20M255 153h20M255 162h20M255 170h20" stroke="#d8ecf8" stroke-width="2" stroke-linecap="butt"/>'+
            '<path d="M250 128v48M280 128v48" stroke="#1d496b" stroke-width="3.2" stroke-linecap="round"/>'+
            '<path d="M49 64h23l-7-6m7 6-7 6M49 455h23l-7-6m7 6-7 6" stroke="#965937" stroke-width="3"/>'+
          '</g>'+woods+
        '</svg>'+labels+
      '</div>'+
      '<div class="guest-map-legend"><span><i class="bridge-key"></i>Синие мосты</span>'+(activeKey==='deer'?'<span>Охотничий дом — уточняйте у администратора</span>':'<span>Золотая метка — ваш дом</span>')+'</div>'+
    '</div>';
  }
  function houseGuide(h){
    const custom=window.resortGuestGuides?.[h.key]||{};
    const coverId=custom.cover||h.photos[0];
    const kicker=esc(custom.kicker||('до '+h.capacity+' гостей'+(h.sleepCount?' · '+h.sleepCount+' спальных мест':'')));
    const greeting=esc(custom.greeting||'Устраивайтесь и отдыхайте. Здесь всё, что пригодится в доме: Wi-Fi, схема территории, правила и связь с администратором.');
    const intro=custom.intro?esc(custom.intro).replace(/\n/g,'<br>'):h.detail;
    const arrival=esc(custom.arrival||settings.arrival||'После 14:00');
    const departure=esc(custom.departure||settings.departure||'До 12:00');
    const showMap=custom.showMap!==false;
    const waLabel=esc(custom.waLabel||'Написать в WhatsApp администратору');
    const callLabel=esc(custom.callLabel||'Позвонить');
    const waText=custom.waText||('Здравствуйте! Мы гости «'+h.name+'», у нас вопрос:');
    const waHref=waTo(services.houses)+'?text='+encodeURIComponent(waText);
    const telHref='tel:+'+digitsOf(services.houses);
    const maxHref=services.houses.max||'';
    const wifiIcon='<svg class="wifi-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1" fill="currentColor" stroke="none"/></svg>';
    const copyIco='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    const wifiHtml=(custom.wifiName||custom.wifiPass)?
      '<div class="ig-wifi-card">'+
        '<div class="ig-wifi-top">'+
          '<div class="ig-wifi-left">'+wifiIcon+'<div><strong>Wi-Fi</strong><span>'+esc(custom.wifiName||'Сеть дома')+'</span></div></div>'+
          (custom.wifiPass?'<div class="ig-wifi-right"><small>Пароль</small><code>'+esc(custom.wifiPass)+'</code></div>':'')+
        '</div>'+
        (custom.wifiPass?'<button type="button" class="ig-wifi-copy wifi-copy" data-copy="'+esc(custom.wifiPass)+'" aria-label="Скопировать пароль Wi-Fi">'+copyIco+'<span>Скопировать пароль</span></button>':'')+
        '<span class="wifi-feedback feedback" aria-live="polite"></span>'+
      '</div>':'';
    const amenRows=Array.isArray(custom.amenities)&&custom.amenities.length
      ?custom.amenities.map(r=>[esc(r.label),esc(r.value)])
      :h.amenities;
    const pictures=h.photos.map((key,i)=>'<a href="#houses/'+h.key+'/photo/'+(i+1)+'" data-destination="houses/'+h.key+'/photo/'+(i+1)+'">'+
      '<img loading="lazy" src="'+asset(key)+'" alt="'+media[key]+'"></a>').join('');
    const amenHtml='<details class="ig-acc"><summary><span>Что есть в доме</span></summary><div class="ig-acc-body"><dl>'+
      amenRows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+
      '</dl><div class="room-roll">'+pictures+'</div></div></details>';
    const noteItems=[];
    if(custom.bathInfo)noteItems.push(['Баня',esc(custom.bathInfo)]);
    if(!custom.intro&&h.note)noteItems.push(['Для гостей',h.note]);
    const rulesTxt=custom.rules?esc(custom.rules):esc(settings.rules||'');
    if(rulesTxt)noteItems.push(['Правила проживания и выезд',rulesTxt]);
    const notesHtml=noteItems.map(([lbl,txt],i)=>
      '<details class="ig-acc"'+(i===0&&!custom.cards?.length?' open':'')+'><summary><span>'+lbl+'</span></summary><div class="ig-acc-body"><p class="guide-note">'+txt+'</p></div></details>'
    ).join('');
    const customCards=Array.isArray(custom.cards)?custom.cards:[];
    const cardsHtml=customCards.length?
      '<section class="ig-section"><h3 class="ig-h">Полезное по дому</h3><div class="ig-cards">'+
        customCards.map((c,i)=>{
          const isLead=i===0&&!!c.photo;
          const imgHtml=c.photo?'<button type="button" class="'+(isLead?'ig-card-lead-img':'ig-card-thumb')+'" data-photos="'+esc(c.photo)+'" data-index="0" aria-label="Открыть фото">'+image(c.photo,esc(c.title||'Фото'))+'</button>':'';
          const linkHtml=c.link?'<a class="ig-card-link" href="'+esc(c.link)+'" '+(/^(?:https?:|tel:)/.test(c.link)?'target="_blank" rel="noopener noreferrer"':'')+'>'+esc(c.linkLabel||'Подробнее')+' ↗</a>':'';
          return '<article class="ig-card'+(isLead?' is-lead':'')+'">'+imgHtml+
            '<div class="ig-card-info">'+(c.title?'<h4>'+esc(c.title)+'</h4>':'')+
            (c.text?'<p class="guide-note">'+esc(c.text)+'</p>':'')+linkHtml+'</div></article>';
        }).join('')+
      '</div></section>':'';
    const defaultButtons=[
      {label:'Как добраться',action:'route',enabled:true},
      {label:'Гид по комплексу',action:'guide',enabled:true},
      {label:'Телефоны служб',action:'contacts',enabled:true},
      {label:'Правила пребывания',action:'documents.html#pravila',enabled:true}
    ];
    const buttonsList=Array.isArray(custom.buttons)&&custom.buttons.length?custom.buttons:defaultButtons;
    const iconForAction=a=>a==='route'?'pin':a==='guide'?'map':a==='contacts'||a.startsWith('tel:')?'phone':a==='houses'?'home':'diagonal';
    const navRows=buttonsList.filter(b=>b&&b.enabled!==false&&b.label&&b.action).map(b=>{
      const act=String(b.action);
      const arrow=['route','guide','contacts','houses','gallery'].includes(act)?'→':'↗';
      if(['route','guide','contacts','houses','gallery'].includes(act)){
        return '<button class="ig-row-link" data-panel="'+act+'">'+icon(iconForAction(act))+'<span>'+esc(b.label)+'</span><b>'+arrow+'</b></button>';
      }
      const ext=/^https?:\/\//.test(act)?' target="_blank" rel="noopener noreferrer"':'';
      return '<a class="ig-row-link" href="'+esc(act)+'"'+ext+'>'+icon(iconForAction(act))+'<span>'+esc(b.label)+'</span><b>'+arrow+'</b></a>';
    }).join('');
    return '<div class="ig-topbar"><span>'+icon('home')+'Гид гостя</span><a class="ig-top-wa" href="'+waHref+'" target="_blank" rel="noopener noreferrer">Написать в WhatsApp ↗</a></div>'+
      '<div class="ig-hero">'+image(coverId,h.name)+'</div>'+
      '<div class="ig-wrap">'+
        '<div class="ig-title-block">'+
          title(h.name)+
          '<p class="ig-sub">'+kicker+'</p>'+
          '<p class="ig-loc">'+icon('pin')+esc(window.resortCatalog.address||'Загородный комплекс «Дубай» под Казанью')+'</p>'+
          '<blockquote class="ig-quote">'+greeting+'</blockquote>'+
          '<div class="ig-times">'+
            '<div><span>Заезд</span><strong>'+arrival+'</strong></div>'+
            '<div><span>Выезд</span><strong>'+departure+'</strong></div>'+
            (h.bathPrice?'<div><span>Баня</span><strong>'+(h.bathPrice==='Включена'?'Включена':esc(h.bathPrice))+'</strong></div>':'')+
          '</div>'+
        '</div>'+
        '<section class="ig-section">'+
          '<h3 class="ig-h">Всё для заезда</h3>'+
          wifiHtml+
          (navRows?'<div class="ig-rows">'+navRows+'</div>':'')+
        '</section>'+
        (showMap?'<section class="ig-section">'+miniResortMap(h.key)+'</section>':'')+
        cardsHtml+
        '<section class="ig-section">'+
          '<h3 class="ig-h">О доме и памятки</h3>'+
          '<p class="ig-intro">'+intro+'</p>'+
          '<div class="ig-accs">'+amenHtml+notesHtml+'</div>'+
        '</section>'+
        '<div class="ig-contact">'+
          '<h3>Связь с администратором</h3>'+
          '<a class="ig-wa-btn" href="'+waHref+'" target="_blank" rel="noopener noreferrer">'+waLabel+' ↗</a>'+
          '<div class="ig-contact-row">'+
            '<a class="ig-call-btn" href="'+telHref+'">'+icon('phone')+callLabel+'</a>'+
            (maxHref?'<a class="ig-max-btn" href="'+esc(maxHref)+'" target="_blank" rel="noopener noreferrer">MAX ↗</a>':'')+
          '</div>'+
        '</div>'+
      '</div>';
  }
  function render(key){
    if(key==='menu')return itinerary();
    if(key==='contacts')return directory();
    if(key==='guide')return fieldGuide();
    if(key==='houses')return houseBook();
    if(key==='compare')return compareBook();
    if(key==='route')return title('Как добраться')+photoStrip(['gate'])+
      para(esc(window.resortCatalog.address)+'. На фотографии — въезд в комплекс «Дубай».')+
      '<a class="pill filled" href="https://yandex.ru/maps/-/CCUNRKD2-D" rel="noopener noreferrer" target="_blank">Открыть в Яндекс Картах'+icon('diagonal')+'</a>';
    if(key==='call-houses')return inquiry(houses[cabin]);
    if(key==='guest')return houseGuide(allHouses.find(x=>x.key===guestKey)||houses[cabin]);
    const service=services[key];
    const next=key==='hall'
      ?'<a class="read-on" href="#houses/compare" data-destination="houses/compare">Подобрать дома для гостей'+icon('arrow')+'</a>'
      :'<a class="read-on" href="#guide/park" data-destination="guide/park">Прогулка после экскурсии'+icon('arrow')+'</a>';
    return title(service.name)+photoStrip(service.photos)+para(service.desc)+contact(service)+next;
  }
  // A URL describes a destination. UI choices within a destination replace its
  // current history entry, so Back never walks through slider or swipe steps.
  const maxParty=Math.max(...houses.map(h=>h.capacity));
  const homeTitle=document.title;
  const destinations=new Map();
  function register(path,view,label,details={},pictures=[]){
    const page={path,view,label,...details};
    destinations.set(path,page);
    pictures.forEach((key,i)=>{
      const photoPath=path+'/photo/'+(i+1);
      destinations.set(photoPath,{...page,path:photoPath,label:media[key],pictures,photo:i});
    });
  }
  register('',null,'');
  register('menu','menu','Меню');
  register('contacts','contacts','Контакты');
  register('route','route','Как добраться',{},['gate']);
  register('gallery',null,'Фотографии',{},photos);
  register('houses','houses',services.houses.name,{cabin:0});
  allHouses.forEach(h=>{
    register('guest/'+h.key,'guest','Гид · '+h.name,{guestKey:h.key});
  });
  houses.forEach((h,i)=>{
    const base='houses/'+h.key;
    register(base,'houses',h.name,{cabin:i},h.photos);
    register(base+'/contact','call-houses',h.name+' · Свободные даты',{cabin:i});
  });
  for(let n=0;n<=maxParty;n++){
    register('houses/compare'+(n?'/'+n:''),'compare','Сравнить дома',{size:n});
  }
  for(const key of primary.filter(key=>key!=='houses')){
    register(key,key,services[key].name,{},services[key].photos);
  }
  register('guide','guide','Гид по комплексу',{spot:'park'});
  register('guide/all','guide','Гид по комплексу',{spot:null});
  for(const key of guide){
    register('guide/'+key,'guide',services[key].name,{spot:key},services[key].photos);
  }
  function address(key){
    if(key==='houses')return 'houses/'+houses[cabin].key;
    if(key==='compare')return 'houses/compare'+(partySize?'/'+partySize:'');
    if(key==='call-houses')return address('houses')+'/contact';
    if(key==='guest')return 'guest/'+houses[cabin].key;
    if(key==='guide')return 'guide/'+(spot||'all');
    return key||'';
  }
  let depth=0, closingAll=false, guestKey=houses[0]?.key||'';
  const baseURL=location.href.split('#')[0];
  const getPath=()=>location.hash.slice(1);
  function save(path,replace,extra={}){
    const page=destinations.get(path);
    if(!page)return;
    const state={resort:true,depth,path,...extra};
    history[replace?'replaceState':'pushState'](state,'',baseURL+(path?'#'+path:''));
    document.title=page.label?page.label+' — Дубай':homeTitle;
  }
  function syncAddress(){
    const path=box.open?(active?address(active):'gallery')+'/photo/'+(index+1):address(active);
    if(path!==getPath())save(path,true);
  }
  function visit(path){
    if(!destinations.has(path)||path===getPath())return;
    if(drawer.open&&!box.open){
      save(getPath(),true,{scroll:contents.scrollTop,focus:document.activeElement?.dataset.panel});
    }
    depth++;
    save(path,false);
    displayPage(destinations.get(path),false);
  }
  function openPanel(key){visit(key==='gallery'?'gallery/photo/1':address(key))}
  function displayPage(page,back,state={}){
    if(box.open&&!page.pictures)dismiss(box,innerFocus);
    const sameView=drawer.open&&active===page.view&&
      (page.cabin===undefined||page.cabin===cabin)&&(!('spot' in page)||page.spot===spot)&&
      (page.size===undefined||page.size===partySize);
    if(page.cabin!==undefined)cabin=page.cabin;
    if(page.guestKey!==undefined)guestKey=page.guestKey;
    if(page.size!==undefined)partySize=page.size;
    if('spot' in page)spot=page.spot;
    if(!page.view){
      if(drawer.open)dismiss(drawer,opener);
      active=null;
    }else if(!sameView||drawer.classList.contains('closing')){
      if(!drawer.open){
        opener=document.activeElement;
        drawer.classList.toggle('from-page',scrollY>24);
        drawer.showModal();
      }
      drawer.classList.remove('closing');
      active=page.view;
      drawer.dataset.view=active;
      $('.bar .back').hidden=depth===0&&!['call-houses','compare'].includes(active);
      contents.innerHTML=render(active);
      contents.scrollTop=state.scroll||0;
      const prev=state.focus&&(contents.querySelector('[data-panel="'+state.focus+'"]')||drawer.querySelector('.bar [data-panel="'+state.focus+'"]'));
      drag=null;
      if(active==='houses'){animateBook();preloadCabins()}
      (prev||$('#panel-title')).focus({preventScroll:true});
      if(!reduced.matches){
        if(active==='menu'){
          contents.querySelectorAll('nav span').forEach((el,i)=>{
            el.animate([{transform:'translateY(108%) rotate(3deg)'},{transform:'none'}],{delay:70+i*56,duration:560,fill:'backwards',easing:'cubic-bezier(.15,.7,.21,1)'});
          });
        }else if(active!=='houses')contents.animate([{opacity:0,transform:'translateX('+(back?-16:24)+'px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.18,.7,.21,1)'});
      }
    }
    if(page.pictures)openAlbum(page.pictures,page.photo);
  }
  function restore(){
    const raw=getPath();
    const entry=history.state;
    const state=entry?.resort&&entry.path===raw?entry:{};
    const back=state.depth<depth;
    depth=state.depth||0;
    let path=(!closingAll&&destinations.has(raw))?raw:'';
    if(path==='gallery')path='gallery/photo/1';
    if(path==='houses')path='houses/'+houses[0].key;
    closingAll=false;
    save(path,true,{scroll:state.scroll,focus:state.focus});
    displayPage(destinations.get(path),back,state);
  }
  function returnPage(){
    if(depth>0){history.back();return}
    const path=box.open?address(active):['call-houses','compare'].includes(active)?address('houses'):'';
    save(path,true);
    displayPage(destinations.get(path),true);
  }
  function leave(){
    if(!depth){save('',true);displayPage(destinations.get(''),true);return}
    closingAll=true;
    history.go(-depth);
  }
  async function dismiss(dialog,returnTo){
    if(dialog.classList.contains('closing')||!dialog.open)return;
    dialog.classList.add('closing');
    const transition=dialog.getAnimations().filter(a=>a.animationName?.includes('exit'));
    if(transition.length)await Promise.allSettled(transition.map(a=>a.finished));
    if(!dialog.classList.contains('closing'))return;
    dialog.close();dialog.classList.remove('closing');
    if(returnTo?.isConnected && returnTo!==document.body)returnTo.focus({preventScroll:true});
  }
  function closePanel(){leave()}
  function showPhoto(step){
    index=(index+step+album.length)%album.length;
    if(step)syncAddress();
    const key=album[index], frame=$('#frame');
    const img=new Image();
    img.alt=media[key];img.src=asset(key);
    const current=index;
    img.decode().catch(()=>{}).then(()=>{
      if(!box.open||current!==index||album[index]!==key)return;
      frame.replaceChildren(img);
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        img.animate([{opacity:.23,transform:'translateX('+Math.sign(step)*24+'px) scale(.99)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out'});
      }
    });
    $('.caption').textContent=media[key]+(album.length>1?'   ·   '+(index+1)+' / '+album.length:'');
  }
  function openAlbum(keys,idx){
    album=keys;index=idx;
    box.classList.remove('closing');
    $('#frame').replaceChildren();
    if(!box.open){innerFocus=document.activeElement;box.showModal()}
    for(const button of document.querySelectorAll('.filmbar button'))button.hidden=album.length<2;
    showPhoto(0);
  }
  function closeAlbum(){returnPage()}
  for(const dialog of [drawer,box]) {
    const close=dialog===box?closeAlbum:closePanel;
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
    dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
  }
  document.addEventListener('click',async e=>{
    const button=e.target.closest('button,a[data-panel],a[data-destination]');
    if(!button)return;
    if(button.matches('a')){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
    }
    const {panel,go,photos,index,album,copy,unit}=button.dataset;
    if(button.dataset.destination){visit(button.dataset.destination);return}
    if(button.dataset.scroll){
      const target=button.dataset.scroll==='top'?$('.weekend'):document.getElementById(button.dataset.scroll);
      target?.scrollIntoView({behavior:reduced.matches?'auto':'smooth'});
      return;
    }
    if(photos&&ignoreTap&&button.closest('.room-window')&&e.detail!==0)return;
    if(button.dataset.pick!==undefined){
      cabin=Number(button.dataset.pick);
      openPanel('houses');
      contents.querySelector('[data-unit="'+cabin+'"]').focus({preventScroll:true});
      return;
    }
    if(button.dataset.spot){
      spot=button.dataset.spot===spot?null:button.dataset.spot;
      syncAddress();
      for(const entry of contents.querySelectorAll('[data-spot]')){
        const selected=entry.dataset.spot===spot;
        entry.setAttribute('aria-expanded',String(selected));
        entry.closest('section').querySelector('.more').inert=!selected;
      }
    }
    if(unit!==undefined)turnPage(Number(unit));
    if(panel)openPanel(panel);
    if(go==='back')returnPage();
    if(go==='close')closePanel();
    if(photos)visit(address(active)+'/photo/'+(Number(index)+1));
    if(album==='close')closeAlbum();
    else if(album)showPhoto(album==='prev'?-1:1);
    if(copy){
      const isWifi=button.classList.contains('wifi-copy');
      const feedback=button.closest('.guest-wifi-card,.contact-card')?.querySelector('.feedback')||$('.feedback');
      const prevHtml=button.innerHTML;
      try{
        await navigator.clipboard.writeText(copy);
        if(feedback)feedback.textContent=isWifi?'Пароль скопирован':'Номер скопирован';
        button.innerHTML=isWifi?'Скопировано ✓':icon('check');
      }catch{
        const selection=getSelection();
        if(button.previousElementSibling)selection.selectAllChildren(button.previousElementSibling);
        const ok=document.execCommand('copy');
        if(feedback)feedback.textContent=ok?(isWifi?'Пароль скопирован':'Номер скопирован'):'Выделено. Выберите «Копировать».';
      }
      setTimeout(()=>{if(feedback)feedback.textContent='';button.innerHTML=prevHtml},2400);
    }
  });
  contents.addEventListener('pointerdown',e=>{
    ignoreTap=false;
    if(active!=='houses'||!e.isPrimary||e.button!==0||e.target.closest('.amenities')||!e.target.closest('.room-window,.room-story'))return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:performance.now(),width:$('.room-window').clientWidth,progress:0,dir:0};
  });
  contents.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.dir){
      if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){drag=null;return}
      if(Math.abs(dx)<7)return;
      contents.setPointerCapture(e.pointerId);
      ignoreTap=true;
    }
    drag.dir=dx>0?-1:1;
    drag.progress=Math.min(1,Math.abs(dx)/drag.width);
    if(!reduced.matches)showNextSlide(wrap(cabin+drag.dir),drag.dir,drag.progress);
  });
  function release(e){
    if(e.type==='lostpointercapture'&&e.target!==contents)return;
    if(!drag||drag.id!==e.pointerId)return;
    const {dir,progress,width,start}=drag;
    drag=null;
    if(!dir)return;
    if(e.type==='pointerup'&&(progress>.22||(progress*width>36&&performance.now()-start<360))){
      turnPage(cabin+dir,progress);
    }else if(!reduced.matches)showNextSlide(wrap(cabin+dir),dir,progress,true,true);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])contents.addEventListener(name,release);
  contents.addEventListener('pointerover',e=>{
    if(e.pointerType==='touch')return;
    const fob=e.target.closest('.room-key');
    if(fob&&!fob.contains(e.relatedTarget))swing(fob,e.movementX<0?10:-10);
  });
  drawer.addEventListener('keydown',e=>{
    if(active!=='houses'||box.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    turnPage(cabin+(e.key==='ArrowRight'?1:-1));
    if(e.target.matches('[data-unit]'))contents.querySelector('[aria-pressed=true]').focus();
  });
  box.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')showPhoto(1);
    if(e.key==='ArrowLeft')showPhoto(-1);
  });
  $('#frame').addEventListener('pointerdown',e=>{swipeStart=e.clientX});
  $('#frame').addEventListener('pointercancel',()=>{swipeStart=null});
  $('#frame').addEventListener('pointerup',e=>{
    if(swipeStart!==null && Math.abs(e.clientX-swipeStart)>40)showPhoto(e.clientX<swipeStart?1:-1);
    swipeStart=null;
  });
  $('#frame').addEventListener('click',e=>{if(e.target.id==='frame')closeAlbum()});
  window.addEventListener('popstate',restore);
  function setupLobby(){
    const keys=$('.lobby-keys'),view=$('.room-view'),room=$('#see-room'),zoom=$('#see-interior');
    let selected=0,displayed=0,turn=0;
    const print=$('.print-face');
    keys.innerHTML=houses.map((h,i)=>keyFob(h,i,true)).join('');
    function describe(i){
      const h=houses[i],path='house-'+h.key+'.html';
      $('#stay-name').textContent=h.name;
      $('#stay-story').textContent=h.story;
      let meta=document.querySelector('#stay-meta');
      if(!meta){
        meta=document.createElement('div');
        meta.id='stay-meta';
        meta.className='stay-meta';
        $('#stay-story').after(meta);
      }
      const tbl=String(h.tableCount||'').replace(/^до\s+/i,'');
      const bathLine=h.bathPrice==='Включена'?'Баня включена':'Баня '+h.bathPrice;
      const priceRow=h.customRate
        ?'<span class="stay-price"><strong>'+h.rate+'</strong></span>'
        :'<span class="stay-price">Вс–Чт <strong>'+h.weekdayPrice+'</strong> · Пт–Сб <strong>'+h.weekendPrice+'</strong> · '+bathLine+'</span>';
      meta.innerHTML='<div class="seat-stats stay-stats">'+
        '<div class="seat-stat"><span>Спальных мест</span><strong>'+h.sleepCount+'</strong></div>'+
        '<div class="seat-stat"><span>За столом до</span><strong>'+tbl+'</strong></div>'+
        '</div>'+priceRow+
        '<span class="stay-holiday">'+esc(window.resortCatalog.priceNote||'')+'</span>';
      room.href=zoom.href=path;
      zoom.setAttribute('aria-label',h.name);
      $('.door').src=asset(h.photos[0]);
    }
    describe(0);
    async function select(i){
      swing(keys.children[i],i>=selected?26:-26);
      document.dispatchEvent(new CustomEvent('roomchoice',{detail:i}));
      if(i===selected)return;
      const before=selected,sequence=++turn;
      selected=i;
      keys.children[before].setAttribute('aria-pressed','false');
      keys.children[i].setAttribute('aria-pressed','true');
      describe(i);
      if(i===displayed)return;
      const img=new Image();
      img.src=asset(houses[i].interior);
      img.dataset.room=houses[i].key;
      img.alt='';
      if(!reduced.matches){
        $('.room-note').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:motionEase});
      }
      try{await img.decode()}catch{
        if(sequence!==turn)return;
        img.src=asset(houses[i].photos[0]);
      }
      if(sequence!==turn)return;
      const direction=before===houses.length-1&&i===0?1:before===0&&i===houses.length-1?-1:Math.sign(i-before);
      const previous=print.cloneNode(true);
      previous.setAttribute('aria-hidden','true');
      previous.querySelector('[id]').removeAttribute('id');
      previous.classList.add('outgoing');
      view.replaceChildren(img);
      displayed=i;
      $('#print-caption').textContent=media[houses[i].interior];
      if(!reduced.matches){
        zoom.querySelectorAll('.outgoing').forEach(el=>el.remove());
        print.after(previous);
        const out=previous.animate([
          {transform:'rotate(3deg)',opacity:1},
          {transform:'translate('+(direction*6)+'%,-2%) rotate('+(direction*10)+'deg)',opacity:.95,offset:.3},
          {transform:'translate('+(direction*20)+'%,16%) rotate('+(direction*25)+'deg)',opacity:0}
        ],{duration:440,easing:'cubic-bezier(.49,.01,.5,.98)',fill:'forwards'});
        out.finished.then(()=>previous.remove(),()=>previous.remove());
        print.getAnimations().forEach(a=>a.cancel());
        print.animate([
          {transform:'rotate('+(-direction*13)+'deg) scale(.93)'},
          {transform:'rotate('+(3+direction*2)+'deg) scale(1)',offset:.7},
          {transform:'rotate(3deg)'}
        ],{duration:880,easing:'cubic-bezier(.21,.7,.25,1)'});
      }
    }
    keys.addEventListener('click',e=>{
      const btn=e.target.closest('[data-lobby-unit]');
      if(btn)select(Number(btn.dataset.lobbyUnit));
    });
    keys.addEventListener('pointerover',e=>{
      const btn=e.target.closest('[data-lobby-unit]');
      if(btn&&e.pointerType==='mouse'&&!btn.contains(e.relatedTarget))swing(btn,e.movementX<0?10:-10);
    });
    keys.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const i=wrap(selected+(e.key==='ArrowRight'?1:-1));
      keys.children[i].focus({preventScroll:true});
      select(i);
    });
    let press,skipClick=false;
    zoom.addEventListener('pointerdown',e=>{
      skipClick=false;
      if(!e.isPrimary||e.button!==0)return;
      press={id:e.pointerId,x:e.clientX,y:e.clientY};
      zoom.setPointerCapture(e.pointerId);
    });
    zoom.addEventListener('pointercancel',()=>{press=null});
    zoom.addEventListener('pointerup',e=>{
      if(press?.id!==e.pointerId)return;
      const dx=e.clientX-press.x,dy=e.clientY-press.y;
      press=null;
      if(Math.abs(dx)<38||Math.abs(dx)<Math.abs(dy)*1.5)return;
      skipClick=true;
      select(wrap(selected+(dx<0?1:-1)));
    });
    zoom.addEventListener('click',e=>{if(skipClick&&e.detail!==0)e.preventDefault()});
    const whenVisible=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      whenVisible.disconnect();
      for(const h of houses.slice(1)){
        const img=new Image();
        img.fetchPriority='low';
        img.src=asset(h.interior);
      }
      Array.from(keys.children).forEach((el,i)=>swing(el,-14+i,i*55));
    },{threshold:.18});
    whenVisible.observe(keys);
  }
  setupLobby();
  restore();
})();
