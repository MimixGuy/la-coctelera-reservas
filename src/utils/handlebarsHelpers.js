const CATEGORY_NAMES = { barra: 'Barra móvil', personal: 'Personal', formacion: 'Clases y catas', extras: 'Extras' };
const STATUS_NAMES = { pendiente: 'Pendiente', confirmada: 'Confirmada', cancelada: 'Cancelada' };

const euros = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Vienna' });

export const helpers = {
  eq: (a, b) => String(a) === String(b),
  euros: (value) => euros.format(value ?? 0),
  fecha: (value) => (value ? dateFormat.format(new Date(value)) : ''),
  duracion: (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`),
  categoria: (value) => CATEGORY_NAMES[value] ?? value,
  estado: (value) => STATUS_NAMES[value] ?? value,
};
