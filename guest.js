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
  const houses=[
    ['Дом № 2',6,'Четыре основных и два дополнительных спальных места. За столом поместятся восемь человек. Есть бильярд, кухня и зона для мангала.',['two','table']],
    ['Дом № 3',6,'Четыре основных и два дополнительных спальных места. За столом можно собраться вдесятером. В доме есть бильярд, на улице — мангал.',['three','green']],
    ['Дом № 4',14,'Шесть двуспальных кроватей и два дополнительных места. Во дворе есть летняя беседка и зона для мангала. Баня включена в стоимость.',['four']],
    ['Дом № 9',8,'Шесть основных и два дополнительных спальных места. В доме есть кухня и бильярд, рядом с домом — мангал и парковка.',['birches','kitchen']],
    ['Охотничий дом',12,'Два этажа, шесть основных и шесть дополнительных спальных мест. За столом можно разместить до 15 гостей. Баня включена в стоимость.',['hunting']]
  ];
  let cabin=0, swipe=null, spot='park';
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
  function houseCard(){
    const [name,capacity,desc,pics]=houses[cabin];
    return '<button class="house-img" data-photos="'+pics.join(',')+'" data-index="0" aria-label="Открыть фотографии. '+name+'">'+
      image(pics[0],name)+'<span>'+icon('photo')+' '+pics.length+'</span></button>'+
      '<article class="house-desc"><div><h3>'+name+'</h3><span>до '+capacity+' гостей</span></div>'+
      para(desc)+'</article>';
  }
  function houseBook(){
    return '<h2 class="accessible" id="panel-title" tabindex="-1">Гостевые дома</h2>'+
      '<div class="units" role="group" aria-label="Выбрать дом">'+['№ 2','№ 3','№ 4','№ 9','Охотничий'].map((label,i)=>
        '<button data-unit="'+i+'" aria-pressed="'+(i===cabin)+'">'+label+'<small>'+houses[i][1]+' мест</small></button>').join('')+'</div>'+
      '<div class="folio" aria-live="polite">'+houseCard()+'</div><div class="hold">'+action('Узнать свободные даты','call-houses')+'</div>';
  }
  function turnPage(next){
    if(active!=='houses'||next===cabin)return;
    const diff=Math.sign(next-cabin);
    cabin=(next+houses.length)%houses.length;
    for(const btn of contents.querySelectorAll('[data-unit]'))btn.setAttribute('aria-pressed',String(Number(btn.dataset.unit)===cabin));
    const folio=$('.folio');
    folio.innerHTML=houseCard();
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const opts={duration:590,easing:'cubic-bezier(.15,.83,.26,1)'};
    folio.querySelector('img').animate([{opacity:.55,transform:'scale(1.09) translateX('+diff*3+'%)'},{opacity:1,transform:'none'}],opts);
    folio.querySelector('article').animate([{opacity:0,transform:'translateX('+diff*28+'px)'},{opacity:1,transform:'none'}],opts);
  }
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
    if(key==='route')return title('Как добраться')+photoStrip(['gate'])+
      para('Республика Татарстан, Высокогорский район, трасса М‑7. На фотографии — въезд в комплекс «Дубай».')+
      '<a class="pill filled" href="https://yandex.ru/maps/-/CCUNRKD2-D" rel="noopener noreferrer" target="_blank">Открыть в Яндекс Картах'+icon('diagonal')+'</a>';
    if(key==='call-houses')return title(houses[cabin][0])+para(services.houses.desc)+contact(services.houses);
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
    const prev=last?.focus && (contents.querySelector('[data-panel="'+last.focus+'"]')||$('.bar .contact'));
    (prev||$('#panel-title')).focus({preventScroll:true});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(active==='menu'){
        contents.querySelectorAll('nav span').forEach((el,i)=>{
          el.animate([{transform:'translateY(108%) rotate(3deg)'},{transform:'none'}],{delay:70+i*56,duration:560,fill:'backwards',easing:'cubic-bezier(.15,.7,.21,1)'});
        });
      }else contents.animate([{opacity:0,transform:'translateX('+(back?-16:24)+'px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.18,.7,.21,1)'});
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
  contents.addEventListener('touchstart',e=>{
    swipe=e.target.closest('.folio')?e.touches[0]:null;
  },{passive:true});
  contents.addEventListener('touchend',e=>{
    if(!swipe)return;
    const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
    swipe=null;
    if(Math.abs(dx)>44&&Math.abs(dx)>1.3*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      turnPage(cabin+(dx<0?1:-1));
    }
  },{passive:false});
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
