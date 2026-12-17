import { serviceService } from '../services/service.service.js';
import { reservationService } from '../services/reservation.service.js';
import { SERVICE_CATEGORIES } from '../models/service.model.js';
import { RESERVATION_STATUSES } from '../models/reservation.model.js';
import { pageLink } from '../utils/pagination.js';

const pages = (req, result) => ({
  page: result.page,
  totalPages: result.totalPages,
  totalDocs: result.totalDocs,
  prevLink: result.hasPrevPage ? pageLink(req, result.prevPage, { absolute: false }) : null,
  nextLink: result.hasNextPage ? pageLink(req, result.nextPage, { absolute: false }) : null,
});

export const viewsController = {
  home(req, res) {
    res.redirect('/services');
  },

  async services(req, res) {
    const query = req.valid.query;
    const result = await serviceService.list(query);
    res.render('services', {
      title: 'Servicios',
      services: result.docs,
      ...pages(req, result),
      categories: SERVICE_CATEGORIES,
      filters: { ...query, available: req.query.available },
    });
  },

  async realtime(req, res) {
    res.render('realTimeServices', {
      title: 'Servicios en tiempo real',
      services: await serviceService.listAll(),
      categories: SERVICE_CATEGORIES,
    });
  },

  async reservations(req, res) {
    const result = await reservationService.list(req.valid.query);
    res.render('reservations', {
      title: 'Reservas',
      reservations: result.docs,
      ...pages(req, result),
      statuses: RESERVATION_STATUSES,
      filters: req.valid.query,
    });
  },

  async reservation(req, res) {
    res.render('reservation', { title: 'Reserva', reservation: await reservationService.getById(req.valid.params.rid) });
  },
};
