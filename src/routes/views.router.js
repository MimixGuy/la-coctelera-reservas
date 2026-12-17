import { Router } from 'express';
import { viewsController } from '../controllers/views.controller.js';
import { validate } from '../middlewares/validate.js';
import { serviceQuerySchema } from '../validators/service.schema.js';
import { reservationQuerySchema, reservationIdParams } from '../validators/reservation.schema.js';

const router = Router();

router.get('/', viewsController.home);
router.get('/services', validate({ query: serviceQuerySchema }), viewsController.services);
router.get('/realtimeservices', viewsController.realtime);
router.get('/reservations', validate({ query: reservationQuerySchema }), viewsController.reservations);
router.get('/reservations/:rid', validate({ params: reservationIdParams }), viewsController.reservation);

export default router;
