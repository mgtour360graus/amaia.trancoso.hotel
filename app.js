const A='assets/';
const rooms=[['Signature Ocean Suite','signature-ocean-opt_a545705f.webp','sea',59,2],['Garden SPA Suite Prestige','garden-spa-prestige-opt_55935589.webp','garden',40,3],['Ocean SPA Suite','ocean-spa-opt_e30a1f90.webp','sea',88,4],['Signature Ocean Suite Prestige','ocean-signature-prestige-cover-20261005.jpg','sea',62,4],['Ocean Exclusive Suite','ocean-exclusive-opt_709679ec.webp','sea',170,7],['Garden SPA Suite','garden-spa-opt_6790a900.webp','garden',40,2],['Ocean Suite','ocean-suite-opt_a95daef8.webp','sea',41,2],['Garden Suite','garden-suite-opt_8334d4d1.webp','garden',42,2]].map(([name,img,view,area,guests],id)=>({id,name,img,view,area,guests}));
const spaces=['amaia-praia-home-20261007.webp','beach-club_4e6180ca.webp','experiencias-recovery-amaia.webp','drone-aerial_845e7518.webp'].map((img,id)=>({id,img}));
const scenes=[{space:0},{room:0},{room:5},{space:1},{space:2},{space:3}];
const panel=document.querySelector('#panel'),content=document.querySelector('#panelContent'),backdrop=document.querySelector('#backdrop'),experience=document.querySelector('.experience'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let locale='pt';try{const saved=localStorage.getItem('amaia-language');if(window.AMAIA_LOCALES[saved])locale=saved}catch{}
let current=0,lastFocus=null,activePanel=null,closeTimer,sceneVersion=0,activeImage='',roomFilter='all',finderView='all',finderGuests=2,contentAnimation;
const t=k=>window.AMAIA_LOCALES[locale][k];
const mapSource='https://www.google.com/maps/embed?pb=!1m16!1m12!1m3!1d4999.673907599158!2d-39.09530663181721!3d-16.60356386447848!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1samaia%20hotel!5e1!3m2!1spt-BR!2sbr!4v1792754578768!5m2!1spt-BR!2sbr';
const maps='https://maps.google.com/?q=Amaia+Trancoso+Hotel';
function booking(){return 'https://book.omnibees.com/hotelresults?c=9757&q=18382&lang='+({pt:'pt-BR',en:'en-US',es:'es-ES',fr:'fr-FR'}[locale])+'&currencyId=16&version=4'}
function whatsapp(events=false){return 'https://wa.me/'+(events?'5573999155943':'5573998048826')+'?text='+encodeURIComponent(t(events?'eventMessage':'waMessage'))}
function link(href,label,cls='solid'){return `<a class="${cls}" href="${href}" target="_blank" rel="noopener">${label}<span aria-hidden="true">↗</span></a>`}
function heading(k,title,desc){return `<p class="kicker">${k}</p><h2>${title}</h2><p class="intro">${desc}</p>`}
function animateWords(root){root.querySelectorAll('h1,h2,h3').forEach(el=>{if(el.querySelector('.motion-word'))return;const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);nodes.forEach(node=>{const frag=document.createDocumentFragment();node.textContent.split(/(\s+)/).forEach(word=>{if(!word)return;if(/^\s+$/.test(word))frag.append(document.createTextNode(word));else{const span=document.createElement('span');span.className='motion-word';span.textContent=word;frag.append(span)}});node.replaceWith(frag)})})}
function setContent(html){disposeDestination?.();contentAnimation?.cancel();content.innerHTML=html;animateWords(content);if(!motion.matches){contentAnimation=content.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:460,easing:'cubic-bezier(.2,.7,.2,1)'});content.querySelectorAll('.card,.channel-card').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,delay:Math.min(i*45,240),fill:'backwards',easing:'cubic-bezier(.2,.7,.2,1)'}))}}
function sceneData(s){return s.room!==undefined?{...rooms[s.room],name:rooms[s.room].name,desc:t('roomDesc')[s.room],tag:`${t('roomKicker')} · ${t(rooms[s.room].view).toUpperCase()}`}: {...spaces[s.space],name:t('spaceNames')[s.space],desc:t('spaceDesc')[s.space],tag:t('spaceTags')[s.space]}}
function changeImage(img){if(img===activeImage)return;activeImage=img;const version=++sceneVersion,preload=new Image();preload.onload=()=>{if(version!==sceneVersion)return;const old=[...experience.querySelectorAll('.scene')];const next=document.createElement('div');next.className='scene';next.style.backgroundImage=`url("${A+img}")`;next.setAttribute('aria-hidden','true');experience.insertBefore(next,document.querySelector('.shade'));if(motion.matches){old.forEach(el=>el.remove());return}next.animate([{opacity:0,transform:'scale(1.045)'},{opacity:1,transform:'scale(1)'}],{duration:1000,easing:'cubic-bezier(.2,.65,.2,1)'}).finished.then(()=>old.forEach(el=>el.remove())).catch(()=>{})};preload.src=A+img}
function renderScene(i,animate=true){current=(i+scenes.length)%scenes.length;const s=sceneData(scenes[current]);changeImage(s.img);document.querySelector('.hero').dataset.detail=String(current!==0);document.querySelector('#eyebrow').textContent=current===0?t('location'):s.tag;document.querySelector('#title').innerHTML=current===0?t('hero'):s.name;document.querySelector('#description').textContent=current===0?t('heroDesc'):s.desc;const nav=document.querySelector('#sceneNav'),focusedScene=nav.contains(document.activeElement);nav.innerHTML=scenes.map((x,n)=>`<button class="scene-option ${n===current?'active':''}" data-scene="${n}" aria-pressed="${n===current}"><span class="scene-art"><img src="${A+sceneData(x).img}" alt=""><span class="scene-label">${n!==current?'' :'<i class="scene-current" aria-hidden="true"></i>'}${n===1&&x.room!==0?rooms[x.room].name:t('sceneNames')[n]}</span></span></button>`).join('');if(focusedScene)nav.querySelector('[aria-pressed="true"]').focus();animateWords(document.querySelector('.hero'));if(animate&&!motion.matches)document.querySelector('.hero').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)'})}
function roomCards(list){return list.map(r=>`<button class="card" data-room="${r.id}"><div class="card-image"><img src="${A+r.img}" alt="${r.name}"><span class="arrow" aria-hidden="true">↗</span></div><h3>${r.name}</h3><p>${t(r.view)} · ${r.area} m² · ${t('upTo')} ${r.guests} ${t('guests')}</p></button>`).join('')||`<p class="empty">${t('empty')}</p>`}
function suites(filter = 'all') {
  activePanel = {type:'categories'};
  roomFilter = filter;
  const list = roomLocations.flat()
    .filter(name => filter === 'all' || (seaViewSuites.has(name) ? 'sea' : 'garden') === filter)
    .map(suiteRow).join('');
  setContent(`<button class="return" data-panel="suites">${t('locationTitle')}</button><h2>${t('accommodation')}</h2><div class="filters">${['all','sea','garden'].map(view => `<button data-filter="${view}" aria-pressed="${view === filter}" class="${view === filter ? 'selected' : ''}">${t(view)}</button>`).join('')}</div><section class="location-card"><ul>${list}</ul></section>`);
}
function suiteRow(name) {
  return `<li><button class="suite-jump" data-tour-scene="${suiteScenes[name]}">AMAIA ${name}<span aria-hidden="true">→</span></button></li>`;
}
function detail(i){activePanel={type:'room',id:i};const r=rooms[i];setContent(`<button class="return" data-back>← ${t('backRooms')}</button>`+heading(t('roomKicker'),r.name,t('roomDesc')[i])+`<img class="detail-photo" src="${A+r.img}" alt="${r.name}"><div class="detail-meta"><span>${r.area} m²</span><span>${t('upTo')} ${r.guests} ${t('guests')}</span><span>${t(r.view)}</span></div><button class="solid" data-view-room="${i}">${t('immersive')} <span>↗</span></button>${link(booking(),t('availability'),'outline')}<div class="notice">${t('roomNote')}</div>`);panel.scrollTop=0}
function spaceDetail(i){activePanel={type:'space',id:i};setContent(`<button class="return" data-panel="spaces">← ${t('backSpaces')}</button>`+heading(t('spaceTags')[i],t('spaceNames')[i],t('spaceDesc')[i])+`<img class="detail-photo" src="${A+spaces[i].img}" alt="${t('spaceNames')[i]}"><button class="solid" data-space-scene="${i}">${t('exploreLayout')} <span>↗</span></button>`);panel.scrollTop=0}
function finder(){activePanel={type:'finder'};setContent(heading(t('finderKicker'),t('finderTitle'),t('finderIntro'))+`<label for="view">${t('viewQuestion')}</label><select id="view">${['all','sea','garden'].map(v=>`<option value="${v}" ${finderView===v?'selected':''}>${t(v==='all'?'allViews':v)}</option>`).join('')}</select><label for="guests">${t('guestsQuestion')}</label><select id="guests">${[2,3,4,5,6,7].map(n=>`<option value="${n}" ${finderGuests===n?'selected':''}>${n} ${t('guests')}</option>`).join('')}</select><p class="intro" id="resultsCount" aria-live="polite"></p><div class="cards" id="results"></div><div class="notice">${t('finderNote')}</div>`);filterResults()}
function filterResults(){finderView=document.querySelector('#view').value;finderGuests=+document.querySelector('#guests').value;const list=rooms.filter(r=>(finderView==='all'||r.view===finderView)&&r.guests>=finderGuests);document.querySelector('#results').innerHTML=roomCards(list);document.querySelector('#resultsCount').textContent=`${list.length} ${t(list.length===1?'resultOne':'results')}`;animateWords(document.querySelector('#results'))}
function directionsPage(){
  return heading(t('directions'),t('mapTitle'),t('mapDesc'))+`<iframe class="hotel-map" src="${mapSource}" title="${t('mapTitle')} · Amaia Trancoso Hotel" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>${link(maps,t('openMap'),'solid')}`;
}
function contactPage(){return heading(t('contact').toUpperCase(),t('contactTitle'),t('contactIntro'))+`<div class="contact-channels"><a class="channel-card" href="${whatsapp()}" target="_blank" rel="noopener"><span class="channel-icon">↗</span><div><small>${t('whatsapp')}</small><strong>+55 (73) 99804-8826</strong></div></a><a class="channel-card" href="${whatsapp(true)}" target="_blank" rel="noopener"><span class="channel-icon">↗</span><div><small>${t('events')}</small><strong>+55 (73) 99915-5943</strong></div></a><a class="channel-card" href="tel:+557320140560"><span class="channel-icon">☎</span><div><small>${t('phone')}</small><strong>+55 (73) 2014-0560</strong></div></a><a class="channel-card" href="mailto:reservas@amaiatrancosohotel.com.br"><span class="channel-icon">@</span><div><small>${t('email')}</small><strong>reservas@amaiatrancosohotel.com.br</strong></div></a></div><div class="map-heading"><h3>${t('mapTitle')}</h3><p class="intro">${t('mapDesc')}</p></div><iframe class="hotel-map" src="${mapSource}" title="${t('mapTitle')} · Amaia Trancoso Hotel" width="600" height="450" style="border:0" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>${link(maps,t('directions'),'outline')}<p class="intro">${t('hours')}</p><div class="social-block"><p class="kicker">${t('social')}</p>${link('https://instagram.com/amaiatrancoso','Instagram · @amaiatrancoso','social-link')}</div>`}
function renderPanel(type){if(type==='suites')return locationDirectory();if(type==='categories')return suites();if(type==='destinations')return destinationDirectory();if(type==='menu')return mobileDirectory();if(type==='finder')return finder();if(type==='room')return detail(activePanel.id);if(type==='space')return spaceDetail(activePanel.id);if(type==='directions')return setContent(directionsPage());if(type==='contact')return setContent(contactPage());if(type==='spaces')return setContent(heading(t('spaces').toUpperCase(),t('spacesTitle'),t('spacesIntro'))+`<div class="cards">${spaces.map((s,i)=>`<button class="card" data-space="${i}"><div class="card-image"><img src="${A+s.img}" alt="${t('spaceNames')[i]}"><span class="arrow" aria-hidden="true">↗</span></div><h3>${t('spaceNames')[i]}</h3><p>${t('spaceTags')[i]}</p></button>`).join('')}</div><div class="notice">${t('spacesNote')}</div>`);if(type==='gallery'){const suiteCards=rooms.map((r,i)=>`<button class="gallery-card" data-gallery-card data-room="${i}" aria-label="${t('galleryOpen')} ${r.name}"><img loading="lazy" src="${A+r.img}" alt="${r.name}"><span class="gallery-scrim"></span><span class="gallery-meta"><small>${t('roomKicker')}</small><strong>${r.name}</strong><i>${t('galleryOpen')}</i></span></button>`);const spaceCards=spaces.map((s,i)=>`<button class="gallery-card" data-gallery-card data-space="${i}" aria-label="${t('galleryOpen')} ${t('spaceNames')[i]}"><img loading="lazy" src="${A+s.img}" alt="${t('spaceNames')[i]}"><span class="gallery-scrim"></span><span class="gallery-meta"><small>${t('spaceTags')[i]}</small><strong>${t('spaceNames')[i]}</strong><i>${t('galleryOpen')}</i></span></button>`).join('');return setContent(heading(t('galleryKicker'),t('galleryTitle'),t('galleryIntro'))+`<p class="gallery-hint">${t('galleryHint')}</p><div class="gallery-rows"><section class="gallery-collection"><div class="gallery-collection-title"><span>${t('gallerySuiteGroup')}</span></div><div class="gallery-row">${suiteCards.slice(0,4).join('')}</div><div class="gallery-row">${suiteCards.slice(4).join('')}</div></section><section class="gallery-collection"><div class="gallery-collection-title"><span>${t('gallerySpaceGroup')}</span></div><div class="gallery-row">${spaceCards}</div></section></div>`)}if(type==='about')return setContent(heading('AMAIA TRANCOSO HOTEL',t('aboutTitle'),t('aboutIntro'))+`<img class="detail-photo" src="${A}drone-aerial_845e7518.webp" alt="${t('sceneNames')[5]}"><div class="facts"><div><strong>18</strong><span>${t('suites').toUpperCase()}</span></div><div><strong>8</strong><span>${t('categories')}</span></div><div><strong>${t('beachfront')}</strong><span>${t('spaceTags')[0]}</span></div><div><strong>Trancoso</strong><span>${t('brazil')}</span></div></div><p class="intro">${t('aboutEnd')}</p>${link('https://amaiatrancosohotel.com.br/'+({pt:'',en:'en',es:'es',fr:'fr'}[locale]),t('official'))}<button class="outline" data-panel="contact">${t('contact')} <span>↗</span></button>`);if(type==='booking')setContent(heading(t('nextStay'),t('bookingTitle'),t('bookingIntro'))+`<img class="detail-photo" src="${A}amaia-praia-home-20261007.webp" alt="${t('sceneNames')[0]}">${link(booking(),t('availability'))}${link(whatsapp(),t('whatsapp'),'outline')}<button class="text-button dark-text" data-panel="contact">${t('contact')} <span>↗</span></button><div class="notice">${t('bookingNote')}</div>`)}
function openPanel(type){setDrawerOpen(false, true);const wasHidden=panel.hidden;if(wasHidden)lastFocus=document.activeElement;clearTimeout(closeTimer);panel.hidden=false;panel.classList.remove('closing');panel.classList.add('opening');backdrop.classList.add('open');document.querySelector('main').inert=true;document.body.style.overflow='hidden';activePanel={type};renderPanel(type);panel.scrollTop=0;if(wasHidden)document.querySelector('#close').focus()}
function closePanel(){if(panel.hidden||panel.classList.contains('closing'))return;disposeDestination?.();panel.classList.remove('opening');panel.classList.add('closing');backdrop.classList.remove('open');const finish=()=>{panel.hidden=true;panel.classList.remove('closing');activePanel=null;document.querySelector('main').inert=false;document.body.style.overflow='';lastFocus?.focus()};if(motion.matches)finish();else closeTimer=setTimeout(finish,340)}
function setLanguage(code){if(!window.AMAIA_LOCALES[code])return;locale=code;try{localStorage.setItem('amaia-language',locale)}catch{}document.documentElement.lang=t('lang');document.title=t('title');updateDrawerLabel();document.querySelectorAll('[data-i18n]').forEach(el=>el.innerHTML=t(el.dataset.i18n));document.querySelectorAll('[data-i18n-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nLabel)));document.querySelector('#language').value=locale;document.querySelector('#panelLanguage').value=locale;document.querySelector('#quickWhatsapp').href=whatsapp();document.querySelector('#quickInstagram').title=t('instagram');renderScene(current);if(activePanel)renderPanel(activePanel.type)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-gallery-card')&&e.detail>0&&matchMedia('(hover: none)').matches&&!b.classList.contains('is-active')){const row=b.closest('.gallery-row');row.querySelectorAll('.gallery-card').forEach(card=>card.classList.remove('is-active'));b.classList.add('is-active');return;}if(b.dataset.panel)openPanel(b.dataset.panel);if(b.dataset.scene!==undefined){renderScene(+b.dataset.scene);setDrawerOpen(false)}if(b.dataset.room!==undefined)detail(+b.dataset.room);if(b.dataset.filter)suites(b.dataset.filter);if(b.hasAttribute('data-back'))suites();if(b.dataset.space!==undefined)spaceDetail(+b.dataset.space);if(b.dataset.spaceScene!==undefined){renderScene([0,3,4,5][+b.dataset.spaceScene]);closePanel()}if(b.dataset.viewRoom!==undefined){scenes[1]={room:+b.dataset.viewRoom};renderScene(1);closePanel()}});
document.addEventListener('change',e=>{if(['view','guests'].includes(e.target.id))filterResults();if(['language','panelLanguage'].includes(e.target.id))setLanguage(e.target.value)});document.querySelector('#close').onclick=closePanel;backdrop.onclick=closePanel;document.querySelector('.brand').onclick=e=>{e.preventDefault();setDrawerOpen(false);experience.classList.add('cover-open');renderScene(0);startCoverTimer();coverEntry.focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')closePanel();if(!panel.hidden&&e.key==='Tab'){const els=[...panel.querySelectorAll('button,a,select,iframe')].filter(x=>x.offsetParent!==null),first=els[0],last=els.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}if(panel.hidden&&!['SELECT','INPUT'].includes(document.activeElement.tagName)&&e.key==='ArrowRight')renderScene(current+1);if(panel.hidden&&!['SELECT','INPUT'].includes(document.activeElement.tagName)&&e.key==='ArrowLeft')renderScene(current-1)});
const roomLocations = [
  ['Água', 'Estrela', 'Sol'],
  ['Primavera', 'Nuvem', 'Bromélia', 'Hibisco'],
  ['Violeta', 'Orquídea', 'Lírio'],
  ['Safira', 'Areia', 'Mar'],
  ['Bosque', 'Céu'],
];
const seaViewSuites = new Set(['Água', 'Estrela', 'Sol', 'Nuvem', 'Areia', 'Mar']);
const suiteScenes = { Água: 3, Estrela: 17, Sol: 24, Primavera: 37, Nuvem: 43, Bromélia: 51, Hibisco: 52, Violeta: 54, Orquídea: 61, Lírio: 62, Safira: 64, Areia: 111, Mar: 116, Bosque: 122, Céu: 187 };
const destinations = ['Praia dos Nativos', 'Praia de Itapororoca', 'Praia de Taípe', 'Igreja do Quadrado'];
let locationGroup = 0;
const destinationScenes = [201, 223, 224, 190];
const destinationPhotos = ['nativos','itapororoca','taipe','quadrado'];
function destinationButton(place, index, face) {
  const photo = destinationPhotos[index];
  const style = face ? `style="--face-angle:${index * 90}deg;${photo ? `--photo:url(assets/trancoso-${photo}.webp)` : ''}"` : '';
  const attrs = `class="${face ? 'destination-face' : 'destination-choice'}" ${style}`;
  return `<button ${attrs} data-tour-scene="${destinationScenes[index]}">${place}</button>`;
}
let destinationTurn = 0;
let disposeDestination = null;

function locationDirectory() {
  const title = t('groupNames')[locationGroup];
  setContent(`<h2>${t('locationTitle')}</h2><p class="intro">${t('locationIntro')}</p>
    <div class="filters location-shortcuts">${['all','sea','garden'].map(view => `<button data-category-filter="${view}">${t(view)}</button>`).join('')}</div>
    <div class="location-directory">
      <div class="location-tabs">${t('groupNames').map((name, index) => `<button data-location-group="${index}" aria-pressed="${index === locationGroup}">${name}</button>`).join('')}</div>
      <section class="location-card" aria-live="polite">
        <h3>${title}</h3><p>${t('groupNotes')[locationGroup]}</p>
        <ul>${roomLocations[locationGroup].map(suiteRow).join('')}</ul>

      </section>
    </div>
`);
}

function destinationDirectory() {
  setContent(`<h2>${t('nearbyTitle')}</h2><p class="intro">${t('cubeDragHint')}</p>
    <div class="destination-feature">
      <div class="destination-stage"><div class="destination-cube">
        ${destinations.map((place,index) => destinationButton(place,index,true)).join('')}
        <div class="destination-face destination-cap destination-top"></div>
        <div class="destination-face destination-cap destination-bottom"></div>
      </div></div>
      <div class="destination-controls">
        <button class="outline" data-cube-step="-1" aria-label="${t('cubeLeft')}">‹</button>
        <button class="outline cube-play" data-cube-play></button>
        <button class="outline" data-cube-step="1" aria-label="${t('cubeRight')}">›</button>
      </div>
      <div class="destination-list">${destinations.map((place,index) => destinationButton(place,index,false)).join('')}</div>
    </div>`);

  const feature = content.querySelector('.destination-feature');
  const stage = feature.querySelector('.destination-stage');
  const cube = stage.querySelector('.destination-cube');
  const play = feature.querySelector('[data-cube-play]');
  let yaw = 24 - destinationTurn * 90;
  let pitch = -15;
  let frame = 0;
  let previousTime = 0;
  let drag = null;
  let suppressFaceClick = false;
  stage.addEventListener('click', event => {
    if (suppressFaceClick && event.detail) {event.preventDefault(); event.stopPropagation();}
    suppressFaceClick = false;
  }, true);

  const faces = [...cube.querySelectorAll('button.destination-face')];
  function draw() {
    faces.forEach((face, index) => {
      const visible = Math.cos((yaw + index * 90) * Math.PI / 180) > 0.12;
      face.style.pointerEvents = visible ? 'auto' : 'none';
    });
    cube.style.transform = `rotateX(${pitch}deg) rotateY(${yaw}deg)`;
  }

  function selectTurn(turn) {
    destinationTurn = turn;
    yaw = 24 - turn * 90;
    pitch = -15;
    draw();
  }

  function stopRotation() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    stage.classList.remove('rotating');
    play.textContent = t('cubePlay');
  }

  function rotate(time) {
    if (previousTime) yaw -= Math.min(time - previousTime, 40) * .014;
    previousTime = time;
    draw();
    frame = requestAnimationFrame(rotate);
  }

  function startRotation() {
    if (frame) return;
    stage.classList.add('rotating');
    play.textContent = t('cubePause');
    frame = requestAnimationFrame(rotate);
  }

  function nearestTurn() {
    return Math.round((24 - yaw) / 90);
  }

  function pauseAndSelect() {
    stopRotation();
    selectTurn(nearestTurn());
  }

  function onMotionChange() {
    play.textContent = frame ? t('cubePause') : t('cubePlay');
    if (motion.matches) pauseAndSelect();
  }

  function beginDrag(id, x, y) {
    stopRotation();
    suppressFaceClick = false;
    drag = { id, x, y, yaw, pitch, moved: false };
    stage.classList.add('dragging');
  }

  function moveDrag(x, y) {
    if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 6) return;
    drag.moved = true;
    yaw = drag.yaw + (x - drag.x) * 90 / Math.max(70, cube.offsetWidth * .65);
    pitch = Math.max(-42, Math.min(24, drag.pitch - (y - drag.y) * .32));
    draw();
  }

  function finishDrag() {
    suppressFaceClick = drag.moved;
    drag = null;
    stage.classList.remove('dragging');
    if (suppressFaceClick) selectTurn(nearestTurn());
  }

  // Follow one finger on the stable stage while the individual cube faces rotate.
  const touchEvents = 'ontouchstart' in window;
  if (touchEvents) {
    stage.addEventListener('touchstart', event => {
      if (drag || event.touches.length !== 1) return;
      const finger = event.changedTouches[0];
      beginDrag(finger.identifier, finger.clientX, finger.clientY);
    }, { passive: true });
    stage.addEventListener('touchmove', event => {
      const finger = Array.from(event.changedTouches).find(t => t.identifier === drag?.id);
      if (!finger) return;
      moveDrag(finger.clientX, finger.clientY);
      if (drag.moved && event.cancelable) event.preventDefault();
    }, { passive: false });
    for (const type of ['touchend', 'touchcancel']) {
      stage.addEventListener(type, event => {
        if (!Array.from(event.changedTouches).some(t => t.identifier === drag?.id)) return;
        // WebKit can hit a different face behind the center of a rotated cube.
        const bounds = stage.getBoundingClientRect();
        const centerTap = type === 'touchend' && !drag.moved &&
          Math.abs(drag.x - bounds.left - bounds.width / 2) < cube.offsetWidth * .32 &&
          Math.abs(drag.y - bounds.top - bounds.height / 2) < cube.offsetHeight * .35;
        if ((drag.moved || centerTap) && event.cancelable) event.preventDefault();
        finishDrag();
        if (centerTap) faces[((nearestTurn() % faces.length) + faces.length) % faces.length].click();
      }, { passive: false });
    }
  }

  stage.addEventListener('pointerdown', event => {
    if ((touchEvents && event.pointerType === 'touch') || !event.isPrimary || event.button !== 0) return;
    beginDrag(event.pointerId, event.clientX, event.clientY);
  });
  stage.addEventListener('pointermove', event => {
    if (touchEvents && event.pointerType === 'touch') return;
    if (event.pointerType === 'mouse' && frame) stopRotation();
    if (event.pointerId !== drag?.id) return;
    moveDrag(event.clientX, event.clientY);
    if (drag.moved && !stage.hasPointerCapture(event.pointerId)) stage.setPointerCapture(event.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stage.addEventListener(type, event => {
      if (touchEvents && event.pointerType === 'touch') return;
      if (type === 'lostpointercapture' && event.target !== stage) return;
      if (event.pointerId === drag?.id) finishDrag();
    });
  }

  feature.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === play) {
      if (frame) pauseAndSelect();
      else startRotation();
      return;
    }
    const turn = nearestTurn();
    stopRotation();
    if (button.dataset.cubeStep) {
      selectTurn(turn + Number(button.dataset.cubeStep));

    }
  });

  selectTurn(destinationTurn);
  onMotionChange();
  startRotation();
  motion.addEventListener('change', onMotionChange);
  disposeDestination = () => {
    stopRotation();
    motion.removeEventListener('change', onMotionChange);
    disposeDestination = null;
  };
}


