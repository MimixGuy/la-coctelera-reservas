import { Router } from 'express';
import { serviceController } from '../controllers/service.controller.js';
import { validate } from '../middlewares/validate.js';
import { serviceCreateSchema, serviceUpdateSchema, serviceIdParams, serviceQuerySchema } from '../validations/service.schema.js';

const router = Router();

router.get('/', validate({ query: serviceQuerySchema }), serviceController.list);
router.get('/:sid', validate({ params: serviceIdParams }), serviceController.getById);
router.post('/', validate({ body: serviceCreateSchema }), serviceController.create);
router.put('/:sid', validate({ params: serviceIdParams, body: serviceUpdateSchema }), serviceController.update);
router.delete('/:sid', validate({ params: serviceIdParams }), serviceController.remove);

export default router;
