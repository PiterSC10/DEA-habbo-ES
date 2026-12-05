import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('./dea-promo.js',import.meta.url),'utf8');
function start({hash='#/inicio',now='2026-11-23T08:00:00Z',closed=false}={}){
 const listeners={},timers=new Map(),store=new Map(closed?[['dea-popup-bienvenida-faq-20261123-v1','1']]:[]);let card=null,seq=0;
 const location={hash};const window={addEventListener:(name,fn)=>listeners[name]=fn};
 const document={hidden:false,addEventListener(){},getElementById:()=>card,createElement(){return {innerHTML:'',setAttribute(){},querySelector(){return {addEventListener:(name,fn)=>this.close=fn}},querySelectorAll(){return []},addEventListener(){},remove(){card=null}}},body:{append(el){card=el}}};
 runInNewContext(source,{location,window,document,sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},Date:{now:()=>Date.parse(now),parse:Date.parse},setTimeout:fn=>{timers.set(++seq,fn);return seq},clearTimeout:id=>timers.delete(id)});
 function flush(){const batch=[...timers.values()];timers.clear();batch.forEach(fn=>fn());}
 return {get card(){return card},flush,store,navigate(hash){location.hash=hash;listeners.hashchange()}};
}
test('El popup mensual muestra flyer, felicitación, FAQ DEA y nuevos comandos',()=>{
 const x=start();assert.equal(x.card,null);x.flush();const s=x.card.innerHTML;
 assert.match(s,/dea-welcome-panel/);assert.match(s,/BIENVENIDO A/);assert.match(s,/FAQ DEA/);assert.match(s,/Todas tus dudas resueltas/);
 assert.equal(s.split('<a ').length-1,4);
 assert.match(s,/dea-danisol-popup/);
 assert.match(s,/dea-danisol-popup-flyer/);
 assert.match(s,/MIEMBRO DEL MES · \[AAA\]/);
 assert.match(s,/¡FELICIDADES, <span>MARTINGARRIX41!/);
 assert.match(s,/destacada participación/);
 assert.match(s,/martingarrix41-miembro-del-mes\.webp/);
 assert.match(s,/AgenciaOficialDEA.es/);
 assert.doesNotMatch(s,/EL SUELO ES LAVA|dea-welcome-lava/);
 assert.ok(s.includes('href="#/publico/faq"'));assert.ok(s.includes('href="#/publico/noticias"'));assert.ok(s.includes('Nuevos comandos en DEA'));for(const c of [':membresias',':misiones',':traslados'])assert.ok(s.includes(c));
 for(const word of ['RANGOS EN OFERTA','VIP PERMANENTE','VER OFERTAS DE RANGO','Comprar rangos','35 c'])assert.ok(!s.includes(word),word);
});
test('Cerrar evita repetición al navegar, pero una nueva carga vuelve a mostrar FAQ y comandos',()=>{
 const x=start();x.flush();x.card.close();assert.equal(x.card,null);x.navigate('#/publico');x.flush();assert.equal(x.card,null);x.navigate('#/inicio');x.flush();assert.equal(x.card,null);
 const y=start({closed:true});y.flush();assert.ok(y.card,'Las sesiones antiguas no deben ocultar el popup');
});
test('Se abre al entrar en la portada exterior o interior, sin bloquear fichas ni secciones internas',()=>{
 for(const hash of ['','#/','#/inicio','#/publico']){const x=start({hash});x.flush();assert.ok(x.card,hash);assert.match(x.card.innerHTML,/FAQ DEA/);assert.match(x.card.innerHTML,/Nuevos comandos/);}
 for(const hash of ['#/publico/faq','#/vip','#/identificacion/vip','#/unete','#/ficha','#/publico/compra-rangos']){const x=start({hash});x.flush();assert.equal(x.card,null,hash);}
 const x=start();x.flush();x.navigate('#/publico');assert.ok(x.card);x.card.close();x.navigate('#/inicio');x.flush();assert.equal(x.card,null);
});
test('La bienvenida no caduca después de noviembre y mantiene su escena Habbo',()=>{
 const x=start({now:'2026-12-02T11:00:00Z'});x.flush();assert.ok(x.card);assert.match(x.card.innerHTML,/dea-promo-scene/);assert.match(x.card.innerHTML,/logo-dea-es.png/);assert.match(x.card.innerHTML,/dea-danisol-popup-flyer/);assert.equal(x.card.innerHTML.split('<a ').length-1,4);
});

test('Lava desaparece del popup a cualquier fecha y MARTINGARRIX41 permanece como reconocimiento',()=>{
 for(const now of ['2026-11-24T14:00:00Z','2026-12-02T11:00:00Z']){
  const x=start({now});x.flush();
  assert.match(x.card.innerHTML,/MARTINGARRIX41/);
  assert.doesNotMatch(x.card.innerHTML,/EL SUELO ES LAVA|dea-welcome-lava/);
  assert.match(x.card.innerHTML,/FAQ DEA/);
  assert.match(x.card.innerHTML,/:traslados/);
 }
});
