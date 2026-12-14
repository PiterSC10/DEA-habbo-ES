import { guides } from './universo-habbo/editorial.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const src=await readFile(new URL('./app.js',import.meta.url),'utf8');
const catalogs=await readFile(new URL('./catalogo-publico.js',import.meta.url),'utf8');
const experience=await readFile(new URL('./dea-experience.js',import.meta.url),'utf8');
const css=await readFile(new URL('./styles.css',import.meta.url),'utf8');
const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
function page(route,unlocked=true,joinUnlocked=true,accessEnabled=true){
 const root={innerHTML:'',addEventListener(){},querySelector(){return null}};
 const location={hash:'#/inicio'};
 const document={addEventListener(){},getElementById(){return root},title:''};
 const window={addEventListener(){}};
 const sessionStorage={getItem(key){if(key==='dea_join_unlocked_v1')return joinUnlocked?'yes':null;return unlocked?'yes':null},setItem(){},removeItem(){}};
 const configured=accessEnabled?src.replace('const DEA_ENTRY_ACCESS_ENABLED=false','const DEA_ENTRY_ACCESS_ENABLED=true'):src;
 const runtime=unlocked?configured:configured.replace('const PUBLIC_SITE_LIVE=true','const PUBLIC_SITE_LIVE=false');
 const app=runInNewContext(catalogs+'\n'+experience+'\n'+runtime+'\n({render})',{document,location,window,sessionStorage});
 location.hash='#/'+route;app.render();return root.innerHTML;
}
test('Portada original del águila, tres opciones y Cafetería conservada',()=>{
 const h=page('inicio');
 for(const name of ['ACCESO VIP','ÚNETE A DEA','WEB PÚBLICA'])assert.match(h,new RegExp(name));
 assert.match(h,/class="shell-home"/);
 assert.match(h,/class="choice public"/);
 assert.match(h,/class="choice join"/);
 assert.match(h,/class="choice vip"/);
 assert.doesNotMatch(h,/class="side/);
 assert.match(h,/aguila-dea-original\.jpg/);
 assert.match(h,/dea-cafe-teaser dea-cafe-banner/);
 assert.match(h,/href="\/cafeteria"/);
 assert.match(h,/buymeacoffee|Buy Me a Coffee/i);
});
test('Código DEA2026 se solicita solo para nuevos agentes, no para VIP ni expediente',()=>{
 for(const path of ['publico/ingreso','unete','identificacion/alta']){
  const h=page(path,true,false);
  assert.match(h,/data-dea-join-code/);
  assert.match(h,/Código de acceso DEA/);
  assert.doesNotMatch(h,/discord-login-button/);
  assert.doesNotMatch(h,/value="DEA2026"/);
 }
 for(const path of ['vip','identificacion/vip','ficha','identificacion/agente','publico','publico/jerarquia','inicio']){
  assert.doesNotMatch(page(path,true,false),/data-dea-join-code/,path);
 }
 assert.match(page('identificacion/alta',true,true),/discord-login-button/);
 assert.doesNotMatch(page('identificacion/alta',true,true),/data-dea-join-code/);
 assert.match(src,/DEA_JOIN_ENTRY_CODE='DEA2026'/);
 assert.match(css,/\.dea-code-gate/);
});
test('Opción 6: vaso DEA en todas las pestañas de La Cafetería',async()=>{
 const home=page('inicio');
 const pub=page('publico');
 const cafeHtml=await readFile(new URL('./cafeteria/index.html',import.meta.url),'utf8');
 const icon=await readFile(new URL('./cafe-vaso-dea.svg',import.meta.url),'utf8');
 const build=await readFile(new URL('./build.mjs',import.meta.url),'utf8');
 for(const screen of [home,pub,cafeHtml]){
  assert.ok(screen.includes('class="dea-cafe-icon" src="/cafe-vaso-dea.svg"'));
  assert.match(screen,/OPEN/);
 }
 assert.match(home,/dea-cafe-teaser dea-cafe-banner/);
 assert.ok(!home.includes('<span aria-hidden="true">☕</span>'));
 assert.ok(icon.includes('<svg'));
 assert.match(icon,/vaso de café/i);
 assert.ok(icon.includes('>DEA</text>'));
 const cafeCss=await readFile(new URL('./cafeteria.css',import.meta.url),'utf8');
 assert.ok(cafeCss.includes('.dea-cafe-sign>.dea-cafe-icon'));
 assert.ok(build.includes("'cafe-vaso-dea.svg'"));
});
test('Cafetería restaurada en Web Pública y NEW verde en Equipo DEA',()=>{
 const home=page('inicio');
 const pub=page('publico');
 const cafe=page('publico/cafeteria');
 const team=page('publico/founders');
 const vip=page('vip');
 assert.match(home,/dea-cafe-teaser dea-cafe-banner/);
 assert.match(home,/dea-cafe-sign/);
 assert.match(pub,/dea-cafe-public-tab/);
 assert.match(pub,/href="\/cafeteria"/);
 assert.match(pub,/dea-public-cafe-feature/);
 assert.match(pub,/cafe-hero\.svg/);
 assert.match(pub,/Apóyanos en Buy Me a Coffee/);
 assert.match(pub,/href="#\/publico\/cafeteria"/);
 for(const slug of ['founders','cafeteria']){
  const tile=pub.match(new RegExp('<a class="dea-public-quick-link"[^>]*href="#/publico/'+slug+'"[^>]*>[\\s\\S]*?<\\/a>'));
  assert.ok(tile,slug+' no está en los accesos públicos');
  assert.match(tile[0],/dea-menu-new">NEW<\/small>/);
  const side=pub.match(new RegExp('<a href="#/publico/'+slug+'"[^>]*class="side-item[^"]*"[\\s\\S]*?<\\/a>'));
  assert.ok(side,slug+' no está en el menú lateral');
  assert.match(side[0],/dea-menu-new">NEW<\/small>/);
 }
 assert.match(cafe,/cafe-public-premium/);
 assert.match(team,/Equipo DEA/);
 assert.doesNotMatch(vip,/dea-cafe-public-tab/);
 assert.match(css,/\.dea-public-cafe-feature/);
 assert.match(css,/\.dea-cafe-public-tab/);
 assert.match(css,/\.dea-menu-new\{[^}]*#44ff9a/);
});
test('Siete páginas públicas sin errores de renderizado',()=>{
 for(const p of ['publico','publico/agencia','publico/jerarquia','publico/departamentos','publico/founders','publico/ingreso','publico/normativa'])
  assert.ok(page(p).length>1000,p);
});
test('Los accesos VIP y agente llegan a la identificación de su área',()=>{
 assert.match(page('vip'),/href="#\/identificacion\/vip"/);
 assert.match(page('ficha'),/href="#\/identificacion\/agente"/);
 assert.match(page('inicio'),/href="#\/publico\/ingreso"/);
 for(const p of ['unete','identificacion/vip','identificacion/alta','identificacion/agente']){
  assert.match(page(p),/https:\/\/script\.google\.com\/macros\/s\/[^" ]+\/exec/);
 }
});
test('No se publica lógica anterior de Cloudflare ni demo',()=>{
 assert.doesNotMatch(src,/Cloudflare|wrangler|\/api\/|\/auth\/login|demo\.agents|ASCENSO_DEMO|NOMINA_DEMO/);
});
test('Jerarquía R1-R10 visible y nombres oficiales',()=>{
 const h=page('publico/jerarquia');
 for(let i=1;i<=10;i++)assert.ok(h.includes('class="dea-rank-chip">R'+i+'</strong>'),'R'+i);
 assert.match(h,/Agente de Enlace/);
 assert.match(h,/Jefe de Dirección/);
});
test('Imágenes originales y estilos en la distribución pública',async()=>{
 for(const f of ['styles.css','aguila-dea-original.jpg','logo-dea-es.png','og-dea-premium-20261114.jpg','icon-192.png','icon-512.png'])
  await access(new URL('./'+f,import.meta.url));
 assert.match(css,/\.shell-home/);
 assert.match(html,/\.\/styles\.css/);
 assert.match(html,/https:\/\/agenciaoficialdea\.es\/og-dea-portada-20261123\.jpg/);
});

test('Acceso de agentes conserva Habbo separado de Discord y ningún acceso VIP',()=>{
 const join=page('unete');
 assert.match(join,/45 minutos de formación/);
 assert.match(join,/Discord/);
 assert.match(join,/ENTRAR DIRECTAMENTE CON DISCORD/);
 assert.doesNotMatch(join,/discord_email|discord_username/);
 const nav=join.match(/<nav class="side-scroll"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
 assert.ok(nav);
 assert.match(nav,/Acceso de agentes/);
 assert.match(nav,/Mi expediente/);
 assert.doesNotMatch(nav,/Acceso VIP|identificacion\/vip|CENTRO VIP/);
});
test('El área de Founders está separada y no anuncia registro ni fichas de agentes',()=>{
 for(const path of ['vip','identificacion/vip','vip/solicitudes']){
  const view=page(path), nav=view.match(/<nav class="side-scroll"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  assert.ok(nav,path);
  assert.match(nav,/Acceso VIP/);
  assert.doesNotMatch(nav,/Ingreso R2|Acceso de agentes|Expediente personal|Mi expediente|identificacion\/alta|identificacion\/agente/);
 }
});
test('Identificación usa el OAuth real sin formularios de correo incompatibles',()=>{
 const vip=page('vip');assert.match(vip,/href="#\/identificacion\/vip"/);
 for(const path of ['identificacion/vip','identificacion/alta','identificacion/agente']){
  const gate=page(path);assert.match(gate,/ENTRAR DIRECTAMENTE CON DISCORD/);
  assert.match(gate,/https:\/\/script\.google\.com/);
  assert.doesNotMatch(gate,/discord_username|discord_email|method="post"|type="password"/);
 }
});
test('VIP, registro y expediente requieren validación en Apps Script',()=>{
 assert.match(page('unete'),/ENTRAR DIRECTAMENTE CON DISCORD/);
 assert.match(page('ficha'),/href="#\/identificacion\/agente"/);
 for(const route of ['identificacion/vip','identificacion/alta','identificacion/agente']){
  const html=page(route);
  assert.match(html,/https:\/\/script\.google\.com\/macros\/s\/[^" ]+\/exec/);
  assert.doesNotMatch(html,/access_token=|DISCORD_CLIENT_SECRET|data-action="grant-vip"/);
 }
});


test('Tres entradas originales separan público, nuevo R2 y miembros con rango',()=>{
 const h=page('inicio');
 assert.match(h,/href="#\/publico" class="choice public"/);
 assert.match(h,/href="#\/publico\/ingreso" class="choice join"/);
 assert.match(h,/href="#\/vip" class="choice vip"/);
 assert.match(h,/SOLO NUEVOS AGENTES/);
 assert.match(h,/YA TIENES RANGO/);
 assert.match(h,/ACCESO VIP/);
 assert.doesNotMatch(h,/FOUNDER VIP/);
 assert.match(page('identificacion/alta'),/IR A ACCESO VIP/);
});
test('Colores y neón de cada acceso, estados accesibles y respeto al movimiento reducido',()=>{
 for(const sel of ['.choice.vip{--choice-accent:', '.choice.join{--choice-accent:', '.choice.public{--choice-accent:', '.choice:hover,.choice:focus-visible', '.choice:active', '.app-layout .side-item:hover', '@media(prefers-reduced-motion:reduce)']){
  assert.ok(css.includes(sel),sel);
 }
 assert.match(css,/\.choice\.vip\{--choice-accent:#f4cb78/);
 assert.match(css,/\.choice\.join\{--choice-accent:#6edbff/);
 assert.match(css,/\.choice\.public\{--choice-accent:#7ce5c0/);
});
test('La navegación no mezcla un Founder con las fichas de los agentes',()=>{
 const vip=page('identificacion/vip');
 const agent=page('identificacion/alta');
 const menu=v=>v.match(/<nav class="side-scroll"[^>]*>([\s\S]*?)<\/nav>/)?.[1]||'';
 assert.match(menu(vip),/Acceso VIP/);
 assert.doesNotMatch(menu(vip),/Acceso de agentes|Mi expediente/);
 assert.match(menu(agent),/Acceso de agentes/);
 assert.match(menu(agent),/Mi expediente/);
 assert.doesNotMatch(menu(agent),/Acceso VIP|Acceso seguro/);
});

test('Antes de iniciar sesión sólo aparece el escudo, águila y formulario de preinauguración',()=>{
 for(const route of ['inicio','vip','identificacion/vip','identificacion/alta','publico/jerarquia']){
  const screen=page(route,false);
  assert.match(screen,/PREINAUGURACIÓN/);
  assert.match(screen,/logo-dea-es\.png/);
  assert.match(screen,/aguila-dea-original\.jpg/);
  assert.match(screen,/data-preview-login/);
  assert.match(screen,/type="password"/);
  assert.doesNotMatch(screen,/class="choice (?:vip|join|public)"/);
  assert.doesNotMatch(screen,/Centro de Control DEA|discord_username|discord_email/);
 }
});
test('Portada inicial visible, navegación y acceso a web pública',()=>{
 const home=page('inicio',true);
 assert.match(home,/shell-home/);
 assert.match(home,/ACCESO VIP/);
 assert.match(home,/href="#\/publico"/);
 assert.match(page('publico'),/Departamento Especial de Agentes/);
 assert.match(page('identificacion/vip',true),/Identificación VIP/);
 assert.match(page('identificacion/alta',true),/Identificación de agentes/);
 assert.match(page('publico/jerarquia',true),/Rangos y ascensos/);
});
test('La contraseña no figura en claro en JavaScript y la puerta no suplanta Discord',()=>{
 assert.match(src,/PREVIEW_DIGEST='[a-f0-9]{64}'/);
 assert.doesNotMatch(src,/DEA-vc2pCQJ6P85lp3eqhKGRRMENKdu_YA/);
 assert.match(src,/PREVIEW_SESSION_KEY/);
 assert.match(src,/crypto\.subtle\.digest/);
 assert.match(src,/Discord se comprueban después/);
});


test('Pie 2026 visible con Powered by enlazado y sin firma personal ni frase de Founders',()=>{
 for(const p of ['inicio','vip','identificacion/vip','identificacion/alta','identificacion/agente','unete','ficha','publico','publico/agencia','publico/jerarquia','publico/placas','publico/departamentos','publico/founders','publico/ingreso','publico/normativa']){
  const screen=page(p,true);
  assert.match(screen,/© 2026 Agencia Oficial DEA/);
  assert.match(screen,/Powered by <a href="https:\/\/yourdesigngpt\.es\/"/);
  assert.doesNotMatch(screen,/YourDesignGPT<\/a>[^<]*<span[^>]*>·<\/span> 10PEDRO/);
  assert.doesNotMatch(screen,/dea-credit-founders|Agencia Oficial DEA es un proyecto de sus cuatro Founders/);
  assert.match(screen,/No afiliada, patrocinada ni respaldada por Habbo ni Sulake/);
 }
});
test('En la pantalla de contraseña NO aparecen créditos, Founders ni pie editorial',()=>{
 for(const p of ['inicio','vip','identificacion/vip','identificacion/alta','publico/jerarquia']){
  const gate=page(p,false);
  assert.match(gate,/Agencia Oficial DEA · Preinauguración/);
  assert.doesNotMatch(gate,/© 2026|YourDesignGPT|10PEDRO|KietsyAndrea|lesslie\.ar|XPE_34|No afiliada/);
 }
});
test('Los cuatro lanzadores Founder conservan créditos sin firma personal ni frase de Founders',async()=>{
 for(const slug of ['10pedro','kietsyandrea','lesslie-ar','xpe-34']){
  const launcher=await readFile(new URL('./founder-'+slug+'.html',import.meta.url),'utf8');
  const footer=launcher.match(/<footer class="dea-founder-footer">([\s\S]*?)<\/footer>/)?.[1];
  assert.ok(footer,'Falta pie en '+slug);
  assert.match(footer,/© 2026 Agencia Oficial DEA/);
  assert.match(footer,/href="https:\/\/yourdesigngpt\.es\/"/);
  assert.doesNotMatch(footer,/<a[^>]+>10PEDRO<\/a>/);
  assert.doesNotMatch(footer,/10PEDRO|KietsyAndrea|lesslie\.ar|XPE_34|dea-credit-founders/);
  assert.match(footer,/Habbo ni Sulake/);
 }
});

test('SEO del dominio propio: canónica .es y fichas sociales sin datos personales',async()=>{
 assert.match(html,/<link rel="canonical" href="https:\/\/agenciaoficialdea\.es\/"/);
 assert.match(html,/<meta property="og:url" content="https:\/\/agenciaoficialdea\.es\/"/);
 assert.match(html,/<meta property="og:image" content="https:\/\/agenciaoficialdea\.es\/og-dea-portada-20261123\.jpg"/);
 assert.match(html,/<meta name="twitter:image" content="https:\/\/agenciaoficialdea\.es\/og-dea-portada-20261123\.jpg"/);
 assert.match(html,/<meta property="og:locale" content="es_ES"/);
 assert.doesNotMatch(html,/pitersc10\.github\.io|YourDesignGPT|10PEDRO/);
 const match=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
 assert.ok(match,'JSON-LD existente');
 const ld=JSON.parse(match[1]);
 assert.equal(ld['@type'],'WebSite');
 assert.equal(ld.url,'https://agenciaoficialdea.es/');
 assert.equal(ld.name,'Agencia Oficial DEA');
});

test('Apertura SEO pública y miniapps privadas siempre noindex',async()=>{
 const vercel=JSON.parse(await readFile(new URL('./vercel.json',import.meta.url),'utf8'));
 const global=vercel.headers.find(h=>h.source==='/(.*)');
 assert.ok(global);
 assert.ok(!global.headers.some(h=>h.key==='X-Robots-Tag'),'Nunca noindex global');
 assert.ok(html.includes('content="index,follow,max-image-preview:large,max-snippet:-1"'));
 const privateFiles=['founder-10pedro.html','founder-kietsyandrea.html','founder-lesslie-ar.html','founder-xpe-34.html','directores-deawebapp.html','managers-deawebapp.html'];
 for(const f of privateFiles){
  const entry=vercel.headers.find(x=>x.source==='/'+f);
  assert.ok(entry&&entry.headers.some(h=>h.key==='X-Robots-Tag'&&h.value.includes('noindex')),f);
  const privateHtml=await readFile(new URL('./'+f,import.meta.url),'utf8');
  assert.ok(privateHtml.includes('noindex,nofollow,noarchive,nosnippet'),f);
 }
 const crawler=await readFile(new URL('./robots.txt',import.meta.url),'utf8');
 assert.ok(crawler.includes('User-agent: *'));
 assert.ok(crawler.includes('Sitemap: https://agenciaoficialdea.es/sitemap.xml'));
 assert.ok(src.includes('const PUBLIC_SITE_LIVE=true'));
 assert.ok(page('inicio',true).includes('shell-home'));
 assert.ok(page('publico/jerarquia',true).includes('dea-catalog-window'));
 assert.ok(!page('inicio',true).includes('data-preview-login'));
});


test('Metadatos principales SEO claros, marca y fallback HTML indexable',()=>{
 assert.ok(html.includes('<title>Agencia Oficial DEA | Comunidad Habbo ES</title>'));
 assert.match(html,/<meta property="og:site_name" content="Agencia Oficial DEA">/);
 assert.match(html,/favicon-48\.png/);
 assert.match(html,/"@type":"WebSite"/);
 assert.match(html,/dea-seo-fallback/);
 assert.match(html,/href="#\/publico">ENTRAR EN LA WEB/);
 const schema=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
 assert.equal(schema.length,3);
 for(const item of schema)assert.equal(JSON.parse(item[1])['@context'],'https://schema.org');
});

test('SEO: títulos propios por sección y sin renunciar al bloqueo de la portada',()=>{
 assert.match(src,/const PAGE_SEO=/);
 for(const item of ['publico/agencia','publico/jerarquia','publico/ingreso','publico/normativa']){
  assert.ok(src.includes("'"+item+"'"),item);
 }
 assert.match(src,/document\.title='Preinauguración \| Agencia Oficial DEA'/);
 assert.match(page('inicio',false),/PREINAUGURACIÓN/);
 assert.match(page('inicio',true),/class="shell-home"/);
});

test('Neones en secciones interiores; el inicio público prioriza acceso y agencia',()=>{
 const h=page('publico');
 assert.equal(h.split('class="dea-neon-link ').length-1,0);
 for(const p of ['publico/jerarquia','publico/placas','publico/cafeteria'])assert.ok(page('publico/jerarquia').includes('href="#/'+p+'"'));
 assert.ok(!page('inicio').includes('dea-public-neon-nav'));
 assert.ok(!page('vip').includes('dea-public-neon-nav'));
 assert.ok(page('publico/jerarquia').includes('dea-public-neon-nav'));
});
test('Cabecera de la tabla de rangos: Tiempo de ascenso',()=>{
 const table=page('publico/jerarquia');
 assert.match(table,/<th>Tiempo de ascenso<\/th>/);
 assert.doesNotMatch(table,/<th>Plazo mínimo<\/th>/);
});

test('Tabla completa: 80 rangos internos oficiales R1–R10',()=>{
 const h=page('publico/jerarquia');
 const table=h.match(/<table class="dea-rank-table">([\s\S]*?)<\/table>/)?.[1];
 assert.ok(table,'Falta la tabla R1–R10');
 assert.equal(table.split('class="dea-rank-chip"').length-1,80);
 for(const x of ['Cadete','Agente de Enlace','Instructor en Jefe','Logística en División','Supervisor de Unidad','Jefe de Dirección','R7','R8','R9','R10','160 c','500 c'])assert.ok(h.includes(x),x);
 assert.ok(h.includes('Cerrar ventana'));
});
test('Escalafón PDF: 26 nuevos rangos R7–R10 visibles',()=>{
 const h=page('publico/jerarquia');
 const names=['Delegado Dir. Cadetes','Delegado Dir. Agentes','Delegado Dir. Elite','Delegado Dir. Logística','Delegado Dir. Base','Delegado Dir. Advisor','Delegado Dir. General','Delegado Dir. Jefe','Secretario Base','Secretario Advisor I','Secretario Advisor II','Secretario Advisor III','Secretario Coord. I','Secretario Coord. II','Secretario Coord. III','Secretario General','Secretario en Jefe','Líder en Formación','Líder de Base','Líder de Division','Líder de General','Líder de Coorp','Mánager en Formación','Mánager de PBL','Mánager de RRHH','Mánager MKT'];
 assert.equal(names.length,26);
 for(const n of names)assert.ok(h.includes(n),'Falta: '+n);
});
test('Rangos y ascensos: normativa SUP+ / DIR+ / DELEGADO+ / SECRETARIO+ con control de permisos',()=>{
 const view=page('publico/jerarquia');
 assert.match(view,/¿Quién puede ascender a quién\?/);
 assert.match(view,/Quién puede autorizar/);
 assert.match(view,/SUPERVISOR\+/);
 assert.match(view,/DIRECTOR \/ DELEGADO\+/);
 assert.match(view,/SECRETARIO\+/);
 assert.match(view,/R7–R10: autorizaciones no especificadas/);
 assert.match(view,/servidor/);
 assert.ok(view.indexOf('Ingreso gratuito o compra presencial')<view.indexOf('¿Quién puede ascender a quién?'),'La normativa queda al final');
});
test('Normativa no invade Placas, preinauguración ni la portada principal',()=>{
 for(const route of ['inicio','publico/placas','vip'])assert.doesNotMatch(page(route),/dea-ascension-permissions/);
 assert.doesNotMatch(page('publico/jerarquia',false),/dea-ascension-permissions/);
 assert.equal((page('publico').match(/class="dea-neon-link /g)||[]).length,0);
});

test('Catálogo de placas con precios, emblemas y vigencias',async()=>{
 const h=page('publico/placas');
 const cards=[...h.matchAll(/<article class="dea-plaque-card">([\s\S]*?)<\/article>/g)].map(m=>m[1]);
 assert.equal(cards.length,8);
 const anti=cards.find(c=>c.includes('<h3>[DEA] AntiCheck'));
 assert.ok(anti,'AntiCheck');assert.match(anti,/50 créditos/);assert.match(anti,/Mantiene tu tiempo activo/);
 assert.doesNotMatch(h,/<del|Emblema: próximamente|Precio: próximamente|Oferta de inauguración/);
 const comeback=cards.find(c=>c.includes('<h3>[DEA] ComebackPASS'));
 assert.match(comeback,/30 créditos/);
 assert.match(comeback,/conserves las placas/);
 assert.match(h,/banderines-original.png/);
 for(const [image,title,price,permanent] of [
  ['exclusive-benefits','Exclusive Benefits [EB]',30,false],['beneficio-gold','Beneficio Gold',100,false],['reduccion-nomina','Reducción de Nómina [RN]',40,false],
  ['payment-security','Payment Security [PS]',20,false],['fast-pay','Fast Pay [FP]',30,false],['beneficio-vip','VIP',35,true]
 ]){
  const card=cards.find(c=>c.includes(`<h3>[DEA] ${title}`));
  assert.ok(card,title);
  const src=`assets/dea/insignias/${image}.png`;
  assert.ok(card.includes(`src="/${src}"`));
  const png=await readFile(new URL('./'+src,import.meta.url));
  assert.equal(png.readUInt32BE(16),120);
  assert.equal(png.readUInt32BE(20),120);
  assert.ok(card.includes(`${price} créditos`));
  assert.match(card,/Precio en sala/);
  assert.ok(card.includes(permanent?'permanente.':'un mes desde la compra.'));
 }
 assert.doesNotMatch(h,/<h3>\[DEA\] (Hour Skip|Bonus Day)/);
 assert.match(h,/PLACAS DE BENEFICIO <b class="dea-menu-new">NEW<\/b>/);
 assert.match(h,/Guardapaga:[\s\S]*48 horas después del inicio de la paga/);
 assert.match(h,/como visitante, sin rango, sin trabajar/);
 assert.match(h,/No se realizan pagos desde esta web/);
 assert.doesNotMatch(h,/checkout/);
});
test('La puerta de preinauguración está activa antes de los tres accesos',()=>{
 for(const p of ['publico/jerarquia','publico/placas']){
  const h=page(p,false);
  assert.ok(h.includes('PREINAUGURACIÓN'));
  assert.ok(!h.includes('dea-catalog-window'));
 }
 assert.ok(html.includes('index,follow,max-image-preview:large'));
});

test('Cuatro páginas Founder individuales, visibles directamente sin la portada',async()=>{
 for(const [nick,base] of [['10PEDRO','founder-10pedro'],['KietsyAndrea','founder-kietsyandrea'],['lesslie.ar','founder-lesslie-ar'],['XPE_34','founder-xpe-34']]){
  const raw=await readFile(new URL('./'+base+'.html',import.meta.url),'utf8');
  const manifest=JSON.parse(await readFile(new URL('./'+base+'.webmanifest',import.meta.url),'utf8'));
  assert.match(raw,/DEA CONTROL APP FOUNDER \(NO COMPARTIR\)/);
  assert.match(raw,/NO COMPARTIR ESTE ENLACE/);
  assert.ok(raw.includes('data-founder="'+nick+'"'));
  assert.ok(!raw.includes('dea_v7_session'));
  assert.equal(manifest.start_url,'./'+base+'.html');
  assert.equal(manifest.display,'standalone');
 }
});
test('Lanzadores sin tokens y con enlace por Founder a Discord/Apps Script',async()=>{
 const js=await readFile(new URL('./founder-app.js',import.meta.url),'utf8');
 assert.match(js,/script\.google\.com\/macros\/s\//);
 assert.match(js,/\?founder=/);
 assert.match(js,/&tab=/);
 assert.doesNotMatch(js,/DISCORD_CLIENT_SECRET|access_token|password|localStorage|sessionStorage/);
 const build=await readFile(new URL('./build.mjs',import.meta.url),'utf8');
 assert.match(build,/founder-10pedro.html/);
 assert.match(build,/founder-app.js/);
 assert.doesNotMatch(build,/FounderControl\.gs|Code\.gs|Portal\.html/);
});

test('Dos miniapps generales de Directores y Managers con límites acumulativos y sin acceso automático',async()=>{
 const configs=[
  ['directores-deawebapp.html','director','Hasta R5','R2–R5'],
  ['managers-deawebapp.html','manager','Hasta R7','R2–R7']
 ];
 for(const [file,role,,range] of configs){
  const html=await readFile(new URL('./'+file,import.meta.url),'utf8');
  assert.match(html,new RegExp('data-dea-role="'+role+'"'));
  assert.ok(html.includes('HASTA R'+(role==='director'?5:7)));
  assert.ok(html.includes(range));
  assert.match(html,/IDENTIFICARME CON DISCORD/);
  assert.match(html,/id="dea-role-enter"/);
  assert.match(html,/La identidad y los límites se comprueban en Google Apps Script/);
  assert.match(html,/Acceso operativo mediante Discord/);
  assert.doesNotMatch(html,/name="discord_id"|role="founder"|data-form="ascenso"/);
  assert.match(html,/© 2026 Agencia Oficial DEA/);
  assert.match(html,/Habbo ni Sulake/);
  assert.match(html,/noindex,nofollow,noarchive,nosnippet/);
 }
 const launcher=await readFile(new URL('./dea-cargos.js',import.meta.url),'utf8');
 assert.match(launcher,/role==='director'/);
 assert.match(launcher,/\['director','manager'\]\.includes\(role\)/);
 assert.match(launcher,/\?start=direct&app=/);
 assert.match(launcher,/d-directores/);
 assert.match(launcher,/m-managers/);
 assert.doesNotMatch(launcher,/client_secret|DISCORD_CLIENT_SECRET|access_token|sessionStorage|localStorage/);
 const stylesheet=await readFile(new URL('./dea-cargos.css',import.meta.url),'utf8');
 assert.match(stylesheet,/dea-role-director/);
 assert.match(stylesheet,/dea-role-manager/);
 const build=await readFile(new URL('./build.mjs',import.meta.url),'utf8');
 for(const file of ['directores-deawebapp.html','managers-deawebapp.html','dea-cargos.js','dea-cargos.css'])
  assert.ok(build.includes(file),file);
 assert.doesNotMatch(build,/RoleControl\.gs|Code\.gs|Portal\.html/);
});

test('WEB CHECK SCAN V6 está integrado en el layout principal sin una página nueva',async()=>{
 const module=await readFile(new URL('./web-check-scan.js',import.meta.url),'utf8');
 const build=await readFile(new URL('./build.mjs',import.meta.url),'utf8');
 const packageJson=await readFile(new URL('./package.json',import.meta.url),'utf8');
 assert.match(html,/<script src="\.\/web-check-scan\.js(?:\?[^\"]+)?" defer><\/script>/);
 assert.match(build,/'web-check-scan\.js'/);
 assert.match(packageJson,/node --check web-check-scan\.js/);
 assert.match(module,/\.home-foot,#app \.foot/);
 assert.doesNotMatch(module,/#app \.home-foot,#app \.foot,#app \.dea-preview-footer/);
 assert.match(module,/WEB CHECK SCAN/);
 assert.match(module,/role="dialog" aria-modal="true"/);
 assert.match(module,/data-dea-tech-close/);
 assert.match(module,/RUN SCAN AGAIN/);
 assert.match(module,/runBtn\.disabled=false/);
 assert.match(module,/prefers-reduced-motion:reduce/);
 assert.match(module,/@media\(max-width:630px\)/);
 for(const term of ['FRONTEND & DESIGN','WEB APPLICATION','INTEGRATIONS & DATABASE','INFRASTRUCTURE','SYSTEM REVIEW COMPLETED','Public Components Reviewed','PROJECT DEVELOPMENT REPORT'])assert.ok(module.includes(term),term);
 for(const term of ['HTML5 Structure','CSS3 Responsive Framework','JavaScript Application','Navigation System','Corporate Visual Identity','Mobile Compatibility','Public Information Portal','R1–R10 Rank Structure','Promotion Rules','Benefit Badge Catalog','Founder Access Launchers','Directors WebApp','Managers WebApp','Discord OAuth2 Configuration','Google Apps Script Connection','Google Sheets Data Structure','Agent Records System','Promotion Management','Payroll & Guardapaga','Audit Log Architecture','GitHub Repository','Vercel Deployment','GitHub Pages Backup','SEO Metadata','PWA Manifest','Website Resource Integrity'])assert.ok(module.includes(term),term);
 assert.match(module,/PRIVATE VALIDATION REQUIRED/);
 assert.match(module,/No constituye auditoría|No constituye auditoría externa|no constituye auditoría externa/i);
 assert.match(module,/const HOURS=WORK.reduce/);
 assert.match(module,/aria-label="Importe oculto"/);assert.match(module,/data-dea-valuation-toggle/);
 assert.doesNotMatch(module,/5\.400 €|6\.900 €/);
 assert.doesNotMatch(module,/4\.050 €|135 h|client_secret|DISCORD_CLIENT_SECRET|apiKey|access_token/);
 assert.match(module,/https:\/\/yourdesigngpt\.es\//);
 assert.match(module,/Designed &amp; Developed by/);
 assert.match(module,/No es presupuesto aceptado, factura ni certificación/);
 assert.doesNotMatch(module,/https:\/\/script\.google\.com\/macros/);
 for(const route of ['inicio','publico','publico/jerarquia','publico/placas']){
  assert.ok(page(route,true).includes('dea-credit-main'),route);
 }
 assert.doesNotMatch(page('inicio',false),/WEB CHECK SCAN/);
 assert.match(page('inicio',false),/Agencia Oficial DEA · Preinauguración/);
});

test('SEO: portada de marca y páginas útiles indexables, resto de servicios protegidos',async()=>{
 const verification=await readFile(new URL('./google8fa052a4ee6eb69c.html',import.meta.url),'utf8');
 const build=await readFile(new URL('./build.mjs',import.meta.url),'utf8');
 const sitemap=await readFile(new URL('./sitemap.xml',import.meta.url),'utf8');
 const cssSEO=await readFile(new URL('./seo-public.css',import.meta.url),'utf8');
 const v=JSON.parse(await readFile(new URL('./vercel.json',import.meta.url),'utf8'));
 assert.equal(verification.trim(),'google-site-verification: google8fa052a4ee6eb69c.html');
 for(const f of ['google8fa052a4ee6eb69c.html','sitemap.xml','seo-public.css'])assert.ok(build.includes("'"+f+"'"));
 assert.ok(cssSEO.includes('@media(max-width:640px)'));
 const indexed=['agencia-habbo','rangos-habbo','unirse-a-dea','faq-dea','departamentos','normativa','calculadora','confidencial','comandos-dea','evento-lava','actividad-dea','universo-habbo','habbo-principiantes','seguridad-habbo','coleccionismo-habbo','agencias-habbo-guia','horarios-habbo','formacion-dea','diccionario-habbo','creditos-habbo'];
 assert.equal([...sitemap.matchAll(/<loc>/g)].length,1+indexed.length+guides.length);
 for(const slug of ['agencia-habbo','rangos-habbo','departamentos','unirse-a-dea','normativa','founders','faq-dea']){
  const p=await readFile(new URL('./'+slug+'/index.html',import.meta.url),'utf8');
  assert.equal(sitemap.includes('https://agenciaoficialdea.es/'+slug+'/'),indexed.includes(slug),slug);
  assert.equal(v.headers.some(h=>h.source==='/'+slug+'/(.*)'&&h.headers.some(x=>x.key==='X-Robots-Tag'&&x.value==='noindex, follow')),!indexed.includes(slug),slug);
  assert.ok(p.includes('<link rel="canonical" href="https://agenciaoficialdea.es/'+slug+'/">'),slug);
  assert.ok(p.includes('<h1>'),slug);
  assert.ok(p.includes('Agencia Oficial DEA'),slug);
  assert.ok(!p.includes('DISCORD_CLIENT_SECRET')&&!p.includes('google.script.run'),slug);
  assert.ok(build.includes("'"+slug+"'"),slug);
 }
 assert.ok(page('inicio',true).includes('href="#/publico"'));
 assert.ok(html.includes('index,follow,max-image-preview:large'));
});


test('Menú móvil: fondo dentro del layout, abrir, cerrar, Escape y navegar',()=>{
 const handlers={},windowHandlers={};
 const root={innerHTML:'',addEventListener(type,fn){(handlers[type]??=[]).push(fn)},querySelector(){return null}};
 const location={hash:'#/publico'};
 const context={document:{getElementById(){return root}},location,window:{addEventListener(type,fn){windowHandlers[type]=fn},scrollTo(){}},innerWidth:390,sessionStorage:{getItem(){return 'yes'}}};
 runInNewContext(catalogs+'\n'+src,context);
 const action=name=>handlers.click.forEach(fn=>fn({stopPropagation(){},target:{closest(selector){return selector==='[data-route],[data-action]'?{dataset:{action:name}}:null}}}));
 assert.match(root.innerHTML,/^<div class="app-layout app-area-publico(?: dea-premium-public)?(?: dea-launch-skin)?"><div class="mobile-overlay/);
 action('mobile-menu');
 assert.match(root.innerHTML,/class="mobile-overlay active"/);
 assert.match(root.innerHTML,/class="side expanded mobile-open"/);
 assert.match(root.innerHTML,/aria-label="Mostrar menú" aria-expanded="true"/);
 action('close-mobile');assert.doesNotMatch(root.innerHTML,/mobile-open/);
 action('mobile-menu');handlers.keydown.forEach(fn=>fn({key:'Escape'}));assert.doesNotMatch(root.innerHTML,/mobile-open/);
 action('mobile-menu');location.hash='#/publico/founders';windowHandlers.hashchange();
 assert.doesNotMatch(root.innerHTML,/mobile-open/);assert.match(root.innerHTML,/lesslie\.ar/);assert.match(root.innerHTML,/XPE_34/);assert.doesNotMatch(root.innerHTML,/KietsyAndrea/);
});

test('Habboween: Founders públicos con adornos limitados; original y VIP sin escena',async()=>{
 const theme=await readFile(new URL('./habboween-v2.js',import.meta.url),'utf8');
 const events={},nodes=[],classes=new Set();let storage='habboween';
 function element(){const el={parentNode:null,hidden:false,setAttribute(){},addEventListener(type,fn){this[type]=fn},remove(){this.parentNode=null},prepend(node){node.parentNode=this},append(node){node.parentNode=this}};nodes.push(el);return el}
 const target=element(),root={querySelector(selector){assert.equal(selector,'.app-area-publico .main-body, .app-area-unete .main-body');return target}};
 const body=element();body.classList={toggle(name,on){on?classes.add(name):classes.delete(name)}};
 const location={hash:'#/publico/founders'};
 runInNewContext(theme,{document:{createElement:element,getElementById(){return root},body,contains(el){return !!el.parentNode}},localStorage:{getItem(){return storage},setItem(k,v){storage=v}},location,window:{addEventListener(type,fn){events[type]=fn}},requestAnimationFrame(fn){fn()},MutationObserver:class{observe(){}}});
 const scene=nodes.find(el=>el.className==='hw-page-scene'),button=nodes.find(el=>el.id==='dea-hw-switch');
 assert.ok(classes.has('dea-hw-v2'));assert.equal(scene.parentNode,target);assert.equal(scene.hidden,false);
 button.click();assert.equal(storage,'original');assert.equal(scene.parentNode,null);assert.equal(scene.hidden,true);
 button.click();assert.equal(scene.parentNode,target);
 for(const path of ['vip','vip/solicitudes','identificacion/vip','ficha','founder-10pedro']){
  location.hash='#/'+path;events.hashchange();assert.equal(scene.parentNode,null,path);assert.equal(button.hidden,true,path);assert.equal(classes.has('dea-hw-v2'),false,path);
 }
 location.hash='#/publico/founders';events.hashchange();assert.equal(scene.parentNode,target);assert.equal(button.hidden,false);
 const themeCss=await readFile(new URL('./habboween-v2.css',import.meta.url),'utf8');
 assert.match(themeCss,/\.hw-page-scene\[hidden\]\{display:none!important\}/);
 assert.match(themeCss,/\.hw-page-scene img\{[^}]*max-width:38px;max-height:44px/);
});

 test('Equipo DEA incluye el nuevo nombre y respeta orden de llegada',()=>{
 const h=page('publico/founders');
 const order=['Fr4nn_23','MAYERGRHG','Bibhi','aaitaanaa'];
 const positions=order.map(n=>h.indexOf('Avatar Habbo de '+n));
 assert.ok(positions.every(n=>n>=0));
 assert.ok(positions.every((n,i)=>i===0||n>positions[i-1]),'Mánagers fuera de orden');
 assert.match(h,/Organigrama oficial de DEA/);
 assert.match(page('publico'),/Equipo DEA/);
 assert.match(css,/Organigrama DEA compacto/);
 assert.doesNotMatch(h,/CARGO PUBLICADO/);
});
test('Cargos reales y firmas individuales en el organigrama de DEA',()=>{
 const f=page('publico/founders');
 for(const [nick,cargo,firma] of [['Bibhi','Mánager en Formación','BIH'],['MAYERGRHG','Mánager de PBL','MAY'],['aaitaanaa','Mánager de RRHH','AVC'],['kevinAndres','Secretario Base','KVN']]){
  assert.ok(f.includes(nick),nick);
  assert.ok(f.includes(cargo),cargo);
  assert.ok(f.includes('['+firma+']'),firma);
 }
 for(const n of ['Guauagatabig','Primera al mando','Jefa del Departamento de Comunicación'])assert.ok(f.includes(n),n);
 assert.doesNotMatch(f,/CARGO PUBLICADO|CLASIFICADO · DEA|IDENTIDAD RESERVADA/);
 assert.match(f,/habbo-imaging\/avatarimage/);
 assert.doesNotMatch(src,/name==='Fr4nn_23'\?'\.\/assets\/dea\/manager-fr4nn23\.png'/);
 assert.doesNotMatch(page('publico/jerarquia'),/dea-rank-chip">R11/);
});

test('Fichas compactas: cuatro mánagers, líder, secretario y siete directores',()=>{
 const f=page('publico/founders');
 const sections=[...f.matchAll(/<section class="dea-confirmed-staff">([\s\S]*?)<\/section>/g)].map(x=>x[1]);
 assert.equal(sections.length,11);
 for(const section of sections)assert.ok((section.match(/class="dea-classified-card/g)||[]).length>=1);
 for(const section of sections.slice(0,3)){assert.match(section,/<img/);assert.doesNotMatch(section,/CARGO PUBLICADO/);}
 assert.match(sections.find(x=>x.includes('◆ DIRECTORES')),/Sin titular confirmado/);
 assert.match(css,/\.dea-staff-signature/);
});

test('Nóminas públicas: una jornada, banderas y horarios por fecha, sin pagas extra',()=>{const view=page('publico/nominas');for(const value of ['17:00','miércoles','jueves','Brasil','Argentina','Ciudad de México','Colombia','Ecuador','República Dominicana','Puerto Rico','Chile','Uruguay','Guardapaga','20 créditos','48 horas'])assert.ok(view.toLocaleLowerCase('es').includes(value.toLocaleLowerCase('es')),value);assert.doesNotMatch(view,/sábado|pagas? extra/i);assert.ok(page('publico').includes('#/publico/nominas'));});

test('Cuba utiliza UTC-4 en invierno según IANA 2026f',()=>{const value=runInNewContext(catalogs+";deaPayrollTimes('2026-11-04').find(x=>x.zone==='America/Havana').time",{});assert.equal(value,'19:00');});


test('Altas confirmadas aparecen en ambos árboles sin datos privados',async()=>{
 const publicPage=page('publico/founders');
 const staticPage=await readFile(new URL('./founders/index.html',import.meta.url),'utf8');
 for(const [nick,rank] of [['MARTINGARRIX41','Líder en Formación'],['kevinAndres','Secretario Base'],['Jinn,','Delegado Dir. Cadetes'],['elartifex','Director de Cadetes']]){
  for(const view of [publicPage,staticPage]){assert.ok(view.includes(nick),nick);assert.ok(view.includes(rank),rank);assert.equal((view.match(new RegExp('<strong>'+nick.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'</strong>','g'))||[]).length,1,nick+' duplicado');}
 }
 for(const view of [publicPage,staticPage])assert.doesNotMatch(view,/discord_id|aprobado_por_discord_id|\b\d{17,20}\b/);
 for(const view of [publicPage,staticPage]){
  assert.doesNotMatch(view,/Catalina\.x12|Larisa\.malarisa/);
  assert.equal((view.match(/<strong>Sin titular confirmado<\/strong>/g)||[]).length,10);
 }
});

test('Modo público temporal: entrada única y rutas de registro pausadas',()=>{
 const home=page('inicio',true,true,false);
 assert.match(home,/launch-hero-1440.webp/);assert.match(home,/ENTRAR EN LA WEB/);
 assert.doesNotMatch(home,/href="(?:\/)?#\/(?:vip|unete|identificacion|ficha)/);
 assert.doesNotMatch(home,/choice join|choice vip|WEB PÚBLICA/);
 for(const route of ['vip','unete','identificacion/vip','identificacion/alta','ficha','publico/ingreso']){
  const html=page(route,true,true,false);assert.match(html,/app-area-publico/);
  assert.doesNotMatch(html,/discord-login-button|dea-public-entry-nav|href="(?:\/)?#\/(?:vip|unete|identificacion|ficha)/);
 }
});


test('Skin premium conserva secciones y publica imágenes ligeras sin accesos privados',async()=>{
 const home=page('inicio',true,true,false),dash=page('publico',true,true,false);
 assert.match(home,/<h1 id="premium-title">Agencia Oficial <em>DEA/);assert.match(home,/fetchpriority="high"/);
 for(const path of ['agencia','founders','jerarquia','nominas','placas','normativa','sala','noticias','departamentos','como-trabajar','compra-rangos','banderines'])assert.ok(dash.includes('#/publico/'+path),path);
 for(const path of ['premium-reception','premium-control'])for(const suffix of ['','-mobile'])await access(new URL('./assets/dea/'+path+suffix+'.webp',import.meta.url));
 assert.match(dash,/href="#\/publico\/nominas"/);assert.doesNotMatch(dash,/class="pay-time-card"/);
 const skin=await readFile(new URL('./premium.css',import.meta.url),'utf8');assert.match(skin,/prefers-reduced-motion/);assert.match(skin,/max-width:680px/);assert.match(skin,/focus-visible/);
});

test('Modo público oculta también el acceso de ingreso en todos los apartados',()=>{for(const route of ['inicio','publico','publico/agencia','publico/founders','publico/jerarquia','publico/placas','publico/ingreso','vip','identificacion/alta']){const h=page(route,true,true,false);assert.doesNotMatch(h,/href="(?:\/)?#\/(?:publico\/ingreso|vip|unete|identificacion|ficha)/);assert.doesNotMatch(h,/ÚNETE A DEA|ACCESO VIP|discord-login-button/); /* La guía pública no habilita el registro privado. */}});

test('Mapa de nóminas: 28 ciudades con banderas locales y equivalencias sin perder zonas',async()=>{
 const rows=runInNewContext(catalogs+";deaPayrollRows('2026-11-18')",{});
 assert.equal(rows.length,28);assert.equal(rows.find(r=>r.zone==='Europe/Madrid').time,'00:00');
 const html=runInNewContext(catalogs+";deaPayrollScheduleHtml(null,'2026-11-18')",{});
 assert.equal((html.match(/class="pay-map-pin"/g)||[]).length,28);
 assert.equal((html.match(/class="pay-time-card"/g)||[]).length,new Set(rows.map(r=>r.time+'|'+r.date)).size);
 for(const r of rows){assert.ok(r.px>=0&&r.px<=100&&r.py>=0&&r.py<=100);await access(new URL('./assets/dea/payroll/'+r.code+'.webp',import.meta.url));assert.ok(html.includes(r.city));}
 assert.doesNotMatch(html,/<table/);assert.match(html,/data-payroll-day=/);assert.match(html,/role="status" aria-live="polite"/);
});
test('Horarios visuales: cada jornada usa su propia fecha, incluidos cambios estacionales',()=>{
 for(const day of ['2026-11-18','2026-11-21','2027-03-27','2027-03-31']){
  const rows=runInNewContext(catalogs+`;deaPayrollRows('${day}')`,{});
  const madrid=rows.find(r=>r.zone==='Europe/Madrid');assert.equal(madrid.time,day==='2027-03-31'?'01:00':'00:00');
  const html=runInNewContext(catalogs+`;deaPayrollScheduleHtml(null,'${day}')`,{});assert.ok(html.includes(`data-payroll-date="${day}"`));
  for(const r of rows)assert.ok(html.includes(r.time));
 }
});

test('El menú público conserva las seis tarjetas y añade Sala y Confidencial con imágenes Habbo',async()=>{
 const s=await readFile(new URL('./app.js',import.meta.url),'utf8');
 const b=await readFile(new URL('./build.mjs',import.meta.url),'utf8');
 for(const key of ['agencia','founders','jerarquia','nominas','placas','normativa','sala','noticias'])assert.ok(s.includes("['"+key+"'," )||s.includes("['publico/"+key+"',"),key);
 for(const name of ['launch-sala.svg','launch-noticias.svg']){const svg=await readFile(new URL('./assets/dea/'+name,import.meta.url),'utf8');assert.match(svg,/<svg /);assert.ok(b.includes("'"+name+"'"));}
 assert.match(s,/function deaPremiumTabs/);
 assert.match(s,/data-premium-section/);
});

test('Las ilustraciones premium de Sala DEA y Confidencial cargan sus escenas Habbo nuevas',async()=>{const s=await readFile(new URL('./app.js',import.meta.url),'utf8');assert.ok(s.includes('555a6b8c-cfa8-439d-815b-e50d55aae785.png'));assert.ok(s.includes('2f597ef2-6b2d-407e-bfec-374eafbf4bc9.png'));assert.ok(!s.includes('launch-${key}.svg'));});

test('Portada premium reducida a una entrada, sin menú ni accesos privados',()=>{const home=page('inicio',true,true,false);assert.match(home,/dea-entry-landing/);assert.equal((home.match(/href="#\/publico"/g)||[]).length,1);assert.match(home,/ENTRAR EN LA WEB/);assert.doesNotMatch(home,/dea-premium-home-links|dea-tools-grid|dea-launch-nav|dea-premium-header-actions|dea-footer-directory|href="#\/identificacion\/alta"/);const pub=page('publico',true,true,false);assert.match(pub,/TIENDA DEA/);assert.match(pub,/dea-side-shop/);for(const rank of ['Supervisor','Director','Delegado'])assert.match(page('publico\/compra-rangos',true,true,false),new RegExp(rank));});


test('DEA Confidencial publica el expediente 008 de los tres nuevos comandos sin firmantes personales',()=>{const h=page('publico/noticias',true,true,false);const a=h.indexOf('id="dea-comandos-20261123"');const b=h.indexOf('</section>',a);assert.ok(a>=0,'No está la noticia de comandos');const section=h.slice(a,b+10);for(const c of [':membresias',':misiones',':traslados','EXPEDIENTE 008','Nuevos comandos'])assert.ok(section.includes(c),c);assert.doesNotMatch(section,/MAYERGRHG|Mayer/i);assert.match(section,/\.webp/);});

test('DEA Clasificado 009 conserva flyer, premios, horario y archivo de comunicados',()=>{
 const h=page('publico/noticias');
 assert.match(h,/id="dea-lava-20261123"/);
 assert.match(h,/EDICIÓN Nº 009/);
 assert.match(h,/¡Gran inauguración de «El Suelo es Lava»!/);
 for(const name of ['Cajas HC','Reducción de Nómina','Payment Security'])assert.ok(h.includes(name),name);
 for(const clock of ['17:00','18:00','19:00','20:00','00:00','24/11'])assert.ok(h.includes(clock),clock);
 for(const country of ['México','Colombia','Perú','Ecuador','Venezuela','Bolivia','Argentina','Chile','España'])assert.ok(h.includes(country),country);
 assert.match(h,/5cd8f740-f527-474a-8b74-83ce01c91eb5\.webp/);
 assert.match(h,/937ea5ee-8ab4-44a3-baaf-35ece4007a24\.png/);
 assert.match(h,/AgenciaOficialDEA\.es/);
 assert.ok(h.indexOf('id="dea-lava-20261123"')<h.indexOf('id="dea-comandos-20261123"'),'El evento debe aparecer antes de los comunicados antiguos');
});

test('El flyer del expediente 009 ocupa la zona central y los anexos van debajo',async()=>{
 const html=page('publico/noticias');
 const start=html.indexOf('id="dea-lava-20261123"');
 const end=html.indexOf('id="dea-comandos-20261123"');
 const news=html.slice(start,end);
 const top=news.indexOf('class="dea-lava-archive-intro"');
 const main=news.indexOf('class="dea-lava-archive-evidence"');
 const lower=news.indexOf('class="dea-lava-archive-record"');
 assert.ok(start>0&&end>start,'El expediente 009 debe estar publicado al principio');
 assert.ok(top>0&&main>top&&lower>main,'El orden debe ser: cabecera, flyer, anexos');
 assert.equal(news.match(/class="dea-lava-flyer"/g)?.length,undefined,'La clase de flyer no debe quedar aislada');
 assert.match(news,/class="dea-event-flyer dea-lava-flyer"/);
 assert.equal((news.match(/5cd8f740-f527-474a-8b74-83ce01c91eb5\.webp/g)||[]).length,1,'El flyer debe aparecer una vez, no repetido en miniatura');
 assert.match(news,/ANEXO A · FLYER OFICIAL/);
 assert.match(news,/ANEXO B · DATOS DE LA CONVOCATORIA/);
 const premium=await readFile(new URL('./premium.css',import.meta.url),'utf8');
 assert.match(premium,/\.dea-lava-news \.dea-lava-flyer\{[^}]*max-width:900px/);
 assert.match(premium,/\.dea-lava-news \.dea-lava-archive-grid\{[^}]*grid-template-columns:/);
 assert.match(premium,/\.dea-lava-news \.dea-classified-sheet\{[^}]*transform:none/);
});

test('Expediente 010: Danisol figura primero, imagen original grande y comunicado íntegro después',async()=>{
 const html=page('publico/noticias');
 const a=html.indexOf('id="dea-miembro-semana-010"'),b=html.indexOf('id="dea-lava-20261123"');
 assert.ok(a>0&&b>a,'Danisol debe ser el primer expediente; Lava se conserva como archivo');
 const section=html.slice(a,b);
 const intro=section.indexOf('class="dea-danisol-intro"');
 const flyer=section.indexOf('class="dea-danisol-archive-evidence"');
 const statement=section.indexOf('class="dea-danisol-statement"');
 assert.ok(intro>0&&flyer>intro&&statement>flyer,'Orden de archivo: texto breve, flyer protagonista, felicitación debajo');
 for(const text of ['DANISOL','MIEMBRO DE LA SEMANA #2','destacada participación','compromiso','¡Gracias por formar parte de esta gran familia','¡Sigue brillando','AgenciaOficialDEA.es']){
  assert.ok(section.includes(text),text);
 }
 assert.match(section,/36365e41-8d76-4576-9fbc-2e03e3fb8e96\.webp/);
 assert.match(section,/bff5130e-88ba-41fe-824c-8ee8f5b180e7\.webp/);
 assert.equal((section.match(/class="dea-event-flyer dea-danisol-flyer"/g)||[]).length,1);
 const css=await readFile(new URL('./premium.css',import.meta.url),'utf8');
 assert.match(css,/\.dea-danisol-news \.dea-danisol-flyer\{[^}]*max-width:760px/);
 assert.match(css,/\.dea-danisol-news \.dea-classified-sheet\{[^}]*transform:none/);
});

test('Expediente 011 DEA Confidencial: actividad de tarde, 17 usuarios y flyer como pieza principal',async()=>{
 const html=page('publico/noticias');
 const a=html.indexOf('id="dea-tarde-full-20261124"');
 const b=html.indexOf('id="dea-miembro-semana-010"');
 assert.ok(a>0&&b>a,'Expediente 011 debe estar primero y Danisol mantenerse archivado');
 const section=html.slice(a,b);
 for(const term of ['EXPEDIENTE 011','24 DE NOVIEMBRE DE 2026','¡DEA sigue a full esta tarde!','17 usuarios','Seguimos a full','AgenciaOficialDEA.es'])
   assert.ok(section.toLowerCase().includes(term.toLowerCase()),'Falta '+term);
 const header=section.indexOf('class="dea-afternoon-intro"');
 const art=section.indexOf('class="dea-afternoon-evidence"');
 const report=section.indexOf('class="dea-afternoon-report"');
 assert.ok(header>0&&art>header&&report>art,'Título, flyer grande y texto debajo en ese orden');
 assert.match(section,/36cfa460-0ad9-4b2a-9e04-b5fd0fcbd9d0\.webp/);
 assert.match(section,/408f55f8-c4e4-4456-8c72-501944a66f86\.png/);
 assert.equal((section.match(/class="dea-event-flyer dea-afternoon-flyer"/g)||[]).length,1);
 assert.match(section,/Dato puntual de la captura compartida/);
 const css=await readFile(new URL('./premium.css',import.meta.url),'utf8');
 assert.match(css,/\.dea-afternoon-news \.dea-afternoon-flyer\{[^}]*max-width:800px/);
 assert.match(css,/\.dea-afternoon-news \.dea-classified-sheet\{[^}]*transform:none/);
});

test('Paga de los miércoles en América y madrugada del jueves en Madrid',()=>{
 const api=runInNewContext(catalogs+';({rows:deaPayrollRows,next:deaPayrollNext,html:deaPayrollScheduleHtml})',{});
 const rows=api.rows('2026-12-16');
 for(const [hour,codes] of Object.entries({17:'mx gt sv hn ni cr',18:'pa co pe ec',19:'ve bo do pr',20:'cl ar uy py br'})){
  for(const code of codes.split(' ')){
   const r=rows.find(row=>row.code===code);
   assert.equal(r.time,hour+':00',code);
   assert.equal(r.date,'miércoles');
  }
 }
 assert.equal(rows[0].date,'jueves');
 assert.equal(api.next(3,new Date('2026-12-16T23:59:59Z')),'2026-12-16');
 assert.equal(api.next(3,new Date('2026-12-17T00:00:00Z')),'2026-12-23');
 assert.match(api.html(null,'2026-12-16'),/jueves, 17 de diciembre de 00:00 a 01:00/);
 assert.match(api.html(null,'2027-03-31'),/jueves, 1 de abril de 01:00 a 02:00/);
});
