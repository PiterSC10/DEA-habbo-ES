const key = 'dea-navidad-radio-v3';
const make = (tag, text) => Object.assign(document.createElement(tag), {textContent:text});
export function createRadio(stations) {
  let prefs = {index:0,volume:.2,muted:false,paused:false};
  try { Object.assign(prefs,JSON.parse(localStorage.getItem(key)) || {}); } catch {}
  if (!stations[prefs.index]) prefs.index = 0;
  const save = () => { try { localStorage.setItem(key,JSON.stringify(prefs)); } catch {} };
  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = prefs.volume;
  audio.muted = prefs.muted;
  let active = false;
  const panel = make('details','');
  panel.className = 'navidad-radio';
  const title = make('summary','DEA NAVIDAD FM');
  const equalizer = make('span','');
  equalizer.className = 'navidad-eq';
  equalizer.setAttribute('aria-hidden','true');
  equalizer.append(...Array.from({length:5},()=>make('i','')));
  title.append(equalizer);
  const tagline = make('p','La banda sonora de nuestra Navidad.');
  const select = make('select','');
  select.setAttribute('aria-label','Emisora navideña');
  stations.forEach((s,i)=>select.add(new Option(s.name,String(i))));
  select.value = String(prefs.index);
  const play = make('button','Reproducir');
  const mute = make('button','Silenciar');
  const volume = make('input','');
  Object.assign(volume,{type:'range',min:0,max:1,step:.05,value:prefs.volume});
  volume.setAttribute('aria-label','Volumen de la radio');
  const link = make('a','Abrir emisora oficial ↗');
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  const status = make('small','');
  status.setAttribute('role','status');
  const controls = make('div','');
  controls.className = 'navidad-radio-controls';
  controls.append(play,mute,volume);
  panel.append(title,tagline,select,controls,status,link);
  document.body.append(panel);
  const station = () => stations[prefs.index];
  const sync = () => {
    const s = station();
    title.firstChild.nodeValue = 'DEA NAVIDAD FM · '+s.name;
    panel.toggleAttribute('data-playing',!audio.paused && !audio.muted);
    play.textContent = audio.paused ? 'Reproducir' : 'Pausar';
    mute.textContent = audio.muted ? 'Activar sonido' : 'Silenciar';
    controls.hidden = !s.stream;
    link.href = s.website;
    if (!s.stream) status.textContent = 'Escucha en el reproductor oficial de la emisora.';
  };
  async function attempt() {
    const s = station();
    if (!active || prefs.paused || prefs.muted || !s.stream) return;
    if (audio.getAttribute('src') !== s.stream) audio.src = s.stream;
    try { await audio.play(); }
    catch (err) {
      if (!active || station() !== s || prefs.paused) return;
      status.textContent = err.name === 'NotAllowedError' ? 'Pulsa Reproducir para escuchar.' : 'Conexión no disponible. Prueba otra emisora o abre su web oficial.';
    }
    sync();
  }
  play.onclick = () => {
    prefs.paused = !audio.paused;
    if (prefs.paused) audio.pause();
    else {
      prefs.muted = false;
      audio.muted = false;
      void attempt();
    }
    save();
    sync();
  };
  mute.onclick = () => {
    prefs.muted = !prefs.muted;
    audio.muted = prefs.muted;
    save();
    sync();
  };
  volume.oninput = () => {
    prefs.volume = Number(volume.value);
    audio.volume = prefs.volume;
    save();
  };
  select.onchange = () => {
    prefs.index = Number(select.value);
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    status.textContent = 'En pausa';
    save();
    sync();
    void attempt();
  };
  for (const [event, message] of Object.entries({playing:'En directo',waiting:'Conectando…',pause:'En pausa',error:'Conexión no disponible. Prueba otra emisora o abre su web oficial.'})) {
    audio.addEventListener(event,() => {
      if (!active || !station().stream || !audio.hasAttribute('src')) return;
      status.textContent = message;
      sync();
    });
  }
  return {
    attempt,
    mount(host) { if (panel.parentNode !== host) host.append(panel); },
    setActive(enabled) {
      if (enabled === active) return;
      active = enabled;
      panel.hidden = !enabled;
      if (enabled) {
        sync();
        void attempt();
      } else {
        panel.open = false;
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
    },
    show() { if (active) { panel.open = true; select.focus(); } }
  };
}
