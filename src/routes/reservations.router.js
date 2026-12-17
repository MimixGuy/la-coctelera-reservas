import { Router } from 'express';
import { reservationController as c } from '../controllers/reservation.controller.js';
import { validate } from '../middlewares/validate.js';
import {
  reservationCreateSchema,
  reservationUpdateSchema,
  reservationQuerySchema,
  reservationIdParams,
  reservationServiceParams,
  addServiceSchema,
  quantitySchema,
} from '../validations/reservation.schema.js';

const router = Router();

router.get('/', validate({ query: reservationQuerySchema }), c.list);
router.post('/', validate({ body: reservationCreateSchema }), c.create);
router.get('/:rid', validate({ params: reservationIdParams }), c.getById);
router.put('/:rid', validate({ params: reservationIdParams, body: reservationUpdateSchema }), c.update);
router.delete('/:rid', validate({ params: reservationIdParams }), c.remove);

// Asociar servicios a una reserva
router.post('/:rid/services/:sid', validate({ params: reservationServiceParams, body: addServiceSchema }), c.addService);
router.put('/:rid/services/:sid', validate({ params: reservationServiceParams, body: quantitySchema }), c.updateServiceQuantity);
router.delete('/:rid/services/:sid', validate({ params: reservationServiceParams }), c.removeService);

export default router;
