const socket = io();
const lista = document.getElementById('lista-servicios');
const form = document.getElementById('form-servicio');
const aviso = document.getElementById('aviso');

const CATEGORIAS = { barra: 'Barra móvil', personal: 'Personal', formacion: 'Clases y catas', extras: 'Extras' };
const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

function mostrarAviso(texto, esError = false) {
  aviso.textContent = texto;
  aviso.className = esError ? 'aviso error' : 'aviso';
}

function crear(etiqueta, texto, clase = '') {
  const el = document.createElement(etiqueta);
  el.textContent = texto;
  if (clase) el.className = clase;
  return el;
}

function boton(texto, accion, clase = '') {
  const b = crear('button', texto, clase);
  b.type = 'button';
  b.addEventListener('click', accion);
  return b;
}

function emitir(evento, datos) {
  socket.emit(evento, datos, (r) => (r.ok ? mostrarAviso('') : mostrarAviso(r.error, true)));
}

function pintar(servicios) {
  if (!servicios.length) return lista.replaceChildren(crear('li', 'No hay servicios.', 'vacio'));
  lista.replaceChildren(...servicios.map((s) => {
    const li = crear('li', '', 'tarjeta');
    li.dataset.id = s._id;
    li.append(
      crear('h2', s.title),
      crear('p', `${CATEGORIAS[s.category] ?? s.category} · ${s.durationMinutes} min · ${euros.format(s.price)}`),
      crear('span', s.available ? 'Disponible' : 'No disponible', `estado ${s.available ? 'ok' : 'no'}`),
      boton(s.available ? 'Marcar no disponible' : 'Marcar disponible', () => emitir('service:toggle', s._id)),
      boton('Borrar', () => emitir('service:delete', s._id), 'peligro'),
    );
    return li;
  }));
}

socket.on('services:list', pintar);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const servicio = {
    title: f.get('title'),
    code: f.get('code'),
    category: f.get('category'),
    price: Number(f.get('price')),
    durationMinutes: Number(f.get('durationMinutes')),
    available: f.get('available') === 'on',
    description: f.get('description'),
  };
  socket.emit('service:create', servicio, (r) => {
    if (!r.ok) return mostrarAviso(r.error, true);
    form.reset();
    mostrarAviso('Servicio creado.');
  });
});