const primaryNavigation = [
  ['spaces', 'navExperiences'], ['suites', 'navSuites'], ['gallery', 'gallery'],
  ['destinations', 'around'], ['directions', 'directions'], ['booking', 'navReserve'],
];

function mobileDirectory() {
  setContent(`<h2>${t('navExplore')}</h2><div class="mobile-directory">
    ${primaryNavigation.map(([type, label]) => `<button class="outline" data-panel="${type}">${t(label)}</button>`).join('')}
  </div>`);
}

content.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.tourScene) {
    const frame = document.querySelector('.panorama-underlay');
    const url = new URL(frame.src);
    const scene = Number(button.dataset.tourScene);
    let jumped = false;
    try {
      const tour = frame.contentDocument.querySelector('iframe').contentWindow.tour;
      if (tour?._getRootPlayer()?.mainPlayList && typeof tour.setMediaByIndex === 'function') {
        tour.setMediaByIndex(scene - 1);
        jumped = true;
      }
    } catch { /* A file preview uses a local HTTP viewer. */ }
    if (!jumped) {
      url.searchParams.set('media-index', scene);
      frame.src = url.href;
    }
    closePanel();
    return;
  }
  if (button.dataset.categoryFilter) {
    suites(button.dataset.categoryFilter);
    panel.scrollTop = 0;
    content.querySelector('[data-filter][aria-pressed="true"]').focus({ preventScroll: true });
  }
  if (button.dataset.locationGroup !== undefined) {
    locationGroup = Number(button.dataset.locationGroup);
    const scrollTop = panel.scrollTop;
    locationDirectory();
    content.querySelector(`[data-location-group="${locationGroup}"]`).focus({ preventScroll: true });
    panel.scrollTop = scrollTop;
  }

});

