import { z, objectId, paginationFields, notEmpty, NOT_EMPTY_MESSAGE } from './common.js';
import { RESERVATION_STATUSES } from '../models/reservation.model.js';

const quantity = z.number().int().min(1).max(100);

const reservedService = z.strictObject({ service: objectId, quantity });

const customer = z.strictObject({
  name: z.string().trim().min(2).max(80),
  email: z.email(),
  phone: z.string().trim().regex(/^\+?[\d\s-]{6,20}$/, 'Teléfono no válido').optional(),
});

const futureDate = z.coerce.date().refine((d) => d.getTime() > Date.now(), 'La fecha de la reserva tiene que ser futura');

export const reservationCreateSchema = z.strictObject({
  customer,
  date: futureDate,
  services: z.array(reservedService).max(30).default([]),
  notes: z.string().trim().max(300).optional(),
});

export const reservationUpdateSchema = z
  .strictObject({
    customer,
    date: futureDate,
    services: z.array(reservedService).max(30),
    status: z.enum(RESERVATION_STATUSES),
    notes: z.string().trim().max(300),
  })
  .partial()
  .refine(notEmpty, NOT_EMPTY_MESSAGE);

export const reservationQuerySchema = z.object({
  ...paginationFields,
  status: z.enum(RESERVATION_STATUSES).optional(),
});

export const reservationIdParams = z.object({ rid: objectId });
export const reservationServiceParams = z.object({ rid: objectId, sid: objectId });

export const addServiceSchema = z.strictObject({ quantity: quantity.default(1) });
export const quantitySchema = z.strictObject({ quantity });
