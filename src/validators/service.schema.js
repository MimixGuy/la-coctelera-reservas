import { z, objectId, paginationFields, notEmpty, NOT_EMPTY_MESSAGE } from './common.js';
import { SERVICE_CATEGORIES } from '../models/service.model.js';

const serviceFields = {
  title: z.string().trim().min(3).max(80),
  description: z.string().trim().min(10).max(500),
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,30}$/, 'El código solo admite letras, números y guiones (3 a 30)'),
  category: z.enum(SERVICE_CATEGORIES),
  price: z.number().positive().max(100000),
  durationMinutes: z.number().int().min(15).max(1440),
  available: z.boolean(),
};

export const serviceCreateSchema = z.strictObject({ ...serviceFields, available: serviceFields.available.default(true) });

export const serviceUpdateSchema = z.strictObject(serviceFields).partial().refine(notEmpty, NOT_EMPTY_MESSAGE);

export const serviceIdParams = z.object({ sid: objectId });

export const SORT_FIELDS = ['price', 'title', 'durationMinutes', 'createdAt'];

// GET /api/services: filtros, paginación y ordenamiento por query params.
export const serviceQuerySchema = z
  .object({
    ...paginationFields,
    sort: z.enum(['asc', 'desc']).optional(),
    sortBy: z.enum(SORT_FIELDS).default('price'),
    category: z.enum(SERVICE_CATEGORIES).optional(),
    available: z.enum(['true', 'false']).transform((v) => v === 'true').optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    search: z.string().trim().min(1).max(50).optional(),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice no puede ser mayor que maxPrice',
    path: ['minPrice'],
  });