const sceneDrawer = document.querySelector('#sceneDrawer');
const sceneToggle = document.querySelector('#sceneToggle');
const sceneToggleLabel = document.querySelector('#sceneToggleLabel');
let activePanoramaName = '';
window.addEventListener('message', event => {
  const viewer = document.querySelector('.panorama-underlay');
  if (event.source !== viewer?.contentWindow || event.data?.type !== 'amaia-active-scene') return;
  activePanoramaName = typeof event.data.name === 'string' ? event.data.name.trim() : '';
  updateDrawerLabel();
});
let drawerOpen = false;
let drawerAnimation;

function updateDrawerLabel() {
  const action = t(drawerOpen ? 'sceneTrayClose' : 'sceneTray');
  sceneToggleLabel.textContent = activePanoramaName || action;
  sceneToggle.setAttribute('aria-label', activePanoramaName ? activePanoramaName + ' · ' + action : action);
  sceneToggle.title = sceneToggle.getAttribute('aria-label');
}

function setDrawerOpen(open, immediate = false) {
  if (open && !panel.hidden) return;
  if (drawerOpen === open && !(immediate && !sceneDrawer.hidden)) return;
  drawerOpen = open;
  const animationFrom = sceneDrawer.hidden ? null : getComputedStyle(sceneDrawer);
  const startingOpacity = animationFrom?.opacity ?? 0;
  const startingTransform = animationFrom?.transform ?? 'translateY(10px) scale(.985)';
  drawerAnimation?.cancel();
  drawerAnimation = undefined;
  sceneToggle.setAttribute('aria-expanded', String(open));
  updateDrawerLabel();

  if (!open && sceneDrawer.contains(document.activeElement)) sceneToggle.focus();
  sceneDrawer.inert = !open;
  if (open) {
    sceneDrawer.hidden = false;
    const selected = sceneDrawer.querySelector('[aria-pressed="true"]');
    if (selected) {
      const rail = selected.parentElement;
      rail.scrollLeft = rail.scrollLeft + selected.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - selected.offsetWidth) / 2;
    }
  }

  if (immediate || motion.matches) {
    sceneDrawer.hidden = !open;
    return;
  }

  drawerAnimation = sceneDrawer.animate([
    { opacity: startingOpacity, transform: startingTransform },
    { opacity: open ? 1 : 0, transform: open ? 'none' : 'translateY(10px) scale(.985)' },
  ], { duration: open ? 360 : 230, easing: 'cubic-bezier(.22,.72,.23,1)', fill: 'both' });
  drawerAnimation.onfinish = () => {
    sceneDrawer.hidden = !drawerOpen;
    drawerAnimation.cancel();
    drawerAnimation = undefined;
  };
}

