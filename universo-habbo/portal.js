(() => {
  const normalized = value => value.toLocaleLowerCase('es').normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const search = document.querySelector('#article-query');
  if (search) {
    const panel = document.querySelector('#portal-search');
    const count = document.querySelector('#article-count');
    const categories = [...document.querySelectorAll('.portal-category')];
    const filter = () => {
      const words = normalized(search.value.trim()).split(/\s+/).filter(Boolean);
      let visible = 0;
      for (const category of categories) {
        const heading = category.querySelector('h2').textContent;
        const cards = [...category.querySelectorAll('.portal-card')];
        for (const card of cards) {
          const content = normalized(heading + ' ' + card.textContent);
          card.hidden = !words.every(word => content.includes(word));
          if (!card.hidden) visible++;
        }
        category.hidden = cards.every(card => card.hidden);
      }
      count.textContent = words.length ? (visible ? `${visible} ${visible === 1 ? "resultado" : "resultados"}` : 'Sin resultados. Prueba otro término.') : '';
    };
    search.addEventListener('input', filter);
    document.querySelector('nav[aria-label="Categorías de Universo Habbo"]').addEventListener('click', event => {
      if (!event.target.closest('a')) return;
      search.value = '';
      filter();
    });
    panel.hidden = false;
  }

  const dictionary = document.querySelector('#dictionary-query');
  if (dictionary) {
    const terms = [...document.querySelectorAll('.dictionary-entry')];
    const status = document.querySelector('#dictionary-status');
    dictionary.addEventListener('input', () => {
      const query = normalized(dictionary.value.trim());
      let visible = 0;
      for (const term of terms) {
        term.hidden = !normalized(term.textContent).includes(query);
        if (!term.hidden) visible++;
      }
      status.textContent = query ? (visible ? `${visible} ${visible === 1 ? 'término' : 'términos'}` : 'Sin coincidencias.') : '';
    });
    document.querySelector('#dictionary-search').hidden = false;
  }

  const inventory = document.querySelector('#inventory');
  if (inventory) {
    const key = 'dea-furni-inventory-v1';
    const list = document.querySelector('#inventory-items');
    const status = document.querySelector('#inventory-status');
    let entries = [];
    function render() {
      list.replaceChildren(...entries.map(({ item, hotel, quantity }) => {
        const row = document.createElement('li');
        row.textContent = `${item} · ${hotel} · ${quantity} uds.`;
        return row;
      }));
    }
    try {
      const stored = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(stored)) entries = stored.filter(entry => typeof entry?.item === 'string' && typeof entry.hotel === 'string' && Number.isInteger(entry.quantity));
    } catch {
      status.textContent = 'El navegador no ha podido leer el inventario guardado.';
    }
    render();
    inventory.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(inventory);
      const item = data.get('item').trim();
      const hotel = data.get('hotel').trim();
      const quantity = Number(data.get('quantity'));
      if (!item || !hotel || !Number.isInteger(quantity) || quantity < 0 || quantity > 9999) {
        status.textContent = 'Introduce pieza, hotel y una cantidad entera entre 0 y 9999.';
        return;
      }
      const next = entries.filter(entry => normalized(entry.item) !== normalized(item) || normalized(entry.hotel) !== normalized(hotel));
      if (quantity) next.push({ item, hotel, quantity });
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        status.textContent = 'El navegador no ha podido guardar la ficha.';
        return;
      }
      entries = next;
      render();
      status.textContent = quantity ? 'Ficha guardada.' : 'Ficha eliminada.';
      inventory.reset();
    });
  }

  const planner = document.querySelector('#planner');
  planner?.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(planner);
    const title = data.get('event').trim();
    const room = data.get('room').trim();
    const start = Date.parse(data.get('start') + 'Z');
    const duration = Number(data.get('duration'));
    const output = document.querySelector('#event-program');
    if (!title || !room || !Number.isFinite(start) || !Number.isInteger(duration) || duration < 5 || duration > 360) {
      output.textContent = 'Revisa el nombre, la sala, la fecha y la duración.';
      return;
    }
    const format = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
    const blocks = [[0, 'Recepción'], [15, 'Actividad'], [15 + duration, 'Cierre'], [25 + duration, 'Fin']];
    output.textContent = [title, room, ...blocks.map(([minutes, name]) =>
      `${format.format(start + minutes * 60_000)} UTC · ${name}`)].join('\n');
  });
})();
