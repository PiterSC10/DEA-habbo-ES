import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const config=JSON.parse(readFileSync(new URL('./maintenance-mode.json',import.meta.url),'utf8'));
const page=readFileSync(new URL('./mantenimiento.html',import.meta.url),'utf8');
const build=readFileSync(new URL('./build.mjs',import.meta.url),'utf8');
test('El estado de mantenimiento siempre es un booleano válido',()=>{assert.equal(typeof config.enabled,'boolean')});
test('El interruptor admite solo booleanos, la compilación publica la web normalmente mientras está desactivado',()=>{
 assert.match(build,/typeof maintenance\.enabled!=='boolean'/);
 assert.match(build,/if\(maintenance\.enabled && !christmasPreview\)/);
 assert.match(build,/copyFile\('mantenimiento\.html',join\('dist','index\.html'\)\)/);
 assert.match(build,/for\(const dir of seoDirs\)await copyFile\('mantenimiento\.html',join\('dist',dir,'index\.html'\)\)/);
});
test('La pantalla de mantenimiento presenta la edición navideña y respeta el movimiento reducido', () => {
 assert.match(page, /<html lang="es">/);
 assert.match(page, /SE VIENE ALGO GRANDE/);
 assert.match(page, /DEA · EDICIÓN NAVIDAD 2026/);
 assert.match(page, /MUY PRONTO/);
 assert.match(page, /mantenimiento-navidad-768\.webp.*mantenimiento-navidad-1536\.webp/);
 assert.match(page, /prefers-reduced-motion/);
 assert.match(page, /class="snow"/);
 assert.match(page, /class="glow"/);
 assert.match(page, /noindex,nofollow/);
 assert.doesNotMatch(page, /<(button|input)[\s>]|ADMIN_TOKEN|maintenance-mode\.json/i);
});
test('El acceso técnico no se sustituye durante el mantenimiento',()=>{
 assert.doesNotMatch(build,/copyFile\('mantenimiento\.html',join\('dist','founder-/);
 assert.doesNotMatch(build,/copyFile\('mantenimiento\.html',join\('dist','api'/);
});
