import {createRadio} from './christmas-radio.js';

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
let wasOn = false;
let greeting, scene, countdown;
let title, description;
let lastDay;
let radioButton;
let radio;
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

function decorate() {
  const layer = make('div','navidad-effects');
  layer.setAttribute('aria-hidden','true');
  layer.append(art('trineo','navidad-fly navidad-sleigh'));
  const train = make('div','navidad-fly navidad-train');
  const wheel = art('rueda','navidad-wheel');
  train.append(art('tren'),...Array.from({length:3},()=>make('i','navidad-steam')),wheel);
  layer.append(train);
  for (let i=0;i<38;i++) {
    const flake = make('i','navidad-flake');
    for (const [name,value] of Object.entries({x:(i*37.19)%100+'%',time:(8+i%14)+'s',delay:(-i*.81)+'s',size:(2+i%4)+'px',drift:(i%2 ? 52 : -42)+'px',alpha:(.28+i%6*.12)})) {
      flake.style.setProperty('--'+name,value);
    }
    layer.append(flake);
  }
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
  hero.append(art('arbol','navidad-tree'),art('muneco','navidad-snowman'),art('regalo','navidad-present'),art('farola','navidad-lantern'));
  return hero;
}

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

function invite(today) {
  if (popupShown || today > config.inaugurationUntil || performance.now() < 700) return;
  const modalOpen = [...document.querySelectorAll('[aria-modal="true"], dialog[open]')]
    .some(element => element.getClientRects().length && getComputedStyle(element).visibility === 'visible');
  if (modalOpen) return;
  try { if (localStorage.getItem('dea-navidad-v3-inauguracion')) return; } catch {}
  popupShown = true;
  popup = make('dialog','navidad-dialog');
  popup.setAttribute('aria-labelledby','navidad-dialog-title');
  const heading = make('h2','','¡La Navidad ha llegado a DEA!');
  heading.id = 'navidad-dialog-title';
  const close = make('button','navidad-button','Continuar');
  close.type = 'button';
  close.onclick = () => popup.close();
  popup.append(art('noel'),heading,make('p','',motto),close);
  popup.addEventListener('close',()=>popup.remove(),{once:true});
  document.body.append(popup);
  popup.showModal();
  try { localStorage.setItem('dea-navidad-v3-inauguracion','1'); } catch {}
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
    if (wasOn) radio.setActive(false);
    scene?.remove();
    scene = null;
    title?.remove();
    description?.remove();
    radioButton?.remove();
    greeting?.remove();
    countdown?.el.remove();
    popup?.remove();
    delete root.dataset.navidadDate;
  } else {
    if (!scene) scene = decorate();
    const target = landing?.querySelector('.dea-premium-hero-copy') || directory;
    if (target && title?.parentNode !== target) {
      title = banner(Boolean(landing));
      target.prepend(title);
    }
    if (location.pathname === '/musica/' && !description?.isConnected) {
      description = make('button','navidad-button navidad-music-link','Abrir DEA NAVIDAD FM');
      description.onclick = () => radio.show();
      document.querySelector('main')?.prepend(description);
    }
    const host = landing || directory || document.querySelector('main') || footer || document.body;
    if (countdown.el.parentNode !== host) host.prepend(countdown.el,greeting);
    if (!radioButton.isConnected) countdown.el.append(radioButton);
    time(now,today);
    radio.mount(footer || document.body);
    if (!wasOn) radio.setActive(true);
    invite(today);
  }
  wasOn = on;
}
toggle.onclick = () => {
  preference = !preference;
  try { localStorage.setItem(key,preference?'on':'off'); } catch {}
  update();
};
radio = createRadio(config.stations);
radio.setActive(false);
document.querySelector('.navidad-radio').hidden = true;
countdown = clock();
radioButton = make('button','navidad-radio-shortcut','Navidad FM');
radioButton.type = 'button';
radioButton.onclick = () => radio.show();
greeting = make('aside','navidad-date',' ');
document.addEventListener('click',event=>{
  if (wasOn && event.target.closest('.dea-premium-primary[href="#/publico"]')) void radio.attempt();
},true);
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
