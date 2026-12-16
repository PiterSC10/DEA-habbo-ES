import { renderUniverse } from './universo-habbo/render.mjs';
import {readdir,copyFile,mkdir,rm,cp,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
// Lista blanca: nunca incluir backend, claves, fuentes, archivos de pruebas ni documentación en la web pública.
const allow=new Set(['404.html','dea-advertising.css','dea-advertising.js','1ee03705db884c5a9321dcf2a9dec38c.txt','mantenimiento.html','dea-consent.css','dea-consent.js','premium.css','inauguracion.css','cafe-hero.svg','cafe-vaso-dea.svg','buymeacoffee-logo.svg','cafeteria.css','dea-promo.js','dea-promo.css','dea-experience.js','dea-guias.js','index.html','app.js','catalogo-publico.js','web-check-scan.js','visitas.js','dea-radio.js','dea-radio.css','radio-dea.js','radio-dea.css','habboween-v2.js','habboween-v2.css','habboween-pumpkin.svg','habboween-ghost.svg','habboween-web.svg','habboween-skyline.svg','habboween-ornament.svg','habboween-candles.svg','habboween-skull.svg','habboween-bat.svg','styles.css','avatar-clean.js','founder-app.js','founder-app.css','founder-10pedro.html','founder-kietsyandrea.html','founder-lesslie-ar.html','founder-xpe-34.html','directores-deawebapp.html','managers-deawebapp.html','dea-cargos.js','dea-cargos.css','founder-10pedro.webmanifest','founder-kietsyandrea.webmanifest','founder-lesslie-ar.webmanifest','founder-xpe-34.webmanifest','site.webmanifest','robots.txt','ads.txt','seo-public.css','sitemap.xml','google8fa052a4ee6eb69c.html','aguila-dea-original.jpg','logo-dea-es.png','og-image.jpg','og-dea-oficial.jpg','og-dea-premium-20261114.jpg','og-dea-portada-20261123.jpg','favicon-dea-20261125.png','favicon.ico','apple-touch-icon.png','icon-192.png','icon-512.png','favicon-16.png','favicon-32.png','favicon-48.png','favicon-64.png']);
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const name of await readdir('.'))if(allow.has(name))await copyFile(name,join('dist',name));
console.log(`Preparados ${allow.size} archivos web públicos. Backend Apps Script, datos privados y secretos fuera de dist/.`);

// Publicar guías HTML con URLs reales para Google; no empaquetar paneles ni backend privado.
const seoDirs=['horarios-habbo','formacion-dea','diccionario-habbo','creditos-habbo','habbo-principiantes','seguridad-habbo','coleccionismo-habbo','agencias-habbo-guia','confidencial','comandos-dea','evento-lava','actividad-dea','publicidad','calculadora','faq-dea','musica','cafeteria','agencia-habbo','rangos-habbo','departamentos','unirse-a-dea','normativa','founders','privacidad','cookies'];
for(const dir of seoDirs){
 await mkdir(join('dist',dir),{recursive:true});
 await copyFile(join(dir,'index.html'),join('dist',dir,'index.html'));
 const output=join('dist',dir,'index.html');const page=await readFile(output,'utf8');
 if(!page.includes('dea-consent.js'))await writeFile(output,page.replace('</head>','<link rel="stylesheet" href="/dea-consent.css"><script src="/dea-consent.js" defer></script></head>'));
}

await mkdir('dist/universo-habbo', { recursive: true });
for (const name of ['portal.css', 'portal.js']) {
 await copyFile(join('universo-habbo', name), join('dist', 'universo-habbo', name));
}
seoDirs.push('universo-habbo', ...await renderUniverse());

// Imágenes públicas DEA: publicar únicamente insignias y avatar de Founder aprobados.
await mkdir(join('dist','assets','dea'),{recursive:true});
await cp(join('assets','dea','insignias'),join('dist','assets','dea','insignias'),{recursive:true});
await copyFile(join('assets','dea','founder-xpe34.png'),join('dist','assets','dea','founder-xpe34.png'));
await copyFile(join('assets','dea','mantoj92-avatar.svg'),join('dist','assets','dea','mantoj92-avatar.svg'));
await copyFile(join('assets','dea','sala-completa.webp'),join('dist','assets','dea','sala-completa.webp'));
await copyFile(join('assets','dea','manager-fr4nn23.png'),join('dist','assets','dea','manager-fr4nn23.png'));
await copyFile(join('assets','dea','promo-sala.webp'),join('dist','assets','dea','promo-sala.webp'));
await copyFile(join('assets','dea','pingucolor-banner.webp'),join('dist','assets','dea','pingucolor-banner.webp'));
for(const name of ['launch-sala.svg','launch-noticias.svg','martingarrix41-miembro-del-mes.webp'])await copyFile(join('assets','dea',name),join('dist','assets','dea',name));
console.log('Insignias DEA y avatar XPE_34 incluidos en dist/assets/dea/.');

for(const name of ['premium-reception','premium-control'])for(const suffix of ['','-mobile'])await copyFile(join('assets','dea',name+suffix+'.webp'),join('dist','assets','dea',name+suffix+'.webp'));

for(const name of ['premium-headquarters.webp','premium-headquarters-mobile.webp','premium-sections.webp'])await copyFile(join('assets','dea',name),join('dist','assets','dea',name));

