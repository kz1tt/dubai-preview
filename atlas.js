(() => {
  'use strict';
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const {houses,services,media,address,photos,albumCats,asset,esc}=window.resortCatalog;
  const page=document.body.dataset.page;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  for(const button of all('.watch-tour')){
    const tour=document.getElementById(button.getAttribute('aria-controls'));
    const film=tour.querySelector('video');
    button.onclick=()=>{
      tour.showModal();
      film.play().catch(()=>{}); // Native controls stay available if playback is blocked.
    };
    tour.querySelector('button').onclick=()=>tour.close();
    tour.onclick=e=>{if(e.target===tour)tour.close()};
    tour.onclose=()=>film.pause();
    window.addEventListener('pagehide',()=>film.pause());
  }
  const icon=id=>`<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const digitsOf=tel=>{const d=String(tel||'').replace(/\D/g,'');return d.length===11&&d[0]==='8'?'7'+d.slice(1):d};
  const phone=s=>'tel:+'+digitsOf(s.tel);
  const waUrl=(tel,text='')=>'https://wa.me/'+digitsOf(tel)+(text?'?text='+encodeURIComponent(text):'');
  const pages=[
    ['houses','Гостевые дома','two'],['hall','Банкетный зал','hall'],['museum','Автомузей','cars'],
    ['guide','Гид по комплексу','bridge'],['gallery','Фотоальбом','tea'],['contacts','Контакты','gate']
  ];
  const links=pages.map(([slug,name,photo])=>`<a href="${slug}.html" data-preview="${photo}" ${page===slug?'aria-current="page"':''}>${name}</a>`);
  const menu=document.createElement('dialog');
  menu.className='navigator';
  menu.setAttribute('aria-label','Разделы сайта');
  menu.innerHTML=`<div class="nav-land"><img src="assets/winter.webp" alt=""></div>
  <div class="nav-inner"><div class="nav-top"><a href="./" aria-label="На главную"><img class="brand" src="assets/dubai.svg" alt="Дубай"></a><button aria-label="Закрыть меню" class="circle" autofocus>${icon('close')}</button></div>
  <nav>${links.slice(0,3).join('')}</nav><div>${links.slice(3).join('')}<a href="contacts.html#route">Как добраться</a></div>
  <a class="call-direct" data-contact="houses"></a></div>`;
  document.body.append(menu);
  function closeMenu(){menu.close()}
  menu.querySelector('button').onclick=closeMenu;
  menu.addEventListener('click',e=>{if(e.target===menu||e.target.closest('a'))closeMenu()});
  all('[data-nav]').forEach(btn=>btn.onclick=()=>{
    menu.showModal();
    if(!reduce.matches)all('.nav-inner nav a,.nav-inner div:nth-of-type(2) a').forEach((a,i)=>{
      a.animate([{opacity:0,transform:'translateY(60%)'},{opacity:1,transform:'none'}],{duration:480,delay:i*40,fill:'backwards',easing:'cubic-bezier(.15,.83,.3,1)'});
    });
  });
  const scene=$('.nav-land img');
  let chosen=0;
  async function preview(e){
    if(innerWidth<840)return;
    const token=++chosen, img=new Image();
    img.src=asset(e.currentTarget.dataset.preview,false);
    try{await img.decode()}catch{return}
    if(chosen!==token)return;
    scene.src=img.src;
    if(!reduce.matches)scene.animate([{opacity:.55,transform:'scale(1.05)'},{opacity:1,transform:'none'}],{duration:600});
  }
  for(const a of all('.navigator a[data-preview]')){
    a.addEventListener('pointerenter',preview);
    a.addEventListener('focus',preview);
  }
  const waFooter=waUrl(services.houses.tel);
  $('.valley').innerHTML=`
    <div class="pines"><canvas aria-hidden="true"></canvas></div>
    <div class="valley-body">
    <div class="farewell">
      <a href="houses.html">Гостевые дома ${icon('diagonal')}</a>
      <a href="guide.html">Гид по комплексу ${icon('diagonal')}</a>
      <a href="gallery.html">Фотоальбом ${icon('diagonal')}</a>
      <a href="contacts.html#route">Как добраться ${icon('diagonal')}</a>
    </div>
    <div class="footer-col">
      <h3>На территории</h3>
      <a href="hall.html">Банкетный зал</a>
      <a href="museum.html">Автомузей</a>
      <a href="guide.html#park">Парк Чингисхан</a>
      <a href="guide.html#sport">Спорткомплекс</a>
      <a href="guide.html#pool">Открытый бассейн</a>
      <a href="guide.html#farm">Ферма гномов</a>
    </div>
    <div class="reach-us">
      <p>Бронирование домов и зала</p>
      <a data-contact="houses"></a>
      <div class="footer-meta">
        <a class="way-chip way-wa" href="${waFooter}" target="_blank" rel="noopener">Написать в WhatsApp ${icon('diagonal')}</a>
        ${services.houses.max?`<a class="way-chip way-max" href="${esc(services.houses.max)}" target="_blank" rel="noopener">MAX ${icon('diagonal')}</a>`:''}
      </div>
      <span class="footer-hours">Заезд после 14:00 · выезд до 12:00<br>Праздничные тарифы уточняйте у администратора</span>
      <a class="under" href="contacts.html">Все контакты и номера служб ${icon('diagonal')}</a>
    </div>
    <div class="endmark">
      <a href="./"><img class="brand" src="assets/dubai.svg" alt="Дубай"></a>
      <div class="endmark-info">
        <strong>Загородный комплекс «Дубай» под Казанью</strong>
        <span data-location></span>
      </div>
      <button>Наверх ${icon('arrow')}</button>
    </div>
    <div class="valley-legal">
      <span>© ${new Date().getFullYear()} Комплекс «Дубай»</span>
      <a href="documents.html">Документы</a>
      <a href="documents.html#offer">Договор-оферта</a>
      <a href="documents.html#privacy">Политика конфиденциальности</a>
      <a href="documents.html#pravila">Правила пребывания</a>
    </div></div>`;
  $('.endmark button').onclick=()=>scrollTo({top:0,behavior:reduce.matches?'auto':'smooth'});
  // Layered green spruce forest with crisp frost/snow rim on needles (set winterSeason=false in summer).
  function forest(){
    const canvas=$('.pines canvas');
    if(!canvas)return;
    const ctx=canvas.getContext('2d');
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio,2);
    if(!w||!h||canvas.width===Math.round(w*ratio)&&canvas.height===Math.round(h*ratio))return;
    canvas.width=w*ratio;canvas.height=h*ratio;
    ctx.scale(ratio,ratio);
    const winterSeason=true;
    let seed=2133;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    function sprucePoints(cx,baseY,size,sVal){
      let s=sVal;
      const rr=()=>((s=s*16807%2147483647)/2147483647);
      const pts=[[cx,baseY-size]],right=[],steps=22;
      for(let j=1;j<=steps;j++){
        const d=j/(steps+1),br=(0.14+rr()*0.065)*size*Math.pow(d,0.78),yy=baseY-size+size*d;
        pts.push([cx-br*0.36,yy-size*0.055]);
        for(let l=0;l<6;l++)pts.push([cx-br*(0.45+l*0.10),yy+br*(0.085*l+rr()*0.15)]);
        right.push([br*(0.76+rr()*0.38),yy]);
      }
      for(const [br,yy] of right.reverse()){
        for(let l=5;l>=0;l--)pts.push([cx+br*(0.45+l*0.10),yy+br*(0.085*l+rr()*0.15)]);
        pts.push([cx+br*0.36,yy-size*0.055]);
      }
      return pts;
    }
    function trace(pts,dx=0,dy=0){
      ctx.beginPath();
      ctx.moveTo(pts[0][0]+dx,pts[0][1]+dy);
      for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]+dx,pts[i][1]+dy);
      ctx.closePath();
    }
    function drawLayer(color,baseK,sizeK,stepK,snowAlpha){
      const base=h*baseK;
      ctx.fillStyle=color;
      ctx.fillRect(0,base,w,h);
      for(let x=-10;x<w+18;){
        const scale=0.62+0.32*Math.cos(2*Math.PI*x/w)+0.12*Math.sin(10*Math.PI*x/w+baseK*10);
        const size=h*sizeK*(0.48+rand()*0.68)*scale+10;
        const pts=sprucePoints(x,base+3,size,Math.floor(rand()*999999)+1);
        if(winterSeason&&snowAlpha>0){
          ctx.fillStyle='rgba(250,252,252,'+snowAlpha+')';
          trace(pts,0.6,-2.2);ctx.fill();
          ctx.fillStyle='rgba(246,250,250,'+(snowAlpha*0.65).toFixed(2)+')';
          trace(pts,-0.8,-1.4);ctx.fill();
        }
        ctx.fillStyle=color;
        trace(pts);ctx.fill();
        x+=Math.max(6,size*(stepK+rand()*0.10));
      }
    }
    drawLayer('#92aea8',0.70,0.36,0.085,0.60);
    drawLayer('#527e70',0.79,0.44,0.095,0.78);
    drawLayer('#265244',0.88,0.48,0.105,0.92);
    // Soft snowdrift ribbon blending seamlessly into footer #e8e4da
    ctx.fillStyle='#e8e4da';
    ctx.beginPath();ctx.moveTo(0,h);
    for(let x=0;x<=w+25;x+=25){
      ctx.lineTo(x,h*0.915+Math.sin(x/145)*4+Math.cos(x/72)*1.5);
    }
    ctx.lineTo(w,h);ctx.closePath();ctx.fill();
    if(winterSeason){
      const count=Math.min(80,Math.round(w/18));
      for(let i=0;i<count;i++){
        const sx=rand()*w,sy=rand()*h*0.86,sr=0.7+rand()*1.3;
        ctx.fillStyle='rgba(255,255,255,'+(0.45+rand()*0.4).toFixed(2)+')';
        ctx.beginPath();ctx.arc(sx,sy,sr,0,Math.PI*2);ctx.fill();
      }
    }
  }
  const watch=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    watch.disconnect();forest();new ResizeObserver(forest).observe($('.pines'));
  },{rootMargin:'350px'});
  watch.observe($('.pines'));
  for(const a of all('[data-contact]')){
    const key=a.dataset.contact,item=services[key];
    if(!item||!item.tel)continue;
    a.href=phone(item);
    a.removeAttribute('target');a.removeAttribute('rel');
    a.replaceChildren(document.createTextNode(item.tel));
    a.insertAdjacentHTML('beforeend',icon('phone'));
    // Add compact WhatsApp + MAX chooser next to each phone number (skip footer/menu giant links & hall draft handled separately)
    if(!a.closest('.reach-us,.navigator,.draft')){
      let ways=a.nextElementSibling;
      if(!ways||!ways.classList.contains('contact-ways')){
        ways=document.createElement('span');
        ways.className='contact-ways';
        a.after(ways);
      }
      const wa=waUrl(item.tel);
      const maxLink=item.max?`<a class="way-chip way-max" href="${esc(item.max)}" target="_blank" rel="noopener">MAX ${icon('diagonal')}</a>`:'';
      ways.innerHTML=`<a class="way-chip way-wa" data-wa="${esc(key)}" href="${wa}" target="_blank" rel="noopener">WhatsApp ${icon('diagonal')}</a>${maxLink}`;
    }
  }
  if(services.houses.tel!==services.hall.tel)$('.reach-us p').textContent='Гостевые дома';
  for(const a of all('[data-location]'))a.textContent=address;
  if(/^https?:$/.test(location.protocol)&&!/^(?:127\.0\.0\.1|localhost)$/.test(location.hostname)&&!location.hostname.endsWith('.github.io')){
    for(const el of all('[data-site-origin]'))el.textContent=location.origin+'/';
    for(const el of all('[data-site-doc]'))el.textContent=location.origin+'/documents.html#'+el.dataset.siteDoc;
  }
  for(const p of all('[data-service]'))p.innerHTML=services[p.dataset.service].desc;
  for(const p of all('[data-detail]'))p.innerHTML=houses.find(h=>h.key===p.dataset.detail).detail;
  for(const p of all('[data-rate]'))p.innerHTML=houses.find(h=>h.key===p.dataset.rate).rate;
  for(const el of all('[data-rate-tile]')){
    const h=houses.find(x=>x.key===el.dataset.rateTile);
    if(h&&h.customRate)el.innerHTML=h.rate;
  }
  for(const el of all('[data-rate-card]')){
    const h=houses.find(x=>x.key===el.dataset.rateCard);
    if(h&&h.customRate){
      el.innerHTML='<div class="rate-row rate-custom"><strong>'+h.rate+'</strong></div><p class="rate-note">'+esc(window.resortCatalog.priceNote)+'</p>';
    }
  }
  // Apply live admin photo overrides if present (no-op on static preview).
  if(window.resortPhotoConfig){
    const setBtn=(btn,id,thumb=false)=>{
      if(!btn||!id)return;
      const cap=media[id]||'';
      btn.dataset.image=id;
      btn.setAttribute('aria-label','Увеличить. '+cap);
      const img=btn.querySelector('img');
      if(img){
        img.src=asset(id,thumb);
        img.alt=cap;
        if(thumb)img.onerror=()=>{img.onerror=null;img.src=asset(id,false)};
      }
    };
    const makePhotoBtn=(id,group,thumb=true)=>{
      const cap=esc(media[id]||'');
      const src=esc(asset(id,thumb));
      const fb=thumb?' onerror="this.onerror=null;this.src=\''+esc(asset(id,false))+'\'"':'';
      return '<button class="photo" data-image="'+esc(id)+'" data-album-name="'+group+'" aria-label="Увеличить. '+cap+'"><img src="'+src+'"'+fb+' alt="'+cap+'" loading="lazy">'+icon('expand')+'</button>';
    };
    if(page==='home'){
      const first=houses[0];
      const door=$('#see-interior .door'), rv=$('#see-interior .room-view img'), pc=$('#print-caption');
      if(door&&first)door.src=asset(first.photos[0],false);
      if(rv&&first)rv.src=asset(first.interior,false);
      if(pc&&first)pc.textContent=media[first.interior]||'';
      const feast=$('.feast img'), exh=$('.exhibition img');
      if(feast&&services.hall.photos?.[0])feast.src=asset(services.hall.photos[0],false);
      if(exh&&services.museum.photos?.length)exh.src=asset(services.museum.photos[1]||services.museum.photos[0],false);
    }else if(page==='houses'){
      for(const el of all('.house-tile[data-cabin]')){
        const h=houses.find(x=>x.key===el.dataset.cabin);
        if(!h)continue;
        const imgs=el.querySelectorAll('.tile-image img');
        if(imgs[0]){imgs[0].src=asset(h.photos[0],false);imgs[0].alt=media[h.photos[0]]||h.name}
        if(imgs[1]){imgs[1].src=asset(h.interior,false);imgs[1].alt=media[h.interior]||h.name}
      }
    }else if(page.startsWith('house-')){
      const idx=houses.findIndex(x=>x.key===page.slice(6));
      if(idx>=0){
        const h=houses[idx], next=houses[(idx+1)%houses.length];
        const lead=$('.room-lead');
        if(lead)lead.classList.toggle('full-portrait',h.key==='2'&&h.photos[0]==='twoSun');
        setBtn($('.room-cover .photo'),h.photos[0],false);
        const strip=$('.room-photos');
        if(strip){
          const rest=[h.interior,...h.photos.filter((p,j)=>j>0&&p!==h.interior)];
          strip.innerHTML=rest.map(k=>makePhotoBtn(k,'room',true)).join('');
        }
        const nextImg=$('.next-house > img');
        if(nextImg){
          const nid=next.key==='2'&&next.photos[0]==='twoSun'?'two':next.photos[0];
          nextImg.src=asset(nid,false);nextImg.alt=media[nid]||next.name;
        }
      }
    }else if(page==='gallery'){
      const grid=$('.album-grid');
      if(grid){
        grid.innerHTML=photos.map(id=>'<figure data-category="'+(albumCats[id]||1)+'">'+makePhotoBtn(id,'album',true)+'<figcaption>'+esc(media[id]||'')+'</figcaption></figure>').join('');
      }
    }else if(page==='hall'){
      if(services.hall.photos?.[0])setBtn($('.ceremony .photo'),services.hall.photos[0],false);
    }else if(page==='museum'){
      if(services.museum.photos?.length){
        setBtn($('.museum-photo .photo'),services.museum.photos[1]||services.museum.photos[0],false);
        setBtn($('.reel .photo'),services.museum.photos[0],false);
      }
      const nextImg=$('.next-house > img');
      if(nextImg&&services.park.photos?.[0])nextImg.src=asset(services.park.photos[0],false);
    }else if(page==='guide'){
      if(services.park.photos?.[0])setBtn($('#park .photo'),services.park.photos[0],false);
      const lakeBtn=$('#park button[data-image]');
      if(lakeBtn&&services.park.photos?.[1])lakeBtn.dataset.image=services.park.photos[1];
      if(services.sport.photos?.[0])setBtn($('#sport .photo'),services.sport.photos[0],false);
    }else if(page==='contacts'){
      const gateId=window.resortPhotoConfig.singles?.gate;
      if(gateId)setBtn($('#route .photo'),gateId,false);
    }
  }
  const params=new URLSearchParams(location.search);
  const guests=Math.min(14,Math.max(1,parseInt(params.get('guests'),10)||2));
  if($('#request')){
    const request=$('#request'),h=houses.find(h=>h.key===request.dataset.h);
    request.innerHTML=window.resortInquiry(h,guests,true);
    window.stayCalendar();
  }
  if(page==='houses'){
    let n=guests;
    const size=$('#group-size'),steam=$('#steam'),pool=$('#pooltable');
    steam.checked=params.has('bath');pool.checked=params.has('billiard');
    function list(){
      size.value=n;
      $('[data-delta="-1"]').disabled=n===1;
      $('[data-delta="1"]').disabled=n===14;
      let count=0;
      for(const el of all('.house-tile')){
        const h=houses.find(h=>h.key===el.dataset.cabin);
        el.hidden=h.capacity<n||steam.checked&&!['4','deer'].includes(h.key)||pool.checked&&h.key==='4';
        el.href='house-'+h.key+'.html?guests='+n;
        if(!el.hidden)count++;
      }
      $('#matches').textContent=count===0?'Нет вариантов':count+(count===1?' дом':count<5?' дома':' домов');
      $('#no-match').hidden=!!count;
      if(!count)$('#no-match h2').textContent='Нет домов с такими условиями';
      const url=new URL(location.href);
      for(const [k,v] of [['guests',n===2?'':n],['bath',steam.checked?1:''],['billiard',pool.checked?1:'']]){
        if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);
      }
      history.replaceState(null,'',url);
    }
    all('[data-delta]').forEach(btn=>btn.onclick=()=>{n+=Number(btn.dataset.delta);list()});
    steam.onchange=pool.onchange=list;
    $('#clear').onclick=()=>{n=2;pool.checked=steam.checked=false;list()};
    list();
  }
  if(page==='hall'){
    const date=$('#event-date'),count=$('#event-guests'),night=$('#overnight'),output=$('#event-copy');
    date.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(Date.now());
    const draft=$('.draft');
    const hallItem=services.hall;
    const ways=document.createElement('div');
    ways.className='contact-ways hall-ways';
    const waBtn=document.createElement('a');
    waBtn.className='way-chip way-wa';
    waBtn.target='_blank';waBtn.rel='noopener';
    waBtn.innerHTML=`Написать в WhatsApp ${icon('diagonal')}`;
    ways.append(waBtn);
    if(hallItem.max){
      const maxBtn=document.createElement('a');
      maxBtn.className='way-chip way-max';
      maxBtn.href=hallItem.max;maxBtn.target='_blank';maxBtn.rel='noopener';
      maxBtn.innerHTML=`Написать в MAX ${icon('diagonal')}`;
      ways.append(maxBtn);
    }
    const hallPhone=draft.querySelector('[data-contact="hall"]');
    if(hallPhone)hallPhone.after(ways);
    let type='Банкет';
    function format(){
      const day=date.value?date.value.split('-').reverse().join('.'):'';
      const n=Number(count.value);
      $('#copied').textContent='';
      const valid=date.validity.valid&&count.validity.valid;
      $('#copy-event').disabled=!valid;
      output.textContent=!date.validity.valid?'Выберите сегодняшнюю или более позднюю дату.':!count.validity.valid?'Укажите от 1 до 120 гостей.':
        'Здравствуйте! Хотим провести '+type.toLowerCase()+(day?' '+day:'')+' на '+n+' '+(n%10===1&&n%100!==11?'человека':'человек')+'. '+(day?'Свободен ли зал в этот день?':'Какие даты свободны?')+' Подскажите, пожалуйста, варианты меню и стоимость.'+(night.checked?' Ещё хотели бы подобрать домики на ночь.':'');
      waBtn.href=waUrl(hallItem.tel,valid?output.textContent:'');
      waBtn.classList.toggle('is-disabled',!valid);
      if(!valid)waBtn.setAttribute('aria-disabled','true');else waBtn.removeAttribute('aria-disabled');
    }
    all('[data-format]').forEach(btn=>btn.onclick=()=>{
      type=btn.dataset.format;
      all('[data-format]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
      format();
    });
    date.oninput=count.oninput=night.onchange=format;format();
    $('#copy-event').onclick=async()=>{
      try{await navigator.clipboard.writeText(output.textContent);$('#copied').textContent='Текст скопирован. Его можно вставить в сообщение.'}
      catch{getSelection().selectAllChildren(output);$('#copied').textContent='Текст выделен. Выберите «Копировать».'}
    };
  }
  if(page==='gallery')all('[data-show]').forEach(b=>b.onclick=()=>{
    all('[data-show]').forEach(el=>el.setAttribute('aria-pressed',String(b===el)));
    all('[data-category]').forEach(fig=>fig.hidden=b.dataset.show!=='0'&&fig.dataset.category!==b.dataset.show);
  });
  if(!$('.folio'))return;
  const viewer=document.createElement('dialog');
  viewer.className='viewer';
  viewer.setAttribute('aria-label','Просмотр фотографий');
  viewer.innerHTML=`<button autofocus class="circle" aria-label="Закрыть фото">${icon('close')}</button><div class="negative"><img alt=""></div>
    <div class="frame-controls"><button class="circle" aria-label="Назад">${icon('arrow')}</button><p aria-live="polite"></p><button class="circle" aria-label="Вперёд">${icon('arrow')}</button></div>`;
  document.body.append(viewer);
  let group=[],index=0,start;
  const image=$('.negative img'),[exit,prev,next]=all('.viewer button');
  function show(step){
    index=(index+step+group.length)%group.length;
    const id=group[index].dataset.image;
    image.src=asset(id,false);image.alt=media[id]||'';
    $('.frame-controls p').textContent=(media[id]||'')+(group.length>1?'   ·   '+(index+1)+' / '+group.length:'');
    next.hidden=prev.hidden=group.length<2;
    if(!reduce.matches)image.animate([{opacity:.35,transform:'translateX('+step*15+'px)'},{opacity:1,transform:'none'}],{duration:260});
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-image]');
    if(!btn)return;
    group=all('[data-image]').filter(el=>el.dataset.albumName===btn.dataset.albumName&&!el.closest('[hidden]'));
    index=group.indexOf(btn);
    if(index<0)return;
    show(0);viewer.showModal();
  });
  exit.onclick=()=>viewer.close();
  prev.onclick=()=>show(-1);next.onclick=()=>show(1);
  viewer.onkeydown=e=>{if(e.key==='ArrowRight')show(1);if(e.key==='ArrowLeft')show(-1)};
  viewer.onclick=e=>{if(e.target===viewer||e.target.classList.contains('negative'))viewer.close()};
  viewer.ontouchstart=e=>{start=e.touches[0].clientX};
  viewer.ontouchend=e=>{const d=e.changedTouches[0].clientX-start;if(Math.abs(d)>55)show(d>0?-1:1)};
})();
