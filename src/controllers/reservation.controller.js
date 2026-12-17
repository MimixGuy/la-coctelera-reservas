import { reservationService } from '../services/reservation.service.js';
import { paginatedResponse } from '../utils/pagination.js';

const ok = (res, payload, status = 200) => res.status(status).json({ status: 'success', payload });

export const reservationController = {
  async list(req, res) {
    res.json(paginatedResponse(req, await reservationService.list(req.valid.query)));
  },

  async getById(req, res) {
    ok(res, await reservationService.getById(req.valid.params.rid));
  },

  async create(req, res) {
    ok(res, await reservationService.create(req.valid.body), 201);
  },

  async update(req, res) {
    ok(res, await reservationService.update(req.valid.params.rid, req.valid.body));
  },

  async remove(req, res) {
    ok(res, await reservationService.delete(req.valid.params.rid));
  },

  async addService(req, res) {
    const { rid, sid } = req.valid.params;
    ok(res, await reservationService.addService(rid, sid, req.valid.body.quantity));
  },

  async updateServiceQuantity(req, res) {
    const { rid, sid } = req.valid.params;
    ok(res, await reservationService.updateServiceQuantity(rid, sid, req.valid.body.quantity));
  },

  async removeService(req, res) {
    const { rid, sid } = req.valid.params;
    ok(res, await reservationService.removeService(rid, sid));
  },
};
