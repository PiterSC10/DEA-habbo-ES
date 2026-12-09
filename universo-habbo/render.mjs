import { mkdir, writeFile } from 'node:fs/promises';
import { existing, guides, sections } from './editorial.mjs';

const origin = 'https://agenciaoficialdea.es';
const hub = '/universo-habbo/';
const date = '2026-12-09';
const img = '/og-dea-portada-20261123.jpg';
const publisher = { '@type': 'Organization', name: 'Agencia Oficial DEA', url: origin };
const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const titleFor = slug => guides.find(guide => guide[0] === slug)?.[2] ?? existing.find(entry => entry[1] === slug)?.[2];
const pathFor = slug => guides.some(guide => guide[0] === slug) ? hub + slug + '/' : '/' + slug + '/';

const inventory = `<section class="seo-panel" aria-labelledby="inventory-title">
<h2 id="inventory-title">Mi inventario</h2><form id="inventory">
<label>Pieza y variante <input name="item" required maxlength="100"></label>
<label>Hotel <input name="hotel" required maxlength="40"></label>
<label>Cantidad total <input name="quantity" type="number" min="0" max="9999" step="1" required></label>
<button type="submit">Guardar ficha</button></form>
<p id="inventory-status" role="status"></p><ul id="inventory-items"></ul>
<noscript>Activa JavaScript para guardar fichas en el navegador.</noscript></section>`;

const planner = `<section class="seo-panel" aria-labelledby="event-title">
<h2 id="event-title">Crear un programa</h2><form id="planner">
<label>Evento <input name="event" required maxlength="100"></label>
<label>Hotel y sala <input name="room" required maxlength="140"></label>
<label>Inicio de recepción en UTC <input type="datetime-local" name="start" min="2020-01-01T00:00" max="2099-12-31T23:59" required></label>
<label>Duración de la actividad en minutos <input type="number" name="duration" min="5" max="360" step="1" required></label>
<button type="submit">Generar programa</button></form>
<output id="event-program" form="planner" aria-live="polite"></output>
<noscript>Activa JavaScript para generar el programa.</noscript></section>`;

function page({ title, description, path, body, article = false }) {
  const url = origin + path;
  const name = title + ' | Agencia Oficial DEA';
  const crumbs = [['Inicio', '/'], ['Universo Habbo', hub]];
  if (article) crumbs.push([title, path]);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': article ? 'Article' : 'CollectionPage', headline: title, name: title, description, url, inLanguage: 'es-ES',
        ...(article ? { datePublished: date, image: origin + img, author: publisher, publisher, mainEntityOfPage: url } : {}) },
      { '@type': 'BreadcrumbList', itemListElement: crumbs.map(([label, href], i) => ({
        '@type': 'ListItem', position: i + 1, name: label, item: origin + href,
      })) },
    ],
  };
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="index,follow,max-image-preview:large"><title>${esc(name)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${url}">
<meta property="og:type" content="${article ? 'article' : 'website'}"><meta property="og:title" content="${esc(name)}">
<meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${origin + img}">
<link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/seo-public.css">
<link rel="stylesheet" href="${hub}portal.css"><script src="${hub}portal.js" defer></script>
<link rel="stylesheet" href="/dea-consent.css"><script src="/dea-consent.js" defer></script>
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head>
<body><div class="seo-site"><header class="seo-header"><a class="seo-brand" href="/"><img src="/logo-dea-es.png" width="55" height="55" alt="">Agencia Oficial DEA</a></header>
<nav class="seo-nav" aria-label="Navegación principal"><a href="/">Inicio</a><a href="${hub}"${article ? '' : ' aria-current="page"'}>Universo Habbo</a><a href="/actividad-dea/">Actividad DEA</a><a href="/faq-dea/">FAQ</a></nav>
<main><header class="seo-hero"><h1>${esc(title)}</h1><p class="seo-lead">${esc(description)}</p>
${article ? '<p>Redacción DEA · <time datetime="' + date + '">9 de diciembre de 2026</time></p>' : ''}
</header>${body}</main>
<footer class="seo-footer"><p>Redacción de Agencia Oficial DEA. Proyecto independiente de fans de Habbo.</p>
<div class="seo-links"><a href="/privacidad/">Privacidad</a><a href="/cookies/">Cookies</a><a href="/cookies/" data-dea-cookie-settings>Preferencias de cookies</a><a href="mailto:deahabbo.dptweb@gmail.com">Contacto y correcciones</a></div></footer>
</div></body></html>\n`;
}

export async function renderUniverse(output = 'dist') {
  const entries = [...guides.map(([slug, section, title, lead]) => [section, slug, title, lead]), ...existing];
  const body = `<div id="portal-search" class="seo-panel portal-search" hidden><label for="article-query">Buscar en Universo Habbo</label>
<input id="article-query" type="search" placeholder="Ej. salas, créditos, formación"><p id="article-count" role="status"></p></div>
<nav class="seo-nav" aria-label="Categorías de Universo Habbo">${sections.map(([key, title]) => `<a href="#${key}">${title}</a>`).join('')}</nav>
${sections.map(([key, title, image]) => `<section id="${key}" class="portal-category">
<h2 class="seo-section-title">${title}</h2><div class="portal-section"><img src="/assets/dea/${image}" alt="" width="256" height="160" loading="lazy" decoding="async">
<div class="seo-grid">${entries.filter(e => e[0] === key).map(([, slug, name, lead]) => `<article class="seo-panel portal-card"><h3><a href="${pathFor(slug)}">${esc(name)}</a></h3><p>${esc(lead)}</p></article>`).join('')}</div></div></section>`).join('')}`;
  await writeFile(output + hub + 'index.html', page({ title: 'Universo Habbo', description: 'Actualidad, guías, historia, coleccionismo y herramientas de la comunidad Habbo en español.', path: hub, body }));

  for (const [slug, , title, description, chapters, sources, related] of guides) {
    const path = pathFor(slug);
    const article = `<article class="seo-panel portal-article">
${chapters.map(([heading, prose]) => `<section><h2>${esc(heading)}</h2><p>${esc(prose)}</p></section>`).join('')}</article>
${slug === 'inventario-furnis' ? inventory : slug === 'planificador-eventos' ? planner : ''}
<section class="seo-panel portal-article"><h2>Fuentes</h2><ul>${sources.map(([label, href]) => `<li><a href="${esc(href)}">${esc(label)}</a></li>`).join('')}</ul>
<h2>Lecturas relacionadas</h2><ul>${related.map(item => `<li><a href="${pathFor(item)}">${esc(titleFor(item))}</a></li>`).join('')}</ul></section>`;
    await mkdir(output + path, { recursive: true });
    await writeFile(output + path + 'index.html', page({ title, description, path, body: article, article: true }));
  }
  return guides.map(([slug]) => 'universo-habbo/' + slug);
}
