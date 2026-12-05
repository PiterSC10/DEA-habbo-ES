/* DEA RADIO STATION — one persistent player, persistent player with a Christmas section. */
(()=>{'use strict';
function mountRadio(){
if(document.getElementById('dea-radio'))return;
const christmasStations = [
 ['Christmas FM', 'Éxitos navideños', 'https://christmasfm.cdnstream1.com/2547_128.mp3'],
 ['Radio Santa Claus', 'Villancicos y pop', 'https://streaming.radiostreamlive.com/radiosantaclaus_devices'],
 ['Christmas FM Classics', 'Clásicos navideños', 'https://christmasfm.cdnstream1.com/2550_128.mp3'],
 ['Radio Christmas', 'Abrir reproductor oficial', null, 'https://radiochristmas.co.uk/radio/how-to-listen/']
];
const stations=[
...christmasStations,
['Colombia Lounge','Chillout · Relax','https://play10.tikast.com/proxy/collounge?mp=/stream'],
['1.FM Chillout','Lounge · Ambient','https://strmreg.1.fm/chilloutlounge_mobile_mp3'],
['FieraMix','Bachata · Merengue','https://c11.radioboss.fm:18269/stream'],
['Chilltrax','Electrónica · Chill','https://streamssl.chilltrax.com/'],
['Cadena Dial','Música española','https://playerservices.streamtheworld.com/api/livestream-redirect/CADENADIAL.mp3'],
['TRAP RADIO','Trap · Hip-hop','https://trapradio.streamingmedia.it/play'],
['Ibiza Global Radio','House · Electrónica · Ibiza','https://listenssl.ibizaglobalradio.com:8024/stream'],
['Capital London','Pop · Éxitos británicos','https://media-ssl.musicradio.com/CapitalMP3'],
['Zona Rap','Rap · Hip-hop en español','https://radio.zonarap.es/listen/zona_rap_radio/radio.mp3'],
['LOS40 Urban','Trap latino · Reguetón','https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40_URBAN.mp3'],
['Tomorrowland One World Radio','EDM · House · Festivales','https://playerservices.streamtheworld.com/api/livestream-redirect/OWR_INTERNATIONAL.mp3'],
['Radio Disney Argentina','Éxitos latinos · Argentina','https://playerservices.streamtheworld.com/api/livestream-redirect/DISNEY_ARG_BA.mp3'],
['LOS40 México','Pop latino · Éxitos','https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40_MEXICOAAC.aac'],
['EXA FM México','Hits · Música juvenil','https://playerservices.streamtheworld.com/api/livestream-redirect/XHEXA.mp3'],
['Solo Reggaetón','Reguetón · Música urbana','https://c13.radioboss.fm:18182/stream']
];
const details=[
['Irlanda','Dublín','christmasfm.com'],
['Finlandia','Laponia','radiosantaclaus.com'],
['Irlanda','Dublín','christmasfm.com'],
['Reino Unido','Amersham','radiochristmas.co.uk'],
['Colombia','Colombia','collounge.com'],
['Internacional','Global','1.fm'],
['Internacional','Global','fieramix.com'],
['Estados Unidos','EE. UU.','chilltrax.com'],
['España','España','cadenadial.com'],
['Estados Unidos','Nueva York','trap.radio'],
['España','Ibiza','ibizaglobalradio.com'],
['Reino Unido','Londres','capitalfm.com'],
['España','España','zonarap.es'],
['España','Madrid','los40.com'],
['Bélgica','Tomorrowland','tomorrowland.com'],
['Argentina','Buenos Aires','ar.radiodisney.com'],
['México','Ciudad de México','los40.com.mx'],
['México','Ciudad de México','exafm.com'],
['República Dominicana','Online','fieramix.com']
];
const firstRegular = christmasStations.length;
const number = i => i < firstRegular ? '' : String(i - firstRegular + 1).padStart(2, '0');
const stationLabel = i => number(i) ? number(i) + ' · ' + stations[i][0] : stations[i][0];
const logo=i=>'https://www.google.com/s2/favicons?domain='+encodeURIComponent(details[i][2])+'&sz=128';
const badge=i=>'<span class="dr-logo"><img src="'+logo(i)+'" alt="" loading="lazy" onerror="this.style.display=\'none\';this.parentNode.textContent=\'DEA\'"></span>';
const root=document.createElement('section');root.id='dea-radio';root.setAttribute('aria-label','DEA Radio Station');
root.innerHTML=`<aside class="dr-invite" aria-label="Disfruta de la radio DEA"><img src="/assets/dea/radio-dj-vip-20261116.png" alt="DJ estilo Habbo con auriculares y mesa de mezclas, señalando hacia el selector" width="1536" height="1024"><div><span>DEA RADIO · AMBIENTE VIP</span><strong>TU RADIO. TU ESTILO.</strong><p>Selecciona tu radio y estilo favorito, dale al play y disfruta mientras navegas por DEA.</p></div></aside><div class="dr-dock">
<div class="dr-top"><div class="dr-identity"><span class="dr-mark" data-current-logo>DEA</span><div class="dr-brand"><strong>DEA RADIO STATION</strong><small data-current-name>01 · Colombia Lounge</small></div></div><button type="button" class="dr-play" data-play aria-label="Reproducir emisora">▶</button></div>
<div class="dr-bottom"><div class="dr-select-wrap"><button type="button" class="dr-picker" data-picker aria-expanded="false" aria-controls="dr-stations">01 · Colombia Lounge <span aria-hidden="true">⌄</span></button><div class="dr-dropdown" id="dr-stations" data-dropdown hidden></div></div><button type="button" class="dr-expand" data-expand aria-label="Abrir las 19 emisoras" title="Ver 19 emisoras">19</button></div>
</div>
<div class="dr-overlay" data-overlay hidden><div class="dr-panel" role="dialog" aria-modal="true" aria-label="Emisoras de DEA Radio Station"><div class="dr-panel-head"><div><strong>DEA RADIO STATION</strong><small>Elige una de nuestras 19 emisoras</small></div><button type="button" class="dr-close" data-close aria-label="Cerrar">×</button></div><div class="dr-grid" data-grid></div><p class="dr-status" data-status role="status">Selecciona una emisora para escucharla.</p>${globalThis.DEAAdvertising?.billboard("DEA-05")||""}</div></div>`;
const app=document.getElementById('app');
function positionRadio(){
 const slot=app?.querySelector('[data-radio-slot]');
 if(slot){if(root.parentNode!==slot)slot.append(root);}
 else if(app){if(root.nextElementSibling!==app)app.before(root);}
 else if(!root.isConnected)document.body.append(root);
}
positionRadio();
if(app)new MutationObserver(positionRadio).observe(app,{childList:true});
const audio=new Audio();audio.preload='none';audio.volume=1;
let selected=firstRegular,playing=false,request=0,focusBefore=null;
const $=q=>root.querySelector(q),$$=q=>root.querySelectorAll(q);
const picker=$('[data-picker]'),dropdown=$('[data-dropdown]'),overlay=$('[data-overlay]'),status=$('[data-status]');
function addGroup(container, title) {
 const heading = document.createElement('p');
 heading.textContent = title;
 heading.style.cssText = 'grid-column:1/-1;margin:0;padding:8px 10px;color:#ffe29d;font-weight:800';
 container.append(heading);
}
const grid = $('[data-grid]');
stations.forEach((station, i) => {
 if (i === 0 || i === firstRegular) {
  const title = i === 0 ? 'Especial Navidad' : 'Emisoras DEA';
  for (const container of [dropdown, grid]) addGroup(container, title);
 }
 const [name, description, , officialPlayer] = station;
 const location = details[i];
 for (const [container, className] of [[dropdown, 'dr-option'], [grid, 'dr-tile']]) {
  const entry = document.createElement(officialPlayer ? 'a' : 'button');
  entry.className = className;
  if (officialPlayer) {
   entry.href = officialPlayer;
   entry.target = '_blank';
   entry.rel = 'noopener noreferrer';
  } else {
   entry.type = 'button';
   entry.dataset.station = String(i);
  }
  entry.innerHTML = container === dropdown
    ? badge(i) + '<span class="dr-option-text"><strong>' + stationLabel(i) + '</strong><small>' + location[0] + ' · ' + description + '</small></span>'
    : badge(i) + '<span class="dr-number">DEA ' + (number(i) || 'NAVIDAD') + '</span><strong>' + name + '</strong><small>' + location[0] + ' · ' + location[1] + '</small><small>' + description + '</small>';
  container.append(entry);
 }
});
function paint(){const label=stationLabel(selected);$('[data-current-name]').textContent=label+' · '+details[selected][0];$('[data-current-logo]').innerHTML='<img src="'+logo(selected)+'" alt="" onerror="this.style.display=\'none\';this.parentNode.textContent=\'DEA\'">';picker.firstChild.textContent=label+' ';$('[data-play]').textContent=playing?'Ⅱ':'▶';$('[data-play]').setAttribute('aria-label',playing?'Pausar emisora':'Reproducir emisora');$$('[data-station]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.station)===selected)))}
window.addEventListener('pagehide',stop);
function setDropdown(open) {
 const wasOpen = !dropdown.hidden;
 dropdown.hidden = !open;
 picker.setAttribute('aria-expanded', String(open));
 if (open) dropdown.scrollTop = 0;
 else if (wasOpen) window.dispatchEvent(new Event('dea:radio-picker-closed'));
}
function closeDropdown(){setDropdown(false)}
root.addEventListener('dea:show-christmas-stations', () => {
 setDropdown(true);
 const first = dropdown.querySelector('[data-station]');
 first?.focus({preventScroll:true});
 (first || picker).scrollIntoView({block:'nearest'});
});
let christmasEntryPlayed = false;
document.addEventListener('click', event => {
 if (christmasEntryPlayed || !document.documentElement.hasAttribute('data-dea-christmas') ||
     !event.target.closest('.dea-entry-hero .dea-premium-primary[href="#/publico"]') ||
     event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
     playing || request !== 0) return;
 christmasEntryPlayed = true;
 audio.volume = .35;
 choose(0);
}, {capture:true});
function stop(){request++;audio.pause();playing=false;paint()}
async function play(){const id=++request;const stream=stations[selected][2];if(audio.getAttribute('src')!==stream){audio.src=stream;audio.load()}status.textContent='Conectando con '+stations[selected][0]+'…';try{await audio.play();if(id!==request)return;playing=true;status.textContent='Escuchando '+stations[selected][0]}catch(e){if(id!==request)return;playing=false;status.textContent='La señal no está disponible. Prueba otra emisora.'}paint()}
function choose(i){if(!Number.isInteger(i)||i<0||i>=stations.length)return;stop();selected=i;audio.removeAttribute('src');audio.load();closeDropdown();paint();status.textContent='Seleccionada '+stations[i][0];void play()}
root.addEventListener('click',e=>{const station=e.target.closest('[data-station]');if(station){choose(Number(station.dataset.station));if(!overlay.hidden)overlay.hidden=true;return}if(e.target.closest('[data-play]')){playing?stop():void play();return}if(e.target.closest('[data-picker]')){setDropdown(dropdown.hidden);return}if(e.target.closest('[data-expand]')){closeDropdown();focusBefore=document.activeElement;overlay.hidden=false;$('[data-close]').focus();return}if(e.target.closest('[data-close]')||e.target===overlay){overlay.hidden=true;focusBefore?.focus?.()}});
document.addEventListener('click',e=>{if(!root.contains(e.target))closeDropdown()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!overlay.hidden){overlay.hidden=true;focusBefore?.focus?.()}else if(!dropdown.hidden && dropdown.contains(document.activeElement)){picker.focus()}closeDropdown()}});

audio.addEventListener('playing',()=>{playing=true;status.textContent='Escuchando '+stations[selected][0];paint()});audio.addEventListener('pause',()=>{playing=false;paint()});audio.addEventListener('error',()=>{playing=false;status.textContent='Señal no disponible. Prueba otra emisora.';paint()});paint();

}
mountRadio();
})();
