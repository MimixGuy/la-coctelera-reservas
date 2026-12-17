import { serviceService } from '../services/service.service.js';
import { paginatedResponse } from '../utils/pagination.js';
import { broadcastServices } from '../sockets/realtime.js';

// Controladores: leen la petición ya validada, llaman a la capa de servicios y responden.
export const serviceController = {
  async list(req, res) {
    res.json(paginatedResponse(req, await serviceService.list(req.valid.query)));
  },

  async getById(req, res) {
    res.json({ status: 'success', payload: await serviceService.getById(req.valid.params.sid) });
  },

  async create(req, res) {
    const service = await serviceService.create(req.valid.body);
    broadcastServices();
    res.status(201).json({ status: 'success', payload: service });
  },

  async update(req, res) {
    const service = await serviceService.update(req.valid.params.sid, req.valid.body);
    broadcastServices();
    res.json({ status: 'success', payload: service });
  },

  async remove(req, res) {
    const service = await serviceService.delete(req.valid.params.sid);
    broadcastServices();
    res.json({ status: 'success', payload: service });
  },
};
