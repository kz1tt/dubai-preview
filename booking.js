(() => {
  'use strict';
  const {services}=window.resortCatalog;
  const preview=window.resortStatic===true;
  const guestCount=n=>n===1?'1 гость':n<=4?n+' гостя':n+' гостей';
  const CONTACT_METHODS=[
    ['whatsapp','WhatsApp',''],
    ['telegram','Telegram','@username или ссылка (необязательно)'],
    ['max','MAX','Ссылка https://max.ru/u/... (необязательно)'],
    ['instagram','Instagram','@ник или ссылка на профиль'],
    ['vk','ВКонтакте','vk.com/... или id (необязательно)'],
    ['phone','Звонок','']
  ];
  const bookedSetFor=key=>new Set(Array.isArray(window.resortBooked?.[key])?window.resortBooked[key]:[]);
  const expandNights=(a,b)=>{
    if(!a||!b||b<=a)return [];
    const out=[];let cur=new Date(a+'T00:00:00Z'),stop=new Date(b+'T00:00:00Z');
    for(let i=0;i<366&&cur<stop;i++){out.push(cur.toISOString().slice(0,10));cur=new Date(cur.getTime()+86400000)}
    return out;
  };
  const rangeHasBooked=(set,a,b)=>expandNights(a,b).some(d=>set.has(d));
  const calendarRefreshers=new Map();
  const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const digitsOf=tel=>{const d=String(tel||'').replace(/\D/g,'');return d.length===11&&d[0]==='8'?'7'+d.slice(1):d};
  const linkTo=s=>'tel:+'+digitsOf(s.tel);
  const waUrl=(tel,text='')=>'https://wa.me/'+digitsOf(tel)+(text?'?text='+encodeURIComponent(text):'');
  const title=text=>'<h2 id="panel-title" class="display" tabindex="-1">'+text+'</h2>';
  const para=text=>'<p class="desc">'+text+'</p>';
  const dayInKazan=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(Date.now());
  function inquiry(h,partySize,inline=false){
    const min=dayInKazan(),tel=services.houses;
    const priceBlock=h.customRate
      ?'<div class="rate-card request-rate"><div class="rate-row rate-custom"><strong>'+h.rate+'</strong></div><p class="rate-note">'+window.resortCatalog.priceNote+'</p></div>'
      :'<div class="rate-card request-rate"><div class="rate-row"><span>Вс – Чт</span><strong>'+h.weekdayPrice+'</strong></div><div class="rate-row"><span>Пт – Сб</span><strong>'+h.weekendPrice+'</strong></div><p class="rate-note">'+window.resortCatalog.priceNote+'</p></div>';
    return (inline?'':title(h.name))+priceBlock+
      para(preview?'Выберите даты и число гостей. Скопируйте запрос для сообщения или позвоните администратору.':'Администратор уточнит по телефону, свободен ли дом в эти даты и сколько стоит проживание.')+
      '<form class="inquiry" data-key="'+h.key+'">'+
      '<label>Заезд<input name="start" type="date" min="'+min+'" required></label>'+
      '<label>Выезд<input name="end" type="date" min="'+min+'" required></label>'+
      '<label class="wide">Сколько гостей<select name="guests">'+
      Array.from({length:h.capacity},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===Math.min(h.capacity,partySize||2)?'selected':'')+'>'+guestCount(i+1)+'</option>').join('')+
      '</select></label>'+(preview?
      '<div class="wide"><p class="request-text"></p><button class="pill filled" type="submit">Скопировать запрос '+icon('arrow')+'</button>':
      '<label class="wide">Ваше имя<input name="name" autocomplete="given-name" maxlength="60" required></label>'+
      '<label class="wide">Телефон<input type="tel" inputmode="tel" name="phone" autocomplete="tel" placeholder="+7" maxlength="32" required></label>'+
      '<label class="wide">Удобный способ связи<select name="contactMethod">'+
      CONTACT_METHODS.map(([v,lbl])=>'<option value="'+v+'">'+lbl+'</option>').join('')+
      '</select></label>'+
      '<label class="wide contact-handle-wrap" hidden><span class="contact-handle-label">Ник или ссылка</span><input type="text" name="contactHandle" maxlength="160" autocomplete="off" placeholder=""></label>'+
      '<input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">'+
      '<div class="wide"><label class="consent-check"><input type="checkbox" name="consent" value="1" required><span>Я согласен(на) с условиями <a href="documents.html#offer" target="_blank" rel="noopener">договора-оферты</a>, <a href="documents.html#pravila" target="_blank" rel="noopener">правилами пребывания</a> и даю согласие на обработку персональных данных согласно <a href="documents.html#privacy" target="_blank" rel="noopener">политике конфиденциальности</a>.</span></label>'+
      '<p class="fineprint">Заявка поступит администратору. Бронирование подтверждается после согласования.</p>'+
      '<button class="pill filled" type="submit">Оставить заявку '+icon('arrow')+'</button>'+
      '<a class="way-chip way-wa booking-wa" data-booking-wa="'+h.key+'" href="'+waUrl(tel.tel)+'" target="_blank" rel="noopener">Написать в WhatsApp '+icon('diagonal')+'</a>')+'<p class="result" role="status"></p></div></form>'+
      '<a class="find direct" href="'+linkTo(tel)+'">'+icon('phone')+tel.tel+'</a>';
  }

  function updateBookingWa(form){
    if(!form)return;
    const link=form.querySelector('[data-booking-wa]');
    if(!link)return;
    const house=window.resortCatalog.houses.find(item=>item.key===form.dataset.key);
    if(!house)return;
    const fmt=s=>s?s.split('-').reverse().join('.'):'';
    const a=form.elements.start?.value||'',b=form.elements.end?.value||'',g=form.elements.guests?.value||'2';
    const text='Здравствуйте! Подскажите, пожалуйста, свободен ли '+house.name.toLowerCase()+
      (a&&b?' с '+fmt(a)+' по '+fmt(b):'')+'? Нас будет '+g+'. Сколько стоит проживание?';
    link.href=waUrl(services.houses.tel,text);
  }
  function syncContactHandle(form){
    if(!form)return;
    const sel=form.elements.contactMethod,wrap=form.querySelector('.contact-handle-wrap');
    if(!sel||!wrap)return;
    const meta=CONTACT_METHODS.find(([v])=>v===sel.value);
    const placeholder=meta?meta[2]:'';
    const inp=form.elements.contactHandle;
    wrap.hidden=!placeholder;
    if(placeholder&&inp){
      inp.placeholder=placeholder;
      const lbl=wrap.querySelector('.contact-handle-label');
      if(lbl)lbl.textContent=(sel.value==='instagram'||sel.value==='vk')?'Ссылка или ник в '+meta[1]:'Ник / ссылка в '+meta[1];
    }
  }
  document.addEventListener('change',e=>{
    const f=e.target.closest?.('.inquiry');
    if(f){
      if(e.target.name==='contactMethod')syncContactHandle(f);
      updateBookingWa(f);
    }
  });
  document.addEventListener('change',e=>{
    if(!e.target.matches('.inquiry [name=start]')||!e.target.valueAsDate)return;
    const end=e.target.form.elements.end;
    end.min=new Date(e.target.valueAsNumber+86400000).toISOString().slice(0,10);
    if(!end.value||end.value<end.min)end.value=end.min;
    updateBookingWa(e.target.form);
  });
  if(preview)document.addEventListener('input',e=>{
    const form=e.target.closest('.inquiry');
    if(form)form.querySelectorAll('.request-text,.result').forEach(el=>el.textContent='');
  });
  document.addEventListener('submit',async e=>{
    const form=e.target;
    if(!form.matches('.inquiry'))return;
    e.preventDefault();
    const status=form.querySelector('.result'),button=form.querySelector('[type=submit]');
    if(button.disabled)return;
    const data=Object.fromEntries(new FormData(form));
    data.guests=Number(data.guests);data.house=form.dataset.key;
    if(preview){
      const house=window.resortCatalog.houses.find(item=>item.key===data.house);
      const fmt=s=>s.split('-').reverse().join('.');
      const msg=form.querySelector('.request-text');
      msg.textContent='Здравствуйте! Подскажите, пожалуйста, свободен ли '+house.name.toLowerCase()+' с '+fmt(data.start)+' по '+fmt(data.end)+'? Нас будет '+data.guests+'. Сколько стоит проживание?';
      try{
        await navigator.clipboard.writeText(msg.textContent);
        status.textContent='Запрос скопирован. Вставьте его в сообщение администратору.';
      }catch{
        getSelection().selectAllChildren(msg);
        status.textContent='Скопируйте выделенный текст и отправьте администратору.';
      }
      return;
    }
    if(!form.elements.consent?.checked){
      status.textContent='Поставьте галочку согласия с условиями оферты и политикой конфиденциальности.';
      return;
    }
    data.consent=true;
    if(rangeHasBooked(bookedSetFor(data.house),data.start,data.end)){
      status.textContent='Часть выбранных дат уже занята. Выберите свободный период в календаре.';
      return;
    }
    button.disabled=true;status.textContent='Отправляем…';
    try{
      const response=await fetch('api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const reply=await response.json();
      if(!response.ok){
        if(reply.booked&&typeof reply.booked==='object'){
          window.resortBooked=reply.booked;
          calendarRefreshers.get(data.house)?.();
        }
        status.textContent=reply.error||'Проверьте данные.';return;
      }
      if(reply.booked&&typeof reply.booked==='object'){
        window.resortBooked=reply.booked;
        calendarRefreshers.get(data.house)?.();
      }
      const prefMeta=CONTACT_METHODS.find(([v])=>v===data.contactMethod);
      form.innerHTML='<div class="wide receipt" role="status"><h3>Заявка отправлена</h3>'+
        '<p>'+data.start.split('-').reverse().join('.')+' — '+data.end.split('-').reverse().join('.')+' · '+guestCount(data.guests)+'</p>'+
        (prefMeta?'<p>Предпочтительный способ связи: '+prefMeta[1]+(data.contactHandle?' ('+String(data.contactHandle).replace(/[<>]/g,'')+')':'')+'.</p>':'')+
        '<p>Выбранные даты предварительно закрыты. Администратор свяжется с вами для подтверждения брони и стоимости.</p></div>';
      const container=form.closest('#contents');
      if(container)container.scrollTop=0;
      else form.scrollIntoView({block:'center'});
    }catch{status.textContent='Не удалось отправить заявку. Повторите попытку или позвоните нам.'}
    finally{button.disabled=false}
  });

  // Calendar days use UTC arithmetic. The first selectable date is today in Kazan.
  const iso=day=>day.toISOString().slice(0,10);
  const firstDay=day=>new Date(Date.UTC(day.getUTCFullYear(),day.getUTCMonth(),1));
  const byMonth=(day,step)=>new Date(Date.UTC(day.getUTCFullYear(),day.getUTCMonth()+step,1));
  const asDate=(date,opts)=>new Intl.DateTimeFormat('ru-RU',{...opts,timeZone:'UTC'}).format(date);
  function stayCalendar(){
    const form=document.querySelector('#request form');
    const calendar=document.querySelector('#calendar');
    if(!calendar||!form)return;
    const {start,end}=form.elements,today=dayInKazan(),houseKey=form.dataset.key;
    const summary=document.querySelector('.duration'),morning=new Date(today);
    let month=firstDay(morning),departure=false;
    const names=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
    const week=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
    calendar.innerHTML='<div class="bindings" aria-hidden="true"></div>'+
      '<div class="calendar-head"><button aria-label="Предыдущий месяц" data-month="-1">'+icon('arrow')+'</button>'+
      '<strong aria-live="polite"></strong><button aria-label="Следующий месяц" data-month="1">'+icon('arrow')+'</button></div>'+
      '<div class="days-of-week" aria-hidden="true">'+week.map(d=>'<span>'+d+'</span>').join('')+'</div>'+
      '<div class="month-days" role="group" aria-label="Выберите заезд и выезд"></div>'+
      '<div class="calendar-legend" aria-hidden="true"><span><i class="lg-free"></i>Свободно</span><span><i class="lg-booked"></i>Занято</span><span><i class="lg-pick"></i>Ваш выбор</span></div>';
    const grid=calendar.querySelector('.month-days');
    const previous=calendar.querySelector('[data-month="-1"]');
    function firstBookedAfter(dayStr,booked){
      for(const d of [...booked].sort()){if(d>dayStr)return d}
      return null;
    }
    function show(){
      const booked=bookedSetFor(houseKey);
      const choosingEnd=departure&&!!start.value;
      const limitEnd=choosingEnd?firstBookedAfter(start.value,booked):null;
      previous.disabled=month<=firstDay(morning);
      calendar.querySelector('strong').textContent=names[month.getUTCMonth()]+' '+month.getUTCFullYear();
      const skip=(month.getUTCDay()+6)%7,total=byMonth(month,1).getTime()-month.getTime();
      let html='';
      for(let d=0;d<total/86400000;d++){
        const val=new Date(month.getTime()+d*86400000),str=iso(val);
        const isBooked=booked.has(str);
        const past=str<today;
        const canCheckout=choosingEnd&&limitEnd===str;
        const blocked=past||(choosingEnd?(limitEnd&&str>limitEnd)||(isBooked&&!canCheckout):isBooked);
        const label=asDate(val,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(isBooked?(canCheckout?' — выезд до 12:00 возможен':' — занято'):'');
        const position=!d?' style="grid-column:'+(skip+1)+'"':'';
        const cls=(isBooked?' is-booked':'')+(canCheckout?' can-checkout':'');
        const titleAttr=isBooked?(canCheckout?' title="Можно выехать до 12:00"':' title="Занято"'):'';
        html+='<button'+position+(cls?' class="'+cls.trim()+'"':'')+' data-day="'+str+'" aria-label="'+label+'"'+titleAttr+' '+(str===today?'aria-current="date"':'')+(blocked?' disabled':'')+'><span>'+(d+1)+'</span></button>';
      }
      grid.innerHTML=html;
      paint();
    }
    function paint(){
      const a=start.value,b=end.value;
      let note='Выберите день заезда';
      if(a&&(!b||a>=b))note='Заезд '+asDate(start.valueAsDate,{day:'numeric',month:'long'})+'. Выберите день выезда';
      if(a&&b&&b>a){
        const n=(end.valueAsNumber-start.valueAsNumber)/86400000;
        const suffix=n%100>=11&&n%100<=14?'ночей':n%10===1?'ночь':n%10>=2&&n%10<=4?'ночи':'ночей';
        note=asDate(start.valueAsDate,{day:'numeric',month:'short'})+' — '+asDate(end.valueAsDate,{day:'numeric',month:'short'})+' · '+n+' '+suffix;
      }
      summary.textContent=note;
      grid.querySelectorAll('button').forEach(button=>{
        const key=button.dataset.day;
        button.classList.toggle('arrival-day',a===key);
        button.classList.toggle('leave-day',b===key);
        button.classList.toggle('between',!!a&&a<key&&key<b);
        button.setAttribute('aria-pressed',String(a===key||b===key));
      });
    }
    calendar.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn||btn.disabled||form.querySelector('.receipt'))return;
      if(btn.dataset.month){
        month=byMonth(month,Number(btn.dataset.month));show();
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          grid.animate([{opacity:.25,transform:'translateX('+Number(btn.dataset.month)*14+'px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
        }
        return;
      }
      const key=btn.dataset.day,booked=bookedSetFor(houseKey);
      if(preview)form.querySelectorAll('.request-text,.result').forEach(el=>el.textContent='');
      if(!departure||key<=start.value){
        if(booked.has(key))return;
        start.value=key;
        end.value='';
        end.min=iso(new Date(start.valueAsNumber+86400000));
        departure=true;
      }else{
        if(rangeHasBooked(booked,start.value,key))return;
        end.value=key;
        departure=false;
      }
      show();
      updateBookingWa(form);
    });
    document.addEventListener('change',e=>{
      if(e.target!==start&&e.target!==end)return;
      if(e.target===start&&!start.value){end.min=today;end.value=''}
      departure=!!start.value&&!end.value;
      if(e.target.valueAsDate&&e.target.value>=today)month=firstDay(e.target.valueAsDate);
      show();
    });
    calendarRefreshers.set(houseKey,show);
    syncContactHandle(form);
    show();
    updateBookingWa(form);
  }
  window.stayCalendar=stayCalendar;
  window.resortInquiry=inquiry;
})();
