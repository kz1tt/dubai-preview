(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const icon = name => '<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const asset = key => window.resortMedia?.[key] || 'assets/'+key+'.webp';
  const image = (key,alt='') => '<img src="'+asset(key)+'" alt="'+alt+'">';
  const drawer=$('#drawer'), contents=$('#contents'), box=$('#lightbox');
  const media={
    two:'Дом № 2 зимой', table:'Столовая в доме № 2', three:'Дом № 3', green:'Бильярд в доме № 3',
    four:'Гостиная в доме № 4', birches:'Дом № 9 в берёзах', kitchen:'Кухня в доме № 9',
    billiard:'Бильярдная', hunting:'Охотничий дом', bridge:'Подвесной мост в парке', lake:'У озера',
    gate:'Въезд в комплекс', hall:'Банкетный зал', houses:'Гостевые дома', family:'На экскурсии в автомузее',
    cars:'Коллекция ретроавтомобилей', tennis:'Теннисный корт'
  };
  const photos=['two','birches','bridge','lake','hall','family','cars','houses','kitchen','gate'];
  // Public contact links from the resort website. Confirm routing with the operators before launch.
  const booking='+7 937 528-08-36', office='+7 960 048-54-66';
  const services={
    houses:{name:'Гостевые дома',tel:booking,desc:'Уточните свободные даты, время заезда и стоимость проживания.'},
    hall:{name:'Банкетный зал',tel:booking,photos:['hall'],desc:'Панорамные окна и зал до 120 гостей. С администратором можно обсудить дату, рассадку и меню для банкета или фуршета.'},
    museum:{name:'Автомузей',tel:office,photos:['family','cars'],desc:'В коллекции собраны советские и американские ретроавтомобили. Для детей есть гоночный симулятор. Время экскурсии уточните у администратора комплекса.'},
    pool:{name:'Открытый бассейн',tel:'+7 960 067-66-76',desc:'Бассейн работает летом. По этому номеру можно узнать дату открытия, часы работы и стоимость входа.'},
    sport:{name:'Спорткомплекс',tel:'+7 996 909-77-70',messenger:true,photos:['tennis'],desc:'Напишите администратору, чтобы забронировать корт или узнать расписание крытого бассейна и тренажёрного зала.'},
    farm:{name:'Ферма гномов',tel:'+7 927 048-25-25',desc:'Планируете поездку с детьми? На ферме подскажут часы работы и условия посещения.'},
    park:{name:'Парк Чингисхан',photos:['bridge','lake'],desc:'Пройдите по освещённым дорожкам к подвесным мостам и спуститесь к роднику. У озера можно остановиться на отдых. В парке есть детская площадка.'}
  };
  // Primary and extra beds are separate. Dining seats don't count towards sleeping capacity.
  const houses=[
    {key:'2', beds:4, extra:2, photos:['two','table'], feature:'Бильярд и стол на 8 человек',
      detail:'За столом на кухне поместятся восемь человек. В доме есть бильярд, во дворе — мангал.'},
    {key:'3', beds:4, extra:2, photos:['three','green'], feature:'Бильярд и стол на 10 человек',
      detail:'За столом можно собраться вдесятером. В доме есть бильярд, во дворе — мангал.'},
    {key:'4', beds:12, extra:2, photos:['four'], feature:'Баня входит в стоимость',
      detail:'Шесть двуспальных кроватей. Во дворе беседка и мангал. Баня входит в стоимость.'},
    {key:'9', beds:6, extra:2, photos:['birches','kitchen'], feature:'Бильярд и парковка у дома',
      detail:'В доме есть кухня и бильярд. Рядом с домом можно поставить машину и приготовить ужин на мангале.'},
    {key:'deer', beds:6, extra:6, photos:['hunting'], feature:'Баня и стол на 15 человек',
      detail:'Два этажа и большой стол на пятнадцать человек. Баня входит в стоимость.'}
  ].map(h=>({...h,capacity:h.beds+h.extra,name:h.key==='deer'?'Охотничий дом':'Дом № '+h.key}));
  let cabin=0, spot='park', partySize=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wrap=i=>(i+houses.length)%houses.length;
  const guestCount=n=>n===1?'1 гость':n>=2&&n<=4?n+' гостя':n+' гостей';
  function itinerary(){
    return '<h2 id="panel-title" class="accessible" tabindex="-1">Меню</h2>'+
      '<nav class="stops" aria-label="Направления">'+
      ['houses','hall','museum'].map(key=>
        '<button class="chapter" data-panel="'+key+'"><span>'+services[key].name+'</span></button>').join('')+
      '</nav><nav class="secondary" aria-label="Для гостей">'+
      '<button data-panel="guide"><span>Гид по комплексу</span></button>'+
      '<button data-panel="gallery"><span>Фотографии</span></button>'+
      '<button data-panel="route"><span>Как добраться</span></button></nav>';
  }
  const linkTo=item=>(item.messenger?'https://max.ru/chat/':'tel:+')+item.tel.replace(/\D/g,'');
  const external='target="_blank" rel="noopener noreferrer"';
  function directory(){
    const number=(key,caption)=>{
      const item=services[key];
      return '<a class="call-line" href="'+linkTo(item)+'" '+(item.messenger?external:'')+'>'+
        '<span class="line-name">'+(caption||item.name)+'</span>'+
        '<span class="digits">'+(item.messenger?'Написать в MAX '+icon('diagonal'):item.tel)+'</span></a>';
    };
    return title('Контакты')+'<section class="book">'+
      number('houses','Дома и банкетный зал')+number('museum')+
      number('pool','Открытый бассейн · летом')+
      number('sport','Спорткомплекс и крытый бассейн')+number('farm')+'</section>'+
      '<button class="find" data-panel="route">'+icon('pin')+'Как добраться</button>';
  }
  function fieldGuide(){
    return title('Гид по комплексу')+'<div class="places">'+
      ['park','sport','pool','farm'].map(key=>{
        const {name,desc,tel,messenger,photos}=services[key];
        const call=tel?'<a href="'+linkTo(services[key])+'" '+(messenger?external:'')+'>'+(messenger?'Написать в MAX':icon('phone')+tel)+'</a>':'';
        const album=photos?'<button data-photos="'+photos.join(',')+'" data-index="0">'+icon('photo')+'Фотографии</button>':'';
        return '<section><h3><button data-spot="'+key+'" aria-controls="info-'+key+'" aria-expanded="'+(spot===key)+'">'+name+'</button></h3>'+
          '<div id="info-'+key+'" class="more" '+(spot===key?'':'inert')+'><div>'+para(desc)+'<div class="ways">'+album+call+'</div></div></div></section>';
      }).join('')+'</div><button class="find" data-panel="contacts">'+icon('phone')+'Все контакты</button>';
  }
  function keyFob(h,i){
    const stamp=h.key==='deer'?'<use href="#stag"/>':'<text x="40" y="'+(h.key==='2'?81:77)+'">'+h.key+'</text>';
    return '<button class="room-key" data-unit="'+i+'" aria-label="'+h.name+', до '+h.capacity+' гостей" aria-pressed="'+(i===cabin)+'">'+
      '<svg class="pendant" viewBox="0 0 80 124" aria-hidden="true">'+
        '<path d="M37 38C15 32 26 10 40 10S61 36 42 39" fill="none" stroke="#50321d" stroke-width="4"/>'+
        '<path d="M37 38C15 32 26 10 40 10S61 36 42 39" fill="none" stroke="url(#ring)" stroke-width="2.8"/>'+
        '<use href="#charm"/><use class="gold" href="#silhouette" fill="url(#satin)" transform="translate(2.4 4.2) scale(.94)"/>'+
        '<g class="engraving"><use href="#trim"/>'+stamp+'</g>'+
        '<g clip-path="url(#enamel)"><path class="glint" fill="url(#shine)" d="M-20 1H100V37H-20Z"/></g>'+
        '<path d="M40 38C60 37 59 10 40 10" fill="none" stroke="#5b3e23" stroke-width="4.3" stroke-linecap="round"/>'+
        '<path d="M40 37C60 36 59 9 40 9" fill="none" stroke="url(#ring)" stroke-width="3" stroke-linecap="round"/>'+
      '</svg><svg class="peg" viewBox="0 0 80 24" aria-hidden="true"><circle cx="40" cy="12" r="8" fill="#221415"/><circle cx="40" cy="11" r="7.5" fill="url(#stud)"/></svg>'+
      '<span>'+h.capacity+' мест</span></button>';
  }
  function cabinPicture(i){
    const h=houses[i];
    return '<div class="exposure" data-slide="'+i+'">'+image(h.photos[0],media[h.photos[0]])+'</div>';
  }
  function caption(h){
    return icon('expand')+'<span>'+(h.photos.length===1?'Фото':'Все фото ('+h.photos.length+')')+'</span>';
  }
  function description(h){
    return '<div class="room-name"><h3 class="'+(h.key==='deer'?'long':'')+'">'+h.name+'</h3>'+
      '<p class="capacity">до '+h.capacity+' гостей</p></div>'+
      '<p class="room-spec">'+h.beds+' основных '+(h.beds===4?'места':'мест')+' и '+h.extra+' дополнительных</p>'+
      '<p class="room-detail">'+h.detail+'</p>';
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
          '<div class="rack" role="group" aria-label="Выбрать дом по номеру">'+houses.map(keyFob).join('')+'</div>'+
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
      '<input type="range" min="0" max="14" step="1" value="'+partySize+'" id="party-size" aria-valuetext="'+(partySize?guestCount(partySize):'Все дома')+'" style="--pct:'+partySize*100/14+'%"></div>'+
      '<div class="choices" aria-live="polite">'+options()+'</div></div>';
  }
  contents.addEventListener('input',e=>{
    if(e.target.id!=='party-size')return;
    partySize=e.target.valueAsNumber;
    const output=partySize?guestCount(partySize):'Все дома';
    $('.party output').value=output;
    e.target.setAttribute('aria-valuetext',output);
    e.target.style.setProperty('--pct',partySize*100/14+'%');
    $('.choices').innerHTML=options();
  });
  let history=[], active, opener, innerFocus, album=[], index=0, swipeStart=null;
  const title = text => '<h2 class="display" id="panel-title" tabindex="-1">'+text+'</h2>';
  const para = text => '<p class="desc">'+text+'</p>';
  const action = (label,to) => '<button class="pill filled" data-panel="'+to+'">'+label+icon('diagonal')+'</button>';
  function contact(item) {
    const digits=item.tel.replace(/\D/g,'');
    const link=linkTo(item);
    return '<div class="contact-card"><div class="number"><span>'+item.tel+'</span><button class="circle copy" data-copy="+'+digits+'" aria-label="Скопировать номер">'+icon('copy')+'</button></div>'+
      '<a class="pill filled" href="'+link+'" '+(item.messenger?'target="_blank" rel="noopener noreferrer"':'')+'>'+icon(item.messenger?'diagonal':'phone')+(item.messenger?'Написать в MAX':'Позвонить')+'</a>'+
      '<span class="feedback" aria-live="polite"></span></div>';
  }
  function photoStrip(keys) {
    if(!keys)return '';
    return '<div class="strip">'+keys.map((key,i)=>'<button data-photos="'+keys.join(',')+'" data-index="'+i+'" aria-label="Увеличить фото. '+media[key]+'">'+image(key,media[key])+'<span>'+icon('diagonal')+'</span></button>').join('')+'</div>';
  }
  function render(key){
    if(key==='menu')return itinerary();
    if(key==='contacts')return directory();
    if(key==='guide')return fieldGuide();
    if(key==='houses')return houseBook();
    if(key==='compare')return compareBook();
    if(key==='route')return title('Как добраться')+photoStrip(['gate'])+
      para('Республика Татарстан, Высокогорский район, трасса М‑7. На фотографии — въезд в комплекс «Дубай».')+
      '<a class="pill filled" href="https://yandex.ru/maps/-/CCUNRKD2-D" rel="noopener noreferrer" target="_blank">Открыть в Яндекс Картах'+icon('diagonal')+'</a>';
    if(key==='call-houses')return title(houses[cabin].name)+para(services.houses.desc)+contact(services.houses);
    const service=services[key];
    return title(service.name)+photoStrip(service.photos)+para(service.desc)+contact(service);
  }
  function openPanel(key,back=false){
    if(key==='gallery'){openAlbum(photos,0);return}
    if(!drawer.open){
      opener=document.activeElement;history=[];
      drawer.showModal();
    }else if(!back){
      history.push({key:active,scroll:contents.scrollTop,focus:document.activeElement?.dataset.panel});
    }
    const last=back?history.pop():null;
    active=last?.key||key;
    drawer.dataset.view=active;
    $('.bar .back').hidden=!history.length;
    contents.innerHTML=render(active);
    contents.scrollTop=last?.scroll||0;
    const prev=last?.focus && (contents.querySelector('[data-panel="'+last.focus+'"]')||drawer.querySelector('.bar [data-panel="'+last.focus+'"]'));
    drag=null;
    if(active==='houses'){animateBook();preloadCabins()}
    (prev||$('#panel-title')).focus({preventScroll:true});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(active==='menu'){
        contents.querySelectorAll('nav span').forEach((el,i)=>{
          el.animate([{transform:'translateY(108%) rotate(3deg)'},{transform:'none'}],{delay:70+i*56,duration:560,fill:'backwards',easing:'cubic-bezier(.15,.7,.21,1)'});
        });
      }else if(active!=='houses')contents.animate([{opacity:0,transform:'translateX('+(back?-16:24)+'px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.18,.7,.21,1)'});
    }
  }
  async function dismiss(dialog,returnTo){
    if(dialog.classList.contains('closing')||!dialog.open)return;
    dialog.classList.add('closing');
    const transition=dialog.getAnimations().filter(a=>a.animationName?.includes('exit'));
    if(transition.length)await Promise.allSettled(transition.map(a=>a.finished));
    dialog.close();dialog.classList.remove('closing');
    if(returnTo?.isConnected && returnTo!==document.body)returnTo.focus({preventScroll:true});
  }
  function closePanel(){dismiss(drawer,opener)}
  function showPhoto(step){
    index=(index+step+album.length)%album.length;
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
    album=keys;index=idx;innerFocus=document.activeElement;
    $('#frame').replaceChildren();box.showModal();
    for(const button of document.querySelectorAll('.filmbar button'))button.hidden=album.length<2;
    showPhoto(0);
  }
  function closeAlbum(){dismiss(box,innerFocus)}
  for(const dialog of [drawer,box]) {
    const close=dialog===box?closeAlbum:closePanel;
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
    dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
  }
  document.addEventListener('click',async e=>{
    const button=e.target.closest('button');
    if(!button)return;
    const {panel,go,photos,index,album,copy,unit}=button.dataset;
    if(photos&&ignoreTap&&button.closest('.room-window')&&e.detail!==0)return;
    if(button.dataset.pick!==undefined){
      cabin=Number(button.dataset.pick);
      openPanel(null,true);
      contents.querySelector('[data-unit="'+cabin+'"]').focus({preventScroll:true});
      return;
    }
    if(button.dataset.spot){
      spot=button.dataset.spot===spot?null:button.dataset.spot;
      for(const entry of contents.querySelectorAll('[data-spot]')){
        const selected=entry.dataset.spot===spot;
        entry.setAttribute('aria-expanded',String(selected));
        entry.closest('section').querySelector('.more').inert=!selected;
      }
    }
    if(unit!==undefined)turnPage(Number(unit));
    if(panel)openPanel(panel);
    if(go==='back'&&history.length)openPanel(null,true);
    if(go==='close')closePanel();
    if(photos)openAlbum(photos.split(','),Number(index));
    if(album==='close')closeAlbum();
    else if(album)showPhoto(album==='prev'?-1:1);
    if(copy){
      const feedback=$('.feedback');
      try{
        await navigator.clipboard.writeText(copy);
        feedback.textContent='Номер скопирован';button.innerHTML=icon('check');
      }catch{
        const selection=getSelection();
        selection.selectAllChildren(button.previousElementSibling);
        const ok=document.execCommand('copy');
        feedback.textContent=ok?'Номер скопирован':'Номер выделен. Выберите «Копировать».';
      }
      setTimeout(()=>{feedback.textContent='';button.innerHTML=icon('copy')},2400);
    }
  });
  contents.addEventListener('pointerdown',e=>{
    ignoreTap=false;
    if(active!=='houses'||!e.isPrimary||e.button!==0||!e.target.closest('.room-window,.room-story'))return;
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
})();
