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
    fourShower:'Душевая в доме № 4',fourBed:'Спальня в доме № 4',fourTable:'Столовая в доме № 4',fourKitchen:'Кухня в доме № 4',
    ninePool:'Бильярд в доме № 9',nineFire:'Мангальная зона у дома № 9',huntingTable:'Столовая в Охотничьем доме',
    huntingPool:'Бильярд в Охотничьем доме',huntingBed:'Спальня в Охотничьем доме'
  });
  Object.assign(media,{
    tea:'Чай у камина',twoNight:'Вечер у дома № 2',threeRoom:'Спальня в доме № 3',
    winterNine:'Дом № 9 среди берёз',fire:'Камин в доме № 9',pine:'Новогодняя ёлка',
    twoFrost:'Дом № 2 после снегопада',fourDining:'Зал на 20 гостей в доме № 4',
    snowfall:'Снегопад в ельнике',nineKitchen:'Кухня в доме № 9',winterCabin:'Дом № 4 зимой',
    logs:'Огонь в камине',twoSun:'Зимнее утро у дома № 2',nineHearth:'Кухня с камином в доме № 9',
    huntingWinter:'Охотничий дом зимой',fourSeats:'За общим столом в доме № 4',
    threeGame:'Русский бильярд в доме № 3',threeSnow:'Дорога к дому № 3',
    fourBlue:'Спальня в доме № 4',winterHuntingSide:'Охотничий дом со стороны двора'
  });
  const photos=['twoSun','tea','snowfall','fourDining','threeGame','pine','huntingWinter','threeRoom',
    'fire','hall','family','cars','winterCabin','dinner','winterNine','lake','bridge','huntingPool',
    'winterHouses','shore','gate','table','nineHearth','logs','twoNight'];
  // Public contact links from the resort website. Confirm routing with the operators before launch.
  const booking='+7 937 528-08-36', office='+7 960 048-54-66';
  const services={
    houses:{name:'Гостевые дома',tel:booking,desc:'Уточните свободные даты, время заезда и стоимость проживания.'},
    hall:{name:'Банкетный зал',tel:booking,photos:['hall'],desc:'Свадьба, юбилей или семейный ужин в зале с панорамными окнами. Меню и рассадку можно обсудить с администратором.'},
    museum:{name:'Автомузей',tel:office,photos:['family','cars'],desc:'В коллекции собраны советские и американские ретроавтомобили. Для детей есть гоночный симулятор. Время экскурсии уточните у администратора комплекса.'},
    pool:{name:'Открытый бассейн',tel:'+7 960 067-66-76',desc:'Бассейн работает летом. По этому номеру можно узнать дату открытия, часы работы и стоимость входа.'},
    sport:{name:'Спорткомплекс',tel:'+7 996 909-77-70',messenger:true,photos:['tennis'],desc:'Напишите администратору, чтобы забронировать корт или узнать расписание крытого бассейна и тренажёрного зала.'},
    farm:{name:'Ферма гномов',tel:'+7 927 048-25-25',desc:'Планируете поездку с детьми? На ферме подскажут часы работы и условия посещения.'},
    park:{name:'Парк Чингисхан',photos:['bridge','lake'],desc:'Пройдите по освещённым дорожкам к подвесным мостам и спуститесь к роднику. У озера можно остановиться на отдых. В парке есть детская площадка.'}
  };
  // Primary and extra beds are separate. Dining seats don't count towards sleeping capacity.
  const houses=[
    {key:'2', beds:4, extra:2, photos:['twoSun','table'], feature:'Бильярд и стол на 8 человек',
      interior:'table', story:'За столом хватит места для восьмерых. После ужина можно сыграть в бильярд, а на ночь остаться вшестером.',
      detail:'В доме две спальни с двуспальными кроватями и гостиная с русским бильярдом. За столом на кухне поместятся восемь человек.'},
    {key:'3', beds:4, extra:2, photos:['three','green'], feature:'Бильярд и стол на 10 человек',
      interior:'green', story:'В гостиной играют в русский бильярд, а на кухне за одним столом поместятся десять человек.',
      detail:'Две спальни с двуспальными кроватями и гостиная с русским бильярдом. Для малыша можно попросить детскую кроватку.'},
    {key:'4', beds:12, extra:2, photos:['winterCabin','fourDining'], feature:'Баня входит в стоимость',
      interior:'fourBed', story:'Здесь могут переночевать до 14 гостей. Во дворе есть беседка, а баня уже входит в стоимость.',
      detail:'В зале за столом поместятся 20 человек. Для ночёвки есть шесть спален на двух этажах, в каждой свой душ и туалет. Баня входит в стоимость.'},
    {key:'9', beds:6, extra:2, photos:['winterNine','kitchen'], feature:'Камин и русский бильярд',
      interior:'kitchen', story:'После прогулки среди берёз можно заварить чай у камина или сыграть в русский бильярд. В доме две спальни.',
      detail:'На кухне можно посидеть у камина, в гостиной сыграть в русский бильярд. В каждой из двух спален есть свой душ и туалет.'},
    {key:'deer', beds:6, extra:6, photos:['huntingWinter'], feature:'Баня и стол на 15 человек',
      interior:'huntingPool', story:'Два этажа, бильярдная и стол на 15 человек. Спальных мест 12. Баня входит в стоимость проживания.',
      detail:'Два этажа, три двуспальные кровати и стол на пятнадцать человек. Баня входит в стоимость.'}
  ].map(h=>({...h,capacity:h.beds+h.extra,name:h.key==='deer'?'Охотничий дом':'Дом № '+h.key}));
  const extras={
    '2':['twoDining','twoPool','twoLiving','twoWash','twoBath','two','twoFrost','twoNight'],
    '3':['threeKitchen','threeSofa','threeDining','threeBed','winterThreeYard','threeRoom','threeGame','threeSnow'],
    '4':['fourTable','fourKitchen','fourBed','fourShower','fourBlue','fourSeats','four'],
    '9':['ninePool','nineFire','tea','nineKitchen','fire','nineHearth'],
    deer:['huntingPool','huntingBed','huntingTable','winterHuntingSide','hunting']
  };
  const fields=window.resortSettings||{};
  const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  for(const h of houses){
    h.photos.push(...extras[h.key]);
    h.amenities=[
      ['На кухне','Газовая плита, микроволновка, холодильник'+(h.key==='4'?'':' и электрочайник')+'.'],
      ['В доме','Душ, туалет, телевизор и музыкальный центр.'+(h.key==='4'?'':' Есть бильярд.')],
      ['Во дворе','Мангал и парковка.'+(h.key==='4'?' Рядом с домом есть летняя беседка.':h.key==='deer'?' Есть волейбольная площадка.':'')],
      ['Баня',h.key==='4'||h.key==='deer'?'Входит в стоимость проживания.':'Оплачивается отдельно.']
    ];
    h.rate=esc(fields[h.key+'-rate']);
    h.note=esc(fields[h.key+'-note']);
    if(fields[h.key+'-text']){
      h.story=fields[h.key+'-text'];
      h.detail=esc(h.story);
    }
  }
  for(const [key,item] of Object.entries(services)){
    if(fields[key+'-description'])item.desc=esc(fields[key+'-description']);
    if(item.tel&&fields[key+'-phone'])item.tel=fields[key+'-phone'];
  }
  const address=fields.address||'Республика Татарстан, Высокогорский район, трасса М‑7';
  window.resortCatalog={media,photos,services,houses,esc,address,
    primary:['houses','hall','museum'],
    guide:['park','sport','pool','farm']
  };
})();
