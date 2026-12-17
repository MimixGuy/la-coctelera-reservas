import { ReservationModel } from '../models/reservation.model.js';

const POPULATE_SERVICES = { path: 'services.service' };

// DAO: único punto que habla con Mongoose para las reservas.
export class ReservationDAO {
  paginate(filter, options) {
    return ReservationModel.paginate(filter, { ...options, lean: true, leanWithId: false, populate: POPULATE_SERVICES });
  }

  findById(id, { populate = false } = {}) {
    const query = ReservationModel.findById(id);
    if (populate) query.populate(POPULATE_SERVICES);
    return query.lean();
  }

  async create(data) {
    const doc = await ReservationModel.create(data);
    return doc.toObject();
  }

  updateById(id, data) {
    return ReservationModel.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true }).lean();
  }

  deleteById(id) {
    return ReservationModel.findByIdAndDelete(id).lean();
  }

  countByService(serviceId) {
    return ReservationModel.countDocuments({ 'services.service': serviceId });
  }
}
