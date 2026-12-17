import { ReservationDAO } from '../dao/reservation.dao.js';

export class ReservationRepository {
  constructor(dao) {
    this.dao = dao;
  }

  paginate(filter, options) {
    return this.dao.paginate(filter, options);
  }

  getById(id) {
    return this.dao.findById(id);
  }

  getByIdWithServices(id) {
    return this.dao.findById(id, { populate: true });
  }

  create(data) {
    return this.dao.create(data);
  }

  update(id, data) {
    return this.dao.updateById(id, data);
  }

  delete(id) {
    return this.dao.deleteById(id);
  }

  countUsingService(serviceId) {
    return this.dao.countByService(serviceId);
  }
}

export const reservationRepository = new ReservationRepository(new ReservationDAO());
