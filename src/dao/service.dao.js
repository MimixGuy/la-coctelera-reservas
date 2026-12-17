import { ServiceModel } from '../models/service.model.js';

// DAO: único punto que habla con Mongoose para los servicios.
export class ServiceDAO {
  paginate(filter, options) {
    return ServiceModel.paginate(filter, { ...options, lean: true, leanWithId: false });
  }

  find(filter = {}, { sort, limit } = {}) {
    const query = ServiceModel.find(filter).lean();
    if (sort) query.sort(sort);
    if (limit) query.limit(limit);
    return query;
  }

  findById(id) {
    return ServiceModel.findById(id).lean();
  }

  findOne(filter) {
    return ServiceModel.findOne(filter).lean();
  }

  async create(data) {
    const doc = await ServiceModel.create(data);
    return doc.toObject();
  }

  updateById(id, data) {
    return ServiceModel.findByIdAndUpdate(id, data, { returnDocument: 'after', runValidators: true }).lean();
  }

  deleteById(id) {
    return ServiceModel.findByIdAndDelete(id).lean();
  }
}
