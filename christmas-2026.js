
const config = globalThis.DEA_NAVIDAD;
const root = document.documentElement;
const key = 'dea-christmas-2026';
const path = '/assets/navidad/';
const sizes = {
  arbol:[175,219], campanas:[113,100], escudo:[160,151], farola:[75,179],
  lazo:[116,84], muneco:[142,188], noel:[155,192], regalo:[92,89],
  rueda:[53,53], tren:[1060,353], trineo:[500,151]
};
const motto = 'DEA OS DESEA FELIZ NAVIDAD 2026';
const events = [
  {name:'Navidad', target:'2026-12-25', from:'2026-12-24', through:'2026-12-25', message:'¡Feliz Nochebuena y feliz Navidad de parte de DEA!', effect:'navidad'},
  {name:'Año Nuevo', target:'2027-01-01', from:'2026-12-31', through:'2027-01-01', message:'¡Feliz Año Nuevo 2027 de parte de DEA!', effect:'oro'},
  {name:'Reyes Magos', target:'2027-01-06', from:'2027-01-05', through:'2027-01-06', message:'¡Feliz noche y día de Reyes de parte de DEA!', effect:'reyes'}
];
const dateFormat = new Intl.DateTimeFormat('sv-SE',{timeZone:config.timeZone,dateStyle:'short'});
const midnight = day => Date.parse(day+'T00:00:00+01:00');
const make = (tag, cls, text='') => Object.assign(document.createElement(tag),{className:cls,textContent:text});
function art(file, cls='') {
  const img = make('img',cls);
  [img.width,img.height] = sizes[file];
  img.src = path+file+'.webp';
  img.alt = '';
  img.decoding = 'async';
  return img;
}
function read() { try { return localStorage.getItem(key); } catch { return null; } }
let preference = read() !== 'off';
let greeting, scene, countdown;
let title;
let lastDay;
let popup;
let popupShown = false;
const toggle = make('button','navidad-toggle');
toggle.type = 'button';
const fireworks = make('div','navidad-fireworks');
fireworks.setAttribute('aria-hidden','true');
fireworks.append(...Array.from({length:16},(_,i) => {
  const spark = make('i','');
  spark.style.setProperty('--a',i*22.5+'deg');
  return spark;
}));

const cardScenes = new Set([
  'publico','agencia','founders','sala','noticias','como-unirse','como-trabajar',
  'jerarquia','nominas','placas','compra-rangos','departamentos','banderines',
  'normativa','cafeteria','musica','faq','calculadora'
]);
const flight = make('div','navidad-flight');
flight.setAttribute('aria-hidden','true');
const sleigh = art('trineo','navidad-fly navidad-sleigh');
const bulbs = make('div','navidad-garland');
for (let i=0;i<24;i++) {
  const bulb = make('i','');
  bulb.style.setProperty('--delay',i*.36+'s');
  bulbs.append(bulb);
}
flight.append(bulbs,sleigh);
let snowTimer;

function decorate() {
  const layer = make('div','navidad-effects');
  layer.setAttribute('aria-hidden','true');
  const extraSnow = make('div','navidad-extra-snow');
  const intensify = () => {
    layer.classList.add('navidad-snow-boost');
    clearTimeout(snowTimer);
    snowTimer = setTimeout(()=>layer.classList.remove('navidad-snow-boost'),12500);
  };
  sleigh.onanimationstart = intensify;
  sleigh.onanimationiteration = intensify;
  const train = make('div','navidad-fly navidad-train');
  const engine = make('div','navidad-engine');
  engine.append(art('tren'),make('i','navidad-headlight'));
  for (const [x,y,size] of [[7,82,5],[19,82,5],[33,82,5],[44,82,5],[57,82,5],[65.4,78,7],[75.2,78,7],[83,85,3.8],[88,85,3.8]]) {
    const wheel = art('rueda','navidad-wheel');
    for (const [key,value] of Object.entries({x,y,size})) wheel.style.setProperty('--wheel-'+key,value+'%');
    engine.append(wheel);
  }
  engine.append(...Array.from({length:5},(_,i)=>{
    const puff = make('i','navidad-steam');
    puff.style.setProperty('--puff-delay',(-i*.38)+'s');
    return puff;
  }));
  const wagon = make('div','navidad-extra-wagon');
  wagon.append(make('i','navidad-wagon-star','✦'),make('span','','FELIZ NAVIDAD'));
  for (const x of [27,76]) {
    const wheel = art('rueda','navidad-wheel');
    wheel.style.setProperty('--wheel-x',x+'%');
    wheel.style.setProperty('--wheel-y','82%');
    wheel.style.setProperty('--wheel-size','19%');
    wagon.append(wheel);
  }
  train.append(wagon,engine);
  flight.append(train,bulbs);
  for (let i=0;i<62;i++) {
    const near = i%4===0;
    const flake = make('i','navidad-flake'+(near?' navidad-flake-near':''));
    for (const [name,value] of Object.entries({x:(i*37.19)%100+'%',time:(near?5+i%5:11+i%13)+'s',delay:(-i*.81)+'s',size:(near?4+i%3:2+i%2)+'px',drift:(i%2 ? 52 : -42)+'px',alpha:(.28+i%6*.12)})) {
      flake.style.setProperty('--'+name,value);
    }
    (i<38 ? layer : extraSnow).append(flake);
  }
  layer.append(extraSnow);
  document.body.append(layer);
  return layer;
}

