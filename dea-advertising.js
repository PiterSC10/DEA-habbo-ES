(() => {
  const spaces = [
    { id: 'DEA-01', name: 'Portada VIP Premium', price: 25, size: '970 × 250', style: 'hero' },
    { id: 'DEA-02', name: 'Banner Interior Premium', price: 20, size: '728 × 90', style: 'strip' },
    { id: 'DEA-03', name: 'Valla lateral izquierda', price: 15, size: '160 × 600', style: 'left' },
    { id: 'DEA-04', name: 'Valla lateral derecha', price: 15, size: '160 × 600', style: 'right' },
    { id: 'DEA-05', name: 'Patrocinador Radio DEA', price: 10, size: '300 × 100', style: 'radio' },
  ];
  const packs = [
    { id: 'BASICO', name: 'Básico', price: 15, detail: 'Una valla lateral a elegir' },
    { id: 'BUSINESS', name: 'Business', price: 25, detail: 'Ambas vallas laterales' },
    { id: 'PREMIUM', name: 'Premium', price: 40, detail: 'Portada VIP y banner interior' },
    { id: 'VIP', name: 'VIP', price: 65, detail: 'Los cinco espacios' },
  ];
  const email = 'deahabbo.dptweb@gmail.com';
  const catalog = '/publicidad/';
  const contact = 'mailto:' + email;
  const money = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const href = id => catalog + '?espacio=' + id + '#solicitud';
  const billboard = (id, sample = false) => {
    const space = spaces.find(item => item.id === id);
    if (!space) return '';
    const action = sample ? '#solicitud' : href(id);
    return `<aside class="dea-ad dea-ad--${space.style}${sample ? ' dea-ad--sample' : ''}" aria-label="Espacio publicitario · ${space.name}">
      <span class="dea-ad-label">DEA ADVERTISING</span>
      <strong>¡Tu publicidad aquí!</strong>
      <p>Tu marca. Nuestra comunidad. Más visibilidad.</p>
      ${sample ? '' : `<a class="dea-ad-button" href="${action}">Contratar publicidad</a><a class="dea-ad-contact" href="${contact}">Contacta con nosotros</a>`}
    </aside>`;
  };
  globalThis.DEAAdvertising = { billboard };
  const page = document.querySelector('[data-ad-catalog]');
  if (!page) return;

  page.querySelector('[data-ad-spaces]').innerHTML = spaces.map(space => `<article class="dea-offer">
    ${billboard(space.id, true)}
    <div><small>${space.id} · ${space.size} px</small><h3>${space.name}</h3>
    <p><strong>${money.format(space.price)}</strong> / 30 días</p>
    <a class="dea-ad-button" href="${href(space.id)}">Consultar disponibilidad</a></div>
  </article>`).join('');
  page.querySelector('[data-ad-packs]').innerHTML = packs.map(pack => `<article class="dea-offer">
    <div><h3>${pack.name}</h3><p>${pack.detail}</p><p><strong>${money.format(pack.price)}</strong> / 30 días</p>
    <a class="dea-ad-button" href="${href(pack.id)}">Solicitar pack</a></div>
  </article>`).join('');

  const form = page.querySelector('form');
  const select = form.elements.espacio;
  for (const offer of [...spaces, ...packs]) select.add(new Option(offer.name, offer.id));
  const selected = new URLSearchParams(location.search).get('espacio');
  if ([...select.options].some(option => option.value === selected)) select.value = selected;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const offer = select.selectedOptions[0].text;
    const body = [
      ['Nombre', 'nombre'], ['Empresa o proyecto', 'empresa'], ['Correo', 'correo'],
      ['Web', 'web'], ['URL de destino', 'destino'], ['Presupuesto', 'presupuesto'],
      ['Observaciones', 'observaciones'],
    ].map(([label, key]) => label + ': ' + (fields.get(key) || ''));
    body.unshift('Espacio o pack: ' + offer, 'Duración: 30 días');
    body.push('', 'Adjuntaré la creatividad en este correo.');
    const subject = encodeURIComponent('DEA ADVERTISING · ' + offer);
    page.querySelector('[role="status"]').textContent = 'Se abre un borrador en tu aplicación de correo. Adjunta la creatividad y envíalo para que podamos revisar tu solicitud.';
    location.href = contact + '?subject=' + subject + '&body=' + encodeURIComponent(body.join('\r\n'));
  });
  form.querySelector('button').disabled = false;
})();
