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
    houses:{name:'Гостевые дома',icon:'home',hint:'Бронирование и заезд',tel:booking,desc:'Уточните свободные даты, время заезда и стоимость проживания.'},
    hall:{name:'Банкетный зал',icon:'event',hint:'Свадьбы и праздники',tel:booking,photos:['hall'],desc:'Панорамные окна и зал до 120 гостей. С администратором можно обсудить дату, рассадку и меню для банкета или фуршета.'},
    museum:{name:'Автомузей',icon:'car',hint:'Экскурсии и посещение',tel:office,photos:['family','cars'],desc:'В коллекции собраны советские и американские ретроавтомобили. Для детей есть гоночный симулятор. Время экскурсии уточните у администратора комплекса.'},
    pool:{name:'Открытый бассейн',icon:'pool',hint:'Летний сезон',tel:'+7 960 067-66-76',desc:'Бассейн работает летом. По этому номеру можно узнать дату открытия, часы работы и стоимость входа.'},
    sport:{name:'Спорткомплекс',icon:'sport',hint:'Теннис, крытый бассейн и зал',tel:'+7 996 909-77-70',messenger:true,photos:['tennis'],desc:'Забронировать корт или уточнить расписание крытого бассейна и тренажёрного зала можно в переписке. Администратор отвечает в MAX, Telegram и WhatsApp.'},
    farm:{name:'Ферма гномов',icon:'leaf',hint:'Посещение с детьми',tel:'+7 927 048-25-25',desc:'Планируете поездку с детьми? На ферме подскажут часы работы и условия посещения.'},
    park:{name:'Парк Чингисхан',icon:'leaf',hint:'Озеро и подвесные мосты',photos:['bridge','lake'],desc:'Пройдите по освещённым дорожкам к подвесным мостам и спуститесь к роднику. У озера можно остановиться на отдых. В парке есть детская площадка.'}
  };
  const houses=[
    ['Дом № 2',6,'Четыре основных и два дополнительных спальных места. За столом поместятся восемь человек. Есть бильярд, кухня и зона для мангала.',['two','table']],
    ['Дом № 3',6,'Четыре основных и два дополнительных спальных места. За столом можно собраться вдесятером. В доме есть бильярд, на улице — мангал.',['three','green']],
    ['Дом № 4',14,'Шесть двуспальных кроватей и два дополнительных места. Во дворе есть летняя беседка и зона для мангала. Баня включена в стоимость.',['four']],
    ['Дом № 9',8,'Шесть основных и два дополнительных спальных места. В доме есть кухня и бильярд, рядом с домом — мангал и парковка.',['birches','kitchen']],
    ['Охотничий дом',12,'Два этажа, шесть основных и шесть дополнительных спальных мест. За столом можно разместить до 15 гостей. Баня включена в стоимость.',['hunting']]
  ];
  const menu={
    houses:['Гостевые дома','home'],hall:['Банкетный зал','event'],museum:['Автомузей','car'],
    guide:['Гид по комплексу','map'],gallery:['Все фото','photo'],route:['Как добраться','pin'],contacts:['Связаться','phone']
  };
  let history=[], active, opener, innerFocus, album=[], index=0, swipeStart=null;
  const title = text => '<h2 class="display" id="panel-title" tabindex="-1">'+text+'</h2>';
  const para = text => '<p class="desc">'+text+'</p>';
  const action = (label,to) => '<button class="pill filled" data-panel="'+to+'">'+label+icon('diagonal')+'</button>';
  function rows(data) {
    return '<div class="list">'+data.map(([to,name,symbol,hint='',photo])=>
      '<button data-panel="'+to+'" class="row">'+(photo?image(photo):'<span class="glyph">'+icon(symbol)+'</span>')+
      '<span class="item-name">'+name+(hint?'<small>'+hint+'</small>':'')+'</span>'+icon('arrow')+'</button>'
    ).join('')+'</div>';
  }
  function contact(item) {
    const digits=item.tel.replace(/\D/g,'');
    const link=item.messenger?'https://max.ru/chat/'+digits:'tel:+'+digits;
    return '<div class="contact-card"><div class="number"><span>'+item.tel+'</span><button class="circle copy" data-copy="+'+digits+'" aria-label="Скопировать номер">'+icon('copy')+'</button></div>'+
      '<a class="pill filled" href="'+link+'" '+(item.messenger?'target="_blank" rel="noopener noreferrer"':'')+'>'+icon(item.messenger?'diagonal':'phone')+(item.messenger?'Написать в MAX':'Позвонить')+'</a>'+
      '<span class="feedback" aria-live="polite"></span></div>';
  }
  function photoStrip(keys) {
    if(!keys)return '';
    return '<div class="strip">'+keys.map((key,i)=>'<button data-photos="'+keys.join(',')+'" data-index="'+i+'" aria-label="Увеличить фото. '+media[key]+'">'+image(key,media[key])+'<span>'+icon('diagonal')+'</span></button>').join('')+'</div>';
  }
  function render(key){
    const cards=Object.keys(services);
    if(key==='menu')return title('Меню')+rows(Object.entries(menu).map(([id,line])=>[id,...line]));
    if(key==='contacts')return title('С кем связаться?')+
      rows(cards.filter(k=>services[k].tel).map(k=>['call-'+k,services[k].name,services[k].icon,services[k].hint]));
    if(key==='guide')return title('Гид по комплексу')+
      '<button class="guide-photo" data-panel="gallery">'+image('bridge','')+'<span>'+icon('photo')+'Фотографии комплекса</span></button>'+
      rows(['park','pool','sport','farm','museum','hall','houses'].map(k=>[k,services[k].name,services[k].icon,services[k].hint]));
    if(key==='houses')return title('Гостевые дома')+
      rows(houses.map(([name,capacity,desc,pics],idx)=>['cabin-'+idx,name,'home','Спальных мест — до '+capacity,pics[0]]))+
      action('Узнать свободные даты','call-houses');
    if(key.startsWith('cabin-')){
      const [name,capacity,description,keys]=houses[Number(key.slice(6))];
      return title(name)+photoStrip(keys)+para(description)+action('Уточнить даты и стоимость','call-houses');
    }
    if(key==='route')return title('Как добраться')+photoStrip(['gate'])+
      para('Республика Татарстан, Высокогорский район, трасса М‑7. На фотографии — въезд в комплекс «Дубай».')+
      '<a class="pill filled" href="https://yandex.ru/maps/-/CCUNRKD2-D" rel="noopener noreferrer" target="_blank">Открыть в Яндекс Картах'+icon('diagonal')+'</a>';
    const call=key.startsWith('call-'), service=services[key.replace('call-','')];
    return title(service.name)+(!call?photoStrip(service.photos):'')+para(service.desc)+
      (service.tel?contact(service):action('Посмотреть маршрут','route'));
  }
  function openPanel(key,back=false){
    if(key==='gallery'){openAlbum(photos,0);return}
    const previousHeight=drawer.open ? drawer.offsetHeight : null;
    if(!drawer.open){
      opener=document.activeElement;history=[];
      drawer.showModal();
    }else if(!back){
      history.push({key:active,scroll:contents.scrollTop,focus:document.activeElement?.dataset.panel});
    }
    const last=back?history.pop():null;
    active=last?.key||key;
    $('.bar .back').hidden=!history.length;
    contents.innerHTML=render(active);
    contents.scrollTop=last?.scroll||0;
    const prev=last?.focus && contents.querySelector('[data-panel="'+last.focus+'"]');
    (prev||$('#panel-title')).focus({preventScroll:true});
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      if(previousHeight!==null && matchMedia('(max-width: 700px)').matches){
        const height=drawer.offsetHeight;
        if(Math.abs(height-previousHeight)>1)drawer.animate([{height:previousHeight+'px'},{height:height+'px'}],{duration:380,easing:'cubic-bezier(.18,.7,.21,1)'});
      }
      contents.animate([{opacity:0,transform:'translateX('+(back?-16:24)+'px)'},{opacity:1,transform:'none'}],{duration:380,easing:'cubic-bezier(.18,.7,.21,1)'});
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
    const {panel,go,photos,index,album,copy}=button.dataset;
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