function clock() {
  const el = make('section','navidad-clock');
  const heading = make('strong','');
  const digits = ['Días','Horas','Minutos','Segundos'].map(label=>{
    const item = make('span','');
    item.append(make('b','','00'),make('small','',label));
    return item;
  });
  el.append(heading,...digits);
  return {el,heading,digits};
}

function banner(landing) {
  const hero = make('section','navidad-banner'+(landing?' navidad-welcome':''));
  const sign = make('div','navidad-sign');
  const heading = make(landing?'h1':'h2','');
  heading.setAttribute('aria-label',motto);
  heading.append(make('span','','DEA OS DESEA'),make('em','','FELIZ NAVIDAD'),make('span','','2026'));
  sign.append(art('escudo','navidad-shield'),heading,art('campanas','navidad-bells'),art('lazo','navidad-bow'));
  hero.append(sign,make('p','','La magia de la Navidad llega a nuestra agencia.'));
  if (landing) hero.append(make('p','navidad-greeting-copy','¡Felices fiestas de parte de todo el equipo DEA!'));
  const tree = make('div','navidad-tree-wrap');
  tree.setAttribute('aria-hidden','true');
  tree.append(art('arbol','navidad-tree'),make('i','navidad-tree-star','✦'));
  const lights = [
    [48,24],[39,35],[57,38],[47,45],[34,49],[62,52],[41,58],
    [54,61],[28,65],[68,67],[35,75],[50,76],[63,78],[73,82]
  ];
  lights.forEach(([x,y],i) => {
    const bulb = make('i','navidad-tree-bulb');
    bulb.style.left = x+'%';
    bulb.style.top = y+'%';
    bulb.style.animationDelay = -(i*.53)+'s';
    tree.append(bulb);
  });
  hero.append(tree,art('muneco','navidad-snowman'),art('regalo','navidad-present'),art('farola','navidad-lantern'));
  return hero;
}

const gift = make('details','navidad-secret-gift');
const giftLabel = make('summary','','Abrir regalo de Navidad');
giftLabel.prepend(art('regalo'));
const giftMessage = make('p','','¡Felices fiestas de parte del equipo DEA!');
const giftNews = make('a','','Ver DEA Confidencial');
giftNews.href = '#/publico/noticias';
gift.append(giftLabel,giftMessage,giftNews);