sceneToggle.addEventListener('click', () => setDrawerOpen(!drawerOpen));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && drawerOpen && panel.hidden) {
    setDrawerOpen(false);
    sceneToggle.focus();
    event.preventDefault();
  }
});


const coverEntry = experience.querySelector('.cover-entry');
let coverTimer;
function startCoverTimer() {
  clearTimeout(coverTimer);
  coverTimer = setTimeout(enterTour, 2000);
}
function enterTour() {
  clearTimeout(coverTimer);
  experience.classList.remove('cover-open');
}
coverEntry.addEventListener('click', () => {
  enterTour();
  sceneToggle.focus({preventScroll:true});
});
experience.querySelector('.side-note button').addEventListener('click', enterTour);
setLanguage(locale);
startCoverTimer();

const headerBrand = document.querySelector('header .brand');
const allowBrandTilt = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
headerBrand.addEventListener('pointermove', event => {
  if (!allowBrandTilt.matches) return;
  const box = headerBrand.getBoundingClientRect();
  headerBrand.style.setProperty('--tilt-x', (0.5-(event.clientY-box.top)/box.height)*14+'deg');
  headerBrand.style.setProperty('--tilt-y', ((event.clientX-box.left)/box.width-0.5)*20+'deg');
});
headerBrand.addEventListener('pointerleave', () => {
  headerBrand.style.removeProperty('--tilt-x');
  headerBrand.style.removeProperty('--tilt-y');
});
