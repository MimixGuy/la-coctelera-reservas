import { ServiceDAO } from '../dao/service.dao.js';

// Repositorio: la capa de servicios pide datos aquí y no sabe qué base de datos hay detrás.
export class ServiceRepository {
  constructor(dao) {
    this.dao = dao;
  }

  paginate(filter, options) {
    return this.dao.paginate(filter, options);
  }

  getAll(sort) {
    return this.dao.find({}, { sort });
  }

  getById(id) {
    return this.dao.findById(id);
  }

  getByCode(code) {
    return this.dao.findOne({ code });
  }

  getByIds(ids) {
    return this.dao.find({ _id: { $in: ids } });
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
}

export const serviceRepository = new ServiceRepository(new ServiceDAO());