function time(now,today) {
  const next = events.find(event => midnight(event.target) > now);
  const special = events.find(event => today>=event.from && today<=event.through);
  if (root.dataset.navidadDate !== (special?.effect || '')) root.dataset.navidadDate = special?.effect || '';
  if (today !== lastDay || !greeting.isConnected) {
    greeting.hidden = !special;
    greeting.firstChild.nodeValue = special?.message || '';
    if (special?.effect === 'oro') greeting.append(fireworks);
    else fireworks.remove();
  }
  lastDay = today;
  countdown.el.hidden = !next;
  if (!next) return;
  const seconds = Math.ceil((midnight(next.target)-now)/1000);
  countdown.heading.textContent = 'Cuenta atrás · '+next.name;
  const values = [Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  countdown.digits.forEach((item,i)=>{ item.firstChild.textContent = String(values[i]).padStart(2,'0'); });
}

function welcomeReady() {
  if (root.hasAttribute('data-dea-christmas-welcome-ready')) return;
  root.setAttribute('data-dea-christmas-welcome-ready','');
  window.dispatchEvent(new Event('dea:initial-popup-closed'));
}

function invite(today) {
  if (popup?.open) return;
  if (popupShown || today > config.inaugurationUntil) {
    welcomeReady();
    return;
  }
  try {
    if (localStorage.getItem('dea-navidad-v3-bienvenida-radio')) {
      welcomeReady();
      return;
    }
  } catch {}
  if (document.getElementById('dea-cookie-banner')) return;
  const modalOpen = [...document.querySelectorAll('[aria-modal="true"], dialog[open]')]
    .some(element => element.getClientRects().length && getComputedStyle(element).visibility === 'visible');
  if (modalOpen) return;
  popupShown = true;
  popup = make('dialog','navidad-dialog');
  popup.id = 'dea-navidad-welcome';
  popup.setAttribute('aria-labelledby','navidad-dialog-title');
  const heading = make('h2','','DEA os desea Feliz Navidad');
  heading.id = 'navidad-dialog-title';
  const close = make('button','navidad-button','Continuar');
  close.type = 'button';
  close.onclick = () => popup.close();
  const actions = make('div','navidad-dialog-actions');
  const radio = document.getElementById('dea-radio');
  let openStations = false;
  const illustration = make('div','navidad-dialog-scene');
  illustration.append(art('noel','navidad-dialog-noel'),art('trineo','navidad-dialog-sleigh'));
  popup.append(illustration,heading);
  if (radio) {
    popup.append(make('p','','Especial Navidad · Cuatro emisoras de DEA Radio Station'));
    const listen = make('button','navidad-button navidad-dialog-radio','Escuchar DEA Navidad FM');
    listen.type = 'button';
    listen.onclick = () => {
      openStations = true;
      popup.close();
    };
    actions.append(listen);
  }
  actions.append(close);
  popup.append(actions);
  popup.addEventListener('close',event=>{
    event.currentTarget.remove();
    root.setAttribute('data-dea-christmas-welcome-ready','');
    if (openStations) radio.dispatchEvent(new Event('dea:show-christmas-stations'));
    window.dispatchEvent(new Event('dea:initial-popup-closed'));
  },{once:true});
  document.body.append(popup);
  popup.showModal();
  try { localStorage.setItem('dea-navidad-v3-bienvenida-radio','1'); } catch {}
}

function mountChristmasArt() {
  const header = document.querySelector('.topbar, .dea-entry-header');
  if (header && header.nextElementSibling !== flight) header.after(flight);
  for (const card of document.querySelectorAll('.dea-premium-card[data-premium-section]')) {
    const key = card.dataset.premiumSection;
    const frame = card.querySelector('.dea-premium-card-art');
    if (!cardScenes.has(key) || !frame || frame.querySelector('.navidad-card-scene')) continue;
    const image = make('img','navidad-card-scene');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.width = 512;
    image.height = 288;
    image.onload = () => frame.classList.add('navidad-card-ready');
    image.src = path+'tarjetas/'+key+'.webp';
    frame.append(image);
  }
}
function update() {
  const now = Date.now();
  const today = dateFormat.format(now);
  const available = config.enabled && (config.force || (today>=config.start && today<=config.end));
  const on = available && preference;
  const landing = document.querySelector('.dea-entry-hero');
  const directory = document.querySelector('.dea-premium-directory');
  const footer = document.querySelector('.dea-entry-footer, .dea-credit, footer');
  if (available && (footer || document.body) !== toggle.parentNode) (footer || document.body).append(toggle);
  toggle.hidden = !available;
  const label = 'Modo Navidad: '+(on?'ACTIVADO':'DESACTIVADO');
  if (toggle.textContent !== label) toggle.textContent = label;
  toggle.setAttribute('aria-pressed',String(on));
  root.toggleAttribute('data-dea-christmas',on);
  if (!on) {
    welcomeReady();
    scene?.remove();
    flight.remove();
    flight.querySelector('.navidad-train')?.remove();
    clearTimeout(snowTimer);
    scene = null;
    title?.remove();
    gift.remove();
    greeting?.remove();
    countdown?.el.remove();
    popup?.remove();
    delete root.dataset.navidadDate;
  } else {
    if (!scene) scene = decorate();
    mountChristmasArt();
    const target = landing?.querySelector('.dea-premium-hero-copy') || directory;
    if (target && title?.parentNode !== target) {
      title = banner(Boolean(landing));
      target.prepend(gift,title);
    } else if (!target) {
      gift.remove();
    }
    const host = landing || directory || document.querySelector('main') || footer || document.body;
    if (countdown.el.parentNode !== host) host.prepend(countdown.el,greeting);
    time(now,today);
    invite(today);
  }
}
toggle.onclick = () => {
  preference = !preference;
  try { localStorage.setItem(key,preference?'on':'off'); } catch {}
  update();
};
countdown = clock();
greeting = make('aside','navidad-date',' ');
document.addEventListener('dea:consent-change',update);
window.addEventListener('storage',event=>{
  if (event.key === key || event.key === null) {
    preference = read() !== 'off';
    update();
  }
});
document.addEventListener('visibilitychange',()=>{
  root.toggleAttribute('data-navidad-hidden',document.hidden);
  if (!document.hidden) update();
});
const app = document.getElementById('app');
if (app) new MutationObserver(update).observe(app,{childList:true});
update();
setInterval(()=>{ if (!document.hidden) update(); },1000);

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let scrollFrame = 0;
function queueLandscape(event) {
  if (scrollFrame || !scene || reducedMotion.matches || document.hidden) return;
  const scroller = event.target;
  const offset = scroller instanceof Element && scroller.matches('.main') ? scroller.scrollTop : window.scrollY;
  if (scroller instanceof Element && !scroller.matches('.main')) return;
  scrollFrame = requestAnimationFrame(()=>{
    scrollFrame = 0;
    root.style.setProperty('--navidad-scroll', Math.min(110,offset*.14)+'px');
  });
}
window.addEventListener('scroll',queueLandscape,{capture:true,passive:true});
