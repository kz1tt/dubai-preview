(() => {
  'use strict';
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
  window.resortCatalog={media,photos,services,houses,
    primary:['houses','hall','museum'],
    guide:['park','sport','pool','farm']
  };
})();
