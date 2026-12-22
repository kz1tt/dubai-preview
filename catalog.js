(() => {
  'use strict';
  const media={
    two:'Дом № 2 зимой', table:'Столовая в доме № 2', three:'Дом № 3', green:'Бильярд в доме № 3',
    four:'Гостиная в доме № 4', kitchen:'Кухня в доме № 9',
    hunting:'Охотничий дом', bridge:'Подвесной мост в парке', lake:'У озера',
    gate:'Въезд в комплекс', hall:'Банкетный зал', winterHouses:'Гостевые дома зимой', family:'На экскурсии в автомузее',
    cars:'Коллекция ретроавтомобилей', tennis:'Теннисный корт'
  };
  Object.assign(media,{
    dinner:'За столом в гостевом доме',shore:'На берегу',
    twoDining:'Столовая в доме № 2',twoPool:'Бильярд в доме № 2',twoWash:'Детали интерьера',twoBath:'Баня',twoLiving:'Гостиная в доме № 2',
    threeKitchen:'Кухня в доме № 3',threeBed:'Комната отдыха в доме № 3',threeDining:'Столовая в доме № 3',winterThreeYard:'Двор дома № 3',threeSofa:'Спальня в доме № 3',
    fourWinter:'Дом № 4 зимой',fourCozyBed:'Спальня в доме № 4',
    fourShower:'Душевая в доме № 4',fourBed:'Спальня в доме № 4',fourTable:'Столовая в доме № 4',fourKitchen:'Кухня в доме № 4',
    ninePool:'Бильярд в доме № 9',nineFire:'Мангальная зона у дома № 9',huntingTable:'Столовая в Охотничьем доме',
    huntingPool:'Бильярд в Охотничьем доме',huntingBed:'Спальня в Охотничьем доме'
  });
  Object.assign(media,{
    tea:'Чай у камина',twoNight:'Вечер у дома № 2',threeRoom:'Спальня в доме № 3',
    winterNine:'Дом № 9 среди берёз',fire:'Камин в доме № 9',pine:'Новогодняя ёлка',
    twoFrost:'Дом № 2 после снегопада',fourDining:'Зал на 20 гостей в доме № 4',
    snowfall:'Снегопад в ельнике',nineKitchen:'Кухня в доме № 9',winterCabin:'Дом у сосны',
    logs:'Огонь в камине',twoSun:'Зимнее утро у дома № 2',nineHearth:'Кухня с камином в доме № 9',
    huntingWinter:'Охотничий дом зимой',fourSeats:'За общим столом в доме № 4',
    threeGame:'Русский бильярд в доме № 3',threeSnow:'Дорога к дому № 3',
    fourBlue:'Спальня в доме № 4',winterHuntingSide:'Охотничий дом со стороны двора'
  });
  const defaultPhotos=['twoSun','tea','snowfall','fourWinter','fourDining','threeGame','pine','huntingWinter','threeRoom',
    'fire','hall','family','cars','winterCabin','dinner','winterNine','lake','bridge','huntingPool',
    'winterHouses','shore','gate','table','nineHearth','logs','twoNight'];
  const defaultCat=id=>['hall','family','cars'].includes(id)?3:['lake','bridge','shore','gate','winterHouses','snowfall'].includes(id)?2:1;
  // Built-in thumbnails known to exist as assets/<id>-sm.webp (avoids 404 on assets without -sm).
  const hasBuiltInThumb=new Set([
    'billiard','birches','bridge','cars','dinner','family','fire','four','fourBed','fourBlue',
    'fourCozyBed','fourDining','fourKitchen','fourSeats','fourShower','fourTable','fourWinter',
    'gate','green','hall','hand','houses','hunting','huntingBed','huntingPool','huntingSide',
    'huntingTable','huntingWinter','kitchen','lake','lights','logs','nineAutumn','nineFire',
    'nineHearth','nineKitchen','ninePool','pine','shore','snowfall','table','tea','tennis',
    'three','threeBed','threeDining','threeGame','threeKitchen','threeRoom','threeSnow',
    'threeSofa','threeYard','two','twoBath','twoFrost','twoNight','twoSun','twoWash',
    'winterCabin','winterHouses','winterHuntingSide','winterNine','winterThreeYard'
  ]);
  // Public contact links from the resort website. Confirm routing with the operators before launch.
  const booking='+7 960 048-54-66', office='+7 960 048-54-66';
  const services={
    houses:{name:'Гостевые дома',tel:booking,desc:'Уточните свободные даты, время заезда и стоимость проживания.'},
    hall:{name:'Банкетный зал',tel:booking,photos:['hall'],desc:'Свадьба, юбилей или семейный ужин в зале с панорамными окнами. Меню и рассадку можно обсудить с администратором.'},
    museum:{name:'Автомузей',tel:office,photos:['family','cars'],desc:'В коллекции собраны советские и американские ретроавтомобили. Для детей есть гоночный симулятор. Время экскурсии уточните у администратора комплекса.'},
    pool:{name:'Открытый бассейн',tel:'+7 960 067-66-76',desc:'Бассейн работает летом. По этому номеру можно узнать дату открытия, часы работы и стоимость входа.'},
    sport:{name:'Спорткомплекс',tel:'+7 996 909-77-70',photos:['tennis'],desc:'Напишите администратору, чтобы забронировать корт или узнать расписание крытого бассейна и тренажёрного зала.'},
    farm:{name:'Ферма гномов',tel:'+7 927 048-25-25',desc:'Планируете поездку с детьми? На ферме подскажут часы работы и условия посещения.'},
    park:{name:'Парк Чингисхан',photos:['bridge','lake'],desc:'Пройдите по освещённым дорожкам к подвесным мостам и спуститесь к роднику. У озера можно остановиться на отдых. В парке есть детская площадка.'}
  };
  // Primary and extra beds are separate. Dining seats don't count towards sleeping capacity.
  const priceNote='В праздничные дни цена может отличаться — уточняйте у администратора.';
  const houses=[
    {key:'2', beds:4, extra:2, sleepCount:'8', tableCount:'до 10', seatLabel:'8–10 мест', seatNote:'Спальных мест: 8   ·   За столом: до 10', weekdayPrice:'9 500 ₽', weekendPrice:'13 000 ₽', bathPrice:'4 000 ₽ / 3 ч', defaultRate:'Вс–Чт 9 500 ₽ · Пт–Сб 13 000 ₽', photos:['twoSun','table'], feature:'Бильярд и баня 4 000 ₽ / 3 ч',
      interior:'table', story:'Две спальни с двуспальными кроватями, гостиная с русским бильярдом и оборудованная кухня (плита, холодильник, микроволновка). Во дворе — мангальная зона и парковка. Баня на 3 часа оплачивается отдельно.',
      detail:'В доме две спальни с двуспальными кроватями и гостиная с русским бильярдом. Баня (3 часа) — 4 000 ₽.'},
    {key:'3', beds:4, extra:2, sleepCount:'8', tableCount:'до 10', seatLabel:'8–10 мест', seatNote:'Спальных мест: 8   ·   За столом: до 10', weekdayPrice:'9 500 ₽', weekendPrice:'13 000 ₽', bathPrice:'4 000 ₽ / 3 ч', defaultRate:'Вс–Чт 9 500 ₽ · Пт–Сб 13 000 ₽', photos:['three','green'], feature:'Бильярд и баня 4 000 ₽ / 3 ч',
      interior:'green', story:'Две спальни, просторная гостиная с русским бильярдом и кухня со всем необходимым — за одним столом комфортно соберётся до десяти человек. По запросу поставим детскую кроватку. Во дворе мангал и парковка.',
      detail:'Две спальни с двуспальными кроватями и гостиная с русским бильярдом. Для малыша можно попросить детскую кроватку.'},
    {key:'4', beds:12, extra:2, sleepCount:'14', tableCount:'до 20', seatLabel:'20 мест', seatNote:'Спальных мест: 14   ·   За столом: до 20', weekdayPrice:'18 000 ₽', weekendPrice:'20 000 ₽', bathPrice:'Включена', defaultRate:'Вс–Чт 18 000 ₽ · Пт–Сб 20 000 ₽', photos:['fourWinter','fourDining'], feature:'Баня входит в стоимость',
      interior:'fourDining', story:'Большой двухэтажный дом для компании: шесть спален (в каждой свой душ и туалет), общий зал со столом на 20 гостей, кухня и мангальная зона. Рядом летняя беседка, а баня уже входит в стоимость.',
      detail:'В зале за столом поместятся 20 человек. Для ночёвки есть шесть спален на двух этажах, в каждой свой душ и туалет.'},
    {key:'9', beds:6, extra:2, sleepCount:'8', tableCount:'до 10', seatLabel:'8–10 мест', seatNote:'Спальных мест: 8   ·   За столом: до 10', weekdayPrice:'12 000 ₽', weekendPrice:'14 000 ₽', bathPrice:'4 000 ₽ / 3 ч', defaultRate:'Вс–Чт 12 000 ₽ · Пт–Сб 14 000 ₽', photos:['winterNine','kitchen'], feature:'Камин, бильярд и баня 4 000 ₽ / 3 ч',
      interior:'kitchen', story:'Уютный дом среди берёз: две спальни со своими душевыми и санузлами, кухня с настоящим камином и гостиная с русским бильярдом. Во дворе мангал и парковка, баню можно растопить отдельно.',
      detail:'На кухне можно посидеть у камина, в гостиной сыграть в русский бильярд. В каждой из двух спален свой душ и туалет.'},
    {key:'deer', beds:6, extra:6, sleepCount:'12', tableCount:'до 15', seatLabel:'15 мест', seatNote:'Спальных мест: 12   ·   За столом: до 15', weekdayPrice:'15 000 ₽', weekendPrice:'17 000 ₽', bathPrice:'Включена', defaultRate:'Вс–Чт 15 000 ₽ · Пт–Сб 17 000 ₽', photos:['huntingWinter'], feature:'Баня и стол на 15 человек',
      interior:'huntingPool', story:'Двухэтажный дом с каминно-охотничьей атмосферой: бильярдная, три двуспальные кровати, дополнительные места, большой стол на 15 гостей, волейбольная площадка и мангал во дворе. Баня входит в стоимость.',
      detail:'Два этажа, три двуспальные кровати и стол на пятнадцать человек. Баня входит в стоимость.'}
  ].map(h=>({...h,capacity:Math.max(h.beds+h.extra,h.key==='deer'?12:8),name:h.key==='deer'?'Охотничий дом':'Дом № '+h.key}));
  const extras={
    '2':['twoDining','twoPool','twoLiving','twoWash','twoBath','two','twoFrost','twoNight'],
    '3':['threeKitchen','threeSofa','threeDining','threeBed','winterThreeYard','threeRoom','threeGame','threeSnow'],
    '4':['fourCozyBed','fourBlue','fourSeats','pine','fourBed','fourKitchen','fourShower'],
    '9':['ninePool','nineFire','tea','nineKitchen','fire','nineHearth'],
    deer:['huntingPool','huntingBed','huntingTable','winterHuntingSide','hunting']
  };
  const fields=window.resortSettings||{};
  const photoCfg=window.resortPhotoConfig||null;
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  // Keep pristine built-in defaults for admin reset & diffing.
  const defaults={
    media:{...media},
    album:defaultPhotos.map(id=>({id,cat:defaultCat(id)})),
    houses:{},
    services:{}
  };
  for(const h of houses){
    h.photos.push(...extras[h.key]);
    defaults.houses[h.key]={photos:[...h.photos],interior:h.interior};
    h.amenities=[
      ['На кухне','Газовая плита, микроволновка, холодильник'+(h.key==='4'?'':' и электрочайник')+'.'],
      ['В доме','Душ, туалет, телевизор и музыкальный центр.'+(h.key==='4'?'':' Есть бильярд.')],
      ['Во дворе','Мангал и парковка.'+(h.key==='4'?' Рядом с домом есть летняя беседка.':h.key==='deer'?' Есть волейбольная площадка.':'')],
      ['Баня',h.key==='4'||h.key==='deer'?'Входит в стоимость проживания.':'Оплачивается отдельно — 4 000 ₽ за 3 часа.']
    ];
    h.customRate=Boolean(fields[h.key+'-rate']);
    h.rate=esc(fields[h.key+'-rate']||h.defaultRate);
    h.note=esc(fields[h.key+'-note']);
    if(fields[h.key+'-text']){
      h.story=fields[h.key+'-text'];
      h.detail=esc(h.story);
    }
  }
  for(const [key,item] of Object.entries(services)){
    if(item.photos)defaults.services[key]=[...item.photos];
    if(fields[key+'-description'])item.desc=esc(fields[key+'-description']);
    if(item.tel&&fields[key+'-phone'])item.tel=fields[key+'-phone'];
    if(fields[key+'-max']&&/^https:\/\/max\.ru\/[a-zA-Z0-9._/-]+$/.test(fields[key+'-max']))item.max=fields[key+'-max'];
  }
  const photos=[...defaultPhotos];
  const albumCats={};
  for(const id of defaultPhotos)albumCats[id]=defaultCat(id);
  // Apply live admin photo overrides if configured on the PHP backend.
  if(photoCfg){
    if(photoCfg.captions){
      for(const [id,cap] of Object.entries(photoCfg.captions)){
        if(typeof cap==='string'&&cap.trim())media[id]=cap.trim();
      }
    }
    if(photoCfg.houses){
      for(const h of houses){
        const ov=photoCfg.houses[h.key];
        if(ov&&Array.isArray(ov.photos)&&ov.photos.length){
          h.photos=ov.photos.filter(Boolean);
          if(ov.interior&&h.photos.includes(ov.interior))h.interior=ov.interior;
          else if(!h.photos.includes(h.interior))h.interior=h.photos[1]||h.photos[0];
        }
      }
    }
    if(Array.isArray(photoCfg.album)&&photoCfg.album.length){
      photos.length=0;
      for(const item of photoCfg.album){
        const id=typeof item==='string'?item:item?.id;
        if(!id)continue;
        photos.push(id);
        albumCats[id]=Number(item?.cat)||defaultCat(id);
      }
    }
    if(photoCfg.services){
      for(const [key,list] of Object.entries(photoCfg.services)){
        if(services[key]&&Array.isArray(list)&&list.length)services[key].photos=list.filter(Boolean);
      }
    }
  }
  const asset=(id,thumb=false)=>{
    if(thumb&&window.resortThumbs?.[id])return window.resortThumbs[id];
    if(window.resortMedia?.[id])return window.resortMedia[id];
    if(thumb&&hasBuiltInThumb.has(id))return 'assets/'+id+'-sm.webp';
    return 'assets/'+id+'.webp';
  };
  const address=fields.address||'Республика Татарстан, Высокогорский район, трасса М‑7';
  const hiddenList=Array.isArray(window.resortHiddenHouses)?window.resortHiddenHouses:[];
  const hiddenSet=new Set(hiddenList);
  const allHouses=[...houses];
  const visibleHouses=allHouses.filter(h=>!hiddenSet.has(h.key));
  window.resortCatalog={media,photos,albumCats,services,houses:visibleHouses.length?visibleHouses:allHouses,allHouses,hiddenHouses:hiddenList,esc,address,priceNote,asset,defaults,
    primary:['houses','hall','museum'],
    guide:['park','sport','pool','farm']
  };
})();
