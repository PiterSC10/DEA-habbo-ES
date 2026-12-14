const DEA_WEEKLY_PAYROLL = Object.freeze({
  R1: {hours:null, pay:null},
  R2: {hours:6, pay:18},
  R3: {hours:8, pay:24},
  R4: {hours:10, pay:28},
  R5: {hours:12, pay:32},
  R6: {hours:16, pay:36},
  R7: {hours:16, pay:44},
  R8: {hours:12, pay:66},
  R9: {hours:null, pay:70},
  R10: {hours:null, pay:80}
});

/* DEA V6 · Catálogos estáticos de la web pública. No acceder a Sheets privado. */
const PLACAS_PUBLICAS=Object.freeze([{nombre:'[DEA] Guardapaga',duracion:'Un mes',precio:20,beneficio:'Recoger una nómina reservada durante 48 horas desde el horario oficial.'},{nombre:'[DEA] VIP',duracion:'Permanente',estado:'Publicada',beneficio:'Acceso permanente como visitante para entrar y salir de DEA, sin poderes, sin permiso para trabajar ni ejercer funciones de agente.'}]);
function publicNeonTabs(p){
 const r=p==='publico/jerarquia',b=p==='publico/placas';
 return `<nav class="dea-public-neon-nav" aria-label="Catálogos públicos"><a class="dea-neon-link rango${r?' selected':''}" href="#/publico/jerarquia" ${r?'aria-current="page"':''}>${I('list',true)}<span><strong>RANGOS Y ASCENSOS</strong><small>Tabla oficial R1–R10</small></span>${I('arrow')}</a><a class="dea-neon-link placas${b?' selected':''}" href="#/publico/placas" ${b?'aria-current="page"':''}>${I('spark',true)}<span><strong>PLACAS DE BENEFICIO <b class="dea-menu-new">NEW</b></strong><small>Catálogo de beneficios</small></span>${I('arrow')}</a><a class="dea-neon-link cafe" href="#/publico/cafeteria"><span aria-hidden="true">☕</span><span><strong>LA CAFETERÍA DE DEA</strong><small>Apoya a nuestra comunidad</small></span><b class="dea-cafe-open">OPEN</b></a></nav>`;
}
function catalogWindow(title,body){
 return `<section class="dea-catalog-window" aria-label="${esc(title)}"><div class="dea-catalog-window-bar"><span>${I('shield')} DEA HABBO ES · CATÁLOGO PÚBLICO</span><a href="#/publico" class="dea-window-close">${I('back')} Cerrar ventana</a></div>${body}</section>`;
}
/* Autorización acumulativa por categoría de destino; la validación real corresponde a Apps Script. */
function ascensionApprover(groupId){
 const level=Number(String(groupId).replace(/^R/,''));
 return ({1:'Supervisor+ (SUP+)',2:'Supervisor+ (SUP+)',3:'Supervisor+ (SUP+)',4:'Director+ (DIR+)',5:'Delegado+ (DELEGADO+)',6:'Secretario+ (SECRETARIO+)'}[level])||'No especificado; verificar con dirección';
}
function ascensionAuthorizationGuide(){
 const cards=[
  {name:'SUPERVISOR+',range:'Formación, agentes y Cuerpo Élite (R1–R3)',detail:'R1, R2 y R3: ascenso a cargo de Supervisor o un rango superior.',tone:'director'},
  {name:'DIRECTOR / DELEGADO+',range:'Logística (R4) y Supervisor (R5)',detail:'R4 por DIR+; R5 por DELEGADO+.',tone:'manager'},
  {name:'SECRETARIO+',range:'Director (R6)',detail:'R6 por Secretarios o superiores. Para R7–R10 el documento no determina autorizaciones específicas.',tone:'founder'}
 ];
 return `<section class="dea-ascension-permissions" aria-labelledby="dea-ascension-permissions-title"><div class="dea-ascension-permissions-head"><span class="dea-rank-chip">NORMATIVA DE ASCENSOS · NOV 2026</span><h2 id="dea-ascension-permissions-title">¿Quién puede ascender a quién?</h2><p>Normativa operativa actual. Los permisos del servidor se verifican antes de cada operación: la información pública no concede permisos automáticamente.</p></div><div class="dea-ascension-permissions-grid">${cards.map(x=>`<article class="dea-ascension-permission ${x.tone}"><span>${esc(x.name)}</span><strong>${esc(x.range)}</strong><p>${esc(x.detail)}</p></article>`).join('')}</div><p class="dea-ascension-permissions-note">R1 consta de 45 minutos de formación. R7–R10: autorizaciones no especificadas en el texto, consultar con la dirección. No se habilitan permisos técnicos por mostrar esta guía.</p></section>`;
}
function fullAscensionTable(){
 const groups=GROUPS.flatMap((g,n)=>g.ranks.length?g.ranks.map((name,i)=>({g,name,next:g.ranks[i+1]||GROUPS[n+1]?.ranks[0]||'Por definir',pending:false})):[{g,name:'Por definir',next:'Por definir',pending:true}]);
 const trs=groups.map(x=>`<tr><td><strong class="dea-rank-chip">${esc(x.g.id)}</strong><small>${esc(x.g.label)}</small></td><td><strong>${esc(x.name)}</strong><small>${esc(deaRankMission(x.g.id,x.name))}</small></td><td>${esc(x.next)}</td><td>${esc(x.g.period)}</td><td>${x.g.hours===null?'Por definir':esc(x.g.hours)+' horas'}</td><td>${x.g.pay===null?'Por definir':x.g.id==='R2'?'<strong class="dea-pay-highlight">18 c <small>CONFIRMADO</small></strong>':esc(x.g.pay)+' c'}</td><td>${ascensionApprover(x.g.id)}</td></tr>`).join('');
 const table=`<p class="dea-schedule-hint">← Desliza horizontalmente para ver todas las columnas →</p><div class="dea-table-scroll" role="region" tabindex="0" aria-label="Tabla de ascensos R1 a R10"><table class="dea-rank-table"><caption>Tabla de ascensos y nóminas de DEA HABBO ES</caption><thead><tr><th>Categoría</th><th>Rango interno</th><th>Siguiente ascenso</th><th>Tiempo de ascenso</th><th>Horas semanales</th><th>Nómina semanal</th><th>Quién puede autorizar</th></tr></thead><tbody>${trs}</tbody></table></div>`;
 const tariff=`<section class="dea-tariff-info"><h2>Ingreso gratuito o compra presencial de rango</h2><p>La formación e ingreso ordinarios son gratuitos. Para compras hay que hablar con Founders o CEO; precios por misión: R4 5 c, R5 10 c y R6 20 c; las compras requieren aprobación y no se permite comprar desde la web.</p><div class="dea-tariff-grid">${[['Logística','R4','20'],['Supervisor','R5','40'],['Director','R6','160'],['Delegado','R7','500']].map(([title,cat,price])=>`<article class="dea-tariff"><small>${cat}</small><strong>${title}</strong><b>${price} c</b><small>Precio de rango · Solo presencial</small></article>`).join('')}</div></section>`;
 return catalogWindow('Rangos y ascensos',head('ESCALAFÓN DEA','Tabla completa de rangos y ascensos','Incluye el escalafón oficial completo R1–R10, con sus rangos internos. Los plazos y nóminas no definidos se mantienen pendientes.')+table+`<p class="dea-catalog-warning">R1 consta de tres etapas de 15 minutos (45 minutos en total). Los ascensos desde R2 no son automáticos: requieren plazo, comprobación de presencia en Habbo y autorización de Directores, Managers o Founders según el rango de destino.</p>`+tariff+ascensionAuthorizationGuide());
}
function publicPlaqueImage(item){
 const url=String(item?.imagenUrl||'');
 const safe=/^https:\/\/[^"' <>\s]+\.(png|jpg|jpeg|webp)$/i.test(url)||/^\.\/[a-z0-9._-]+\.(png|jpg|jpeg|webp)$/i.test(url);
 return `<img src="${esc(safe?url:'./logo-dea-es.png')}" loading="lazy" alt="${safe?'Logo oficial de '+esc(item.nombre):'Emblema DEA provisional, placa sin logo definido'}">`;
}
const DEA_PUBLIC_PLAQUES=[
 {image:'anticheck',title:'AntiCheck',price:50,benefit:'Mantiene tu tiempo activo sin tener que verificarlo periódicamente.'},
 {image:'comeback-pass-original',title:'ComebackPASS',price:30,benefit:'Te permite reincorporarte al puesto que tenías después de una ausencia prolongada, siempre y cuando conserves las placas.'},
 {image:'exclusive-benefits',title:'Exclusive Benefits [EB]',price:30,benefit:'Reúne Chat Privilege [CP] y Free Outfit [FO]: usa chat de color, mayúsculas y el look que quieras.'},
 {image:'beneficio-gold',title:'Beneficio Gold',price:100,benefit:'Usa ropa y chat libres; incluye PS, HS, RN y BD. La reducción RN disminuye un 50 % las horas ordinarias de nómina y reduce de 2 horas a 1 hora y 30 minutos el tiempo extra exigido para cobrar la bonificación de 3 c, donde proceda.'},
 {image:'reduccion-nomina',title:'Reducción de Nómina [RN]',price:40,benefit:'Reducción de Tiempo: reduce un 50 % las horas ordinarias para cobrar la nómina. También baja de 2 horas a 1 hora y 30 minutos la exigencia para conseguir la bonificación de 3 c por paga, si el rango tiene derecho a ella.'},
 {image:'payment-security',title:'Payment Security [PS]',price:20,benefit:'Guardapaga: si cumples los requisitos, puedes reservar tu nómina del miércoles y recogerla hasta 48 horas después del inicio de la paga.'},
 {image:'fast-pay',title:'Fast Pay [FP]',price:30,benefit:'Accede a una fila preferente para cobrar la nómina.'},
 {image:'beneficio-vip',title:'VIP',price:35,permanent:true,benefit:'Entra y sal de la sala DEA como visitante, sin rango, sin trabajar y sin permisos de gestión.'}
];
function publicPlaques(){
 const cards=DEA_PUBLIC_PLAQUES.map(({image,title,price,permanent,benefit})=>{return `<article class="dea-plaque-card">
 <div class="dea-plaque-image">${image==='anticheck'?'<img class="dea-plaque-emblem" src="/assets/dea/insignias/anticheck.svg" width="120" height="120" alt="Insignia AntiCheck" loading="lazy">':image==='comeback-pass-original'?'<span class="dea-comeback-emblem" role="img" aria-label="Insignia ComebackPASS"></span>':`<img class="dea-plaque-emblem" src="/assets/dea/insignias/${image}.png" width="120" height="120" alt="Insignia ${title}" loading="lazy">`}</div>
 <div class="dea-plaque-details"><h3>[DEA] ${title}${permanent?' <span class="dea-rank-code dea-rank-code-benefit">BENEFICIO · SIN RANGO</span>':''}</h3>
 <strong class="dea-plaque-price">${price} créditos</strong>
 <p>Precio en sala</p>
 <p><b>Duración:</b> ${permanent?'permanente':'un mes desde la compra'}.</p>
 <p><b>Beneficio:</b> ${benefit}</p></div></article>`}).join('');
 return catalogWindow('Placas de beneficio',head('CATÁLOGO DEA','Placas de beneficio','Consulta el precio, la duración y el beneficio de cada placa.')+`<figure class="dea-badges-banner"><img src="/assets/dea/insignias/banderines-original.png" width="543" height="351" alt="Banderines de las placas de beneficio de DEA" loading="lazy"><figcaption>Placas DEA · Precios oficiales en sala</figcaption></figure><div class="dea-plaque-grid">${cards}</div><section class="dea-tariff-info"><h2>Compra y registro</h2><p>La compra y la entrega se hacen en Habbo con un Founder. Si ya tienes expediente, la compra se registra allí: no te registres de nuevo. No se realizan pagos desde esta web.</p></section>`);
}
/* Horarios de cada jornada: Europe/Madrid es la referencia oficial. */
const DEA_PAYROLL_ZONES=[['🇪🇸','España · península','Europe/Madrid'],['🇪🇸','España · Canarias','Atlantic/Canary'],['🇦🇷','Argentina · Buenos Aires','America/Argentina/Buenos_Aires'],['🇲🇽','México · Ciudad de México','America/Mexico_City'],['🇲🇽','México · Cancún','America/Cancun'],['🇲🇽','México · Tijuana','America/Tijuana'],['🇨🇴','Colombia · Bogotá','America/Bogota'],['🇪🇨','Ecuador · Quito','America/Guayaquil'],['🇪🇨','Ecuador · Galápagos','Pacific/Galapagos'],['🇩🇴','República Dominicana','America/Santo_Domingo'],['🇵🇷','Puerto Rico','America/Puerto_Rico'],['🇨🇱','Chile · Santiago','America/Santiago'],['🇨🇱','Chile · Punta Arenas','America/Punta_Arenas'],['🇨🇱','Chile · Isla de Pascua','Pacific/Easter'],['🇺🇾','Uruguay · Montevideo','America/Montevideo'],['🇵🇪','Perú · Lima','America/Lima'],['🇻🇪','Venezuela · Caracas','America/Caracas'],['🇧🇴','Bolivia · La Paz','America/La_Paz'],['🇵🇾','Paraguay · Asunción','America/Asuncion'],['🇵🇦','Panamá','America/Panama'],['🇨🇷','Costa Rica','America/Costa_Rica'],['🇳🇮','Nicaragua','America/Managua'],['🇭🇳','Honduras','America/Tegucigalpa'],['🇸🇻','El Salvador','America/El_Salvador'],['🇬🇹','Guatemala','America/Guatemala'],['🇨🇺','Cuba · La Habana','America/Havana'],['🇬🇶','Guinea Ecuatorial · Malabo','Africa/Malabo'],['🇧🇷','Brasil · Brasilia','America/Sao_Paulo']];
function deaPayrollParts(date,zone){return Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));}
// La jornada se identifica por el miércoles americano, incluso al pasar a jueves en Madrid.
function deaPayrollInstant(day){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))throw Error('Fecha inválida');
 return new Date(day+'T23:00:00Z');
}
function deaPayrollNext(weekday,now=new Date()){
 const d=new Date(now);
 d.setUTCDate(d.getUTCDate()+(weekday-d.getUTCDay()+7)%7);
 return d.toISOString().slice(0,10);
}
// IANA tzdb 2026f: Cuba mantiene UTC-4 del 1-11-2026 al cambio del 7-11-2027.
function deaPayrollZoneFor(zone,instant){return zone==='America/Havana'&&instant.getTime()>=Date.parse('2026-11-01T05:00:00Z')&&instant.getTime()<Date.parse('2027-11-07T05:00:00Z')?'Etc/GMT+4':zone;}
function deaPayrollTimes(day){const instant=deaPayrollInstant(day);return DEA_PAYROLL_ZONES.map(([flag,country,zone])=>({flag,country,zone,time:new Intl.DateTimeFormat('es-ES',{timeZone:deaPayrollZoneFor(zone,instant),hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(instant),date:new Intl.DateTimeFormat('es-ES',{timeZone:deaPayrollZoneFor(zone,instant),weekday:'long'}).format(instant)}));}
const DEA_PAYROLL_PLACES=[
 ['es','Madrid',-3.70,40.42,0,0],['es','Las Palmas',-15.43,28.12,0,0],['ar','Buenos Aires',-58.38,-34.60,3,3],['mx','Ciudad de México',-99.13,19.43,-3,-5],['mx','Cancún',-86.85,21.16,0,-7],['mx','Tijuana',-117.04,32.51,0,0],['co','Bogotá',-74.07,4.71,0,8],['ec','Quito',-78.47,-0.18,-5,-1],['ec','Puerto Baquerizo Moreno',-89.61,-0.90,-5,4],['do','Santo Domingo',-69.93,18.49,-1,-7],['pr','San Juan',-66.11,18.47,4,-2],['cl','Santiago',-70.67,-33.45,-6,0],['cl','Punta Arenas',-70.91,-53.16,0,-3],['cl','Hanga Roa',-109.43,-27.15,0,0],['uy','Montevideo',-56.16,-34.90,9,-2],['pe','Lima',-77.04,-12.05,-9,6],['ve','Caracas',-66.90,10.48,6,1],['bo','La Paz',-68.12,-16.49,-3,0],['py','Asunción',-57.58,-25.26,4,1],['pa','Ciudad de Panamá',-79.52,8.98,7,8],['cr','San José',-84.09,9.93,-2,13],['ni','Managua',-86.25,12.14,3,7],['hn','Tegucigalpa',-87.21,14.07,0,2],['sv','San Salvador',-89.19,13.69,-6,9],['gt','Ciudad de Guatemala',-90.51,14.63,-7,4],['cu','La Habana',-82.37,23.11,1,-4],['gq','Malabo',8.78,3.75,0,0],['br','Brasilia',-47.88,-15.79,4,-2]
];
function deaPayrollEscape(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function deaPayrollFlag(code){return '<img class="pay-flag" src="/assets/dea/payroll/'+code+'.webp" alt="" width="28" height="21" loading="lazy">';}
function deaPayrollRows(day){return deaPayrollTimes(day).map((r,i)=>{const [code,city,lon,lat,dx,dy]=DEA_PAYROLL_PLACES[i];const x=(lon+125)/150*100,y=(50-lat)/108*100;return {...r,code,city,x,y,px:x+dx,py:y+dy};});}
function deaPayrollScheduleHtml(weekday,day){
 const esc=deaPayrollEscape,wed=deaPayrollNext(3);day=day||wed;const rows=deaPayrollRows(day),groups=new Map();for(const r of rows){const key=r.time+'|'+r.date;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
 const start=deaPayrollInstant(day), madrid=rows[0];
 const clock=offset=>new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(start.getTime()+offset*60000));
 const dateLabel=new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'Europe/Madrid'}).format(start);
 const pins=rows.map((r,i)=>'<button type="button" class="pay-map-pin" data-payroll-place="'+i+'" style="left:'+r.px.toFixed(2)+'%;top:'+r.py.toFixed(2)+'%" aria-label="'+esc(r.country+', '+r.city+', '+r.date+' '+r.time)+'" aria-pressed="false">'+deaPayrollFlag(r.code)+'<span class="pay-pin-tooltip">'+esc(r.city)+' · '+esc(r.country)+' · '+esc(r.date)+'<b>'+r.time+'</b></span></button>').join('');
 const lines=rows.map(r=>'<line x1="'+r.x+'" y1="'+r.y+'" x2="'+r.px+'" y2="'+r.py+'"/><circle cx="'+r.x+'" cy="'+r.y+'" r=".35"/>').join('');
 const cards=[...groups.values()].sort((a,b)=>Number(a[0].date!==rows[3].date)-Number(b[0].date!==rows[3].date)||a[0].time.localeCompare(b[0].time)).map(list=>'<article class="pay-time-card"><header><strong>'+list[0].time+'</strong><span>'+esc(list[0].date)+'</span></header><div class="pay-country-chips">'+list.map(r=>{const i=rows.indexOf(r);return '<button type="button" data-payroll-place="'+i+'" aria-label="'+esc(r.country+', '+r.city+', '+r.date+' '+r.time)+'" aria-pressed="false">'+deaPayrollFlag(r.code)+'<span>'+esc(r.country)+'</span></button>';}).join('')+'</div></article>').join('');
 return '<section class="dea-payroll-schedule pay-visual" data-payroll-date="'+day+'"><header class="pay-hero"><div><span class="pay-kicker">UNA PAGA SEMANAL</span><h2>Tu paga, en tu hora.</h2><p>Jueves · España peninsular</p></div><div class="pay-official-clock">'+deaPayrollFlag('es')+'<strong>'+madrid.time+'</strong><span>HORA OFICIAL DEA</span></div></header><div class="pay-day-picker" aria-label="Próxima nómina">'+[[wed,'Miércoles']].map(([d,label])=>'<button type="button" data-payroll-day="'+d+'" aria-pressed="'+(d===day)+'"><span>'+label+'</span><b>'+new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'short',timeZone:'UTC'}).format(deaPayrollInstant(d))+'</b></button>').join('')+'</div><div class="pay-date-caption">En España peninsular, '+esc(dateLabel)+' de '+madrid.time+' a '+clock(60)+'. Dispones de una hora para recoger la paga.</div><div class="pay-world-layout"><section class="pay-map-card" aria-label="Mapa interactivo de horarios"><div class="pay-section-heading"><h3>DEA conecta continentes</h3><p>Pasa el ratón, usa el teclado o toca una bandera. En móvil puedes deslizar el mapa.</p></div><div class="pay-map-scroll" tabindex="0" role="region" aria-label="Mapa desplazable de ciudades y horarios"><div class="pay-map-canvas"><img class="pay-land" src="/assets/dea/payroll/map.svg" alt="Mapa geográfico de América, España y África occidental" width="900" height="648"><svg class="pay-map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+pins+'</div></div><div class="pay-selected" role="status" aria-live="polite">'+deaPayrollFlag('es')+'<div><strong>Madrid · España peninsular</strong><span>'+esc(dateLabel)+' · hora local de nómina</span></div><b>'+madrid.time+'</b></div><small class="pay-map-source">Mapa: Natural Earth · Banderas: flag-icons. Las guías separan los puntos de ciudades cercanas.</small></section><section class="pay-groups" aria-label="Países agrupados por hora local"><div class="pay-section-heading"><h3>Misma hora, misma paga</h3><p>Encuentra tu bandera y consulta tu horario.</p></div>'+cards+'</section></div><div class="pay-reminders"><article><span class="pay-kicker">CIERRE DE HORAS</span><strong>'+clock(-30)+' <small>'+(clock(-30)>madrid.time?'miércoles':'jueves')+' · España peninsular</small></strong><p>30 minutos antes de la paga. Antes de salir, avisa a un rango superior para que registre tu tiempo.</p></article><article><span class="pay-kicker">GUARDAPAGA · PS</span><strong>48 h <small>para recogerla</small></strong><p>Placa de 20 créditos, con duración de un mes. Cumple las horas y solicita la reserva a un Founder.</p></article></div></section>';
}
