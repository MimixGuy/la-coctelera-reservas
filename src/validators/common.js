import { z } from 'zod';

// Mensajes de error de Zod en castellano.
z.config(z.locales.es());

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'ID no válido');

export const paginationFields = {
  limit: z.coerce.number().int().min(1).max(50).default(10),
  page: z.coerce.number().int().min(1).default(1),
};

// Un PUT/PATCH tiene que traer al menos un campo.
export const notEmpty = (obj) => Object.keys(obj).length > 0;
export const NOT_EMPTY_MESSAGE = 'Envía al menos un campo para actualizar';

export { z };