// Individually optimized launch art: responsive images, no stretched atlas.
for(const key of ['agencia','founders','jerarquia','nominas','placas','normativa'])for(const suffix of ['','-small'])await copyFile(join('assets','dea','launch-'+key+suffix+'.webp'),join('dist','assets','dea','launch-'+key+suffix+'.webp'));
for(const size of ['960','1440','mobile'])for(const ext of ['webp','avif'])await copyFile(join('assets','dea','launch-hero-'+size+'.'+ext),join('dist','assets','dea','launch-hero-'+size+'.'+ext));

await copyFile(join('assets','dea','inauguracion-flyer-original.webp'),join('dist','assets','dea','inauguracion-flyer-original.webp'));

for(const suffix of ['','-small'])await copyFile(join('assets','dea','inauguracion-tarta'+suffix+'.webp'),join('dist','assets','dea','inauguracion-tarta'+suffix+'.webp'));

for(const name of ['music.css','music.js'])await copyFile(join('musica',name),join('dist','musica',name));
for(const name of ['music-studio.webp','music-studio-small.webp'])await copyFile(join('assets','dea',name),join('dist','assets','dea',name));

for(const name of ['primera-paga-20261114.webp','pagas-semanales.webp'])await copyFile(join('assets','dea',name),join('dist','assets','dea',name));

await copyFile(join('assets','dea','rec-completo-20261115.webp'),join('dist','assets','dea','rec-completo-20261115.webp'));

await copyFile(join('assets','dea','agencias-20261115.png'),join('dist','assets','dea','agencias-20261115.png'));

await copyFile(join('assets','dea','visitas-1000-20261115.png'),join('dist','assets','dea','visitas-1000-20261115.png'));

await copyFile(join('assets','dea','guardapaga-noviembre-20261115.jpg'),join('dist','assets','dea','guardapaga-noviembre-20261115.jpg'));

await copyFile(join('assets','dea','sala-actual-20261115.webp'),join('dist','assets','dea','sala-actual-20261115.webp'));

await copyFile(join('assets','dea','confidencial-guardapaga-header.webp'),join('dist','assets','dea','confidencial-guardapaga-header.webp'));

await copyFile(join('assets','dea','momentos-after-party-20261116.webp'),join('dist','assets','dea','momentos-after-party-20261116.webp'));

await copyFile(join('assets','dea','miembros-semana-20261116.jpg'),join('dist','assets','dea','miembros-semana-20261116.jpg'));

await copyFile(join('assets','dea','radio-dj-vip-20261116.png'),join('dist','assets','dea','radio-dj-vip-20261116.png'));

await copyFile(join('assets','dea','calculadora-genio.webp'),join('dist','assets','dea','calculadora-genio.webp'));

await copyFile(join('assets','dea','calculadora-banner.webp'),join('dist','assets','dea','calculadora-banner.webp'));

await cp(join('assets','dea','payroll'),join('dist','assets','dea','payroll'),{recursive:true});


for (const width of [768, 1536]) {
 const asset = join('assets', 'dea', `mantenimiento-navidad-${width}.webp`);
 await copyFile(asset, join('dist', asset));
}

// Interruptor de mantenimiento controlado mediante GitHub. No hay botón público ni rutas de administración expuestas.
const maintenance=JSON.parse(await readFile('maintenance-mode.json','utf8'));
if(typeof maintenance.enabled!=='boolean')throw Error('maintenance-mode.json: enabled debe ser booleano');
const christmasPreview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_GIT_COMMIT_REF === 'navidad/v3-premium-sincronizada';
if(maintenance.enabled && !christmasPreview){
 // Sustituir solo las páginas públicas; conservar APIs, ficheros de producción y accesos técnicos.
 await copyFile('mantenimiento.html',join('dist','index.html'));
 for(const dir of seoDirs)await copyFile('mantenimiento.html',join('dist',dir,'index.html'));
 console.log('MODO MANTENIMIENTO DEA ACTIVADO: portada y páginas de contenido públicas sustituidas.');
}else if(christmasPreview){
 console.log('Vista previa de Navidad V3 Premium.');
}else{
 console.log('MODO MANTENIMIENTO DEA DESACTIVADO: web normal publicada; pantalla preparada en /mantenimiento.html.');
}

// Public campaign; the source theme stays independent of the portal.
if(!maintenance.enabled || christmasPreview){
 const config=JSON.parse(await readFile('christmas-2026.json','utf8'));
 if(typeof config.enabled!=='boolean')throw Error('christmas-2026.json: enabled debe ser booleano');
 if(christmasPreview)config.force=true;
 for(const name of ['christmas-2026.css','christmas-2026.js'])await copyFile(name,join('dist',name));
 await writeFile(join('dist','christmas-config.js'),'globalThis.DEA_NAVIDAD='+JSON.stringify(config)+';');
 await cp(join('assets','navidad'),join('dist','assets','navidad'),{recursive:true});
 const tags='<link rel="stylesheet" href="/christmas-2026.css?v=3.12"><script src="/christmas-config.js" defer></script><script type="module" src="/christmas-2026.js?v=3.12"></script>';
 for(const file of ['index.html',...seoDirs.map(dir=>join(dir,'index.html'))]){
  const path=join('dist',file);
  const html=await readFile(path,'utf8');
  await writeFile(path,html.replace('</head>',tags+'</head>'));
 }
}
