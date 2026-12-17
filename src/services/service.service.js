import { serviceRepository } from '../repositories/service.repository.js';
import { reservationRepository } from '../repositories/reservation.repository.js';
import { notFound, conflict } from '../utils/AppError.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Lógica de negocio de los servicios (filtros, reglas y comprobaciones).
export class ServiceService {
  constructor(services, reservations) {
    this.services = services;
    this.reservations = reservations;
  }

  buildFilter({ category, available, minPrice, maxPrice, search }) {
    const filter = {};
    if (category) filter.category = category;
    if (available !== undefined) filter.available = available;
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) filter.price.$gte = minPrice;
      if (maxPrice !== undefined) filter.price.$lte = maxPrice;
    }
    if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };
    return filter;
  }

  // Con sort=asc|desc ordena por sortBy (precio por defecto); sin sort, por nombre.
  list(query) {
    const { limit, page, sort, sortBy } = query;
    const order = sort ? { [sortBy]: sort === 'asc' ? 1 : -1, _id: 1 } : { title: 1, _id: 1 };
    return this.services.paginate(this.buildFilter(query), { limit, page, sort: order });
  }

  listAll() {
    return this.services.getAll({ title: 1 });
  }

  async getById(id) {
    const service = await this.services.getById(id);
    if (!service) throw notFound(`No existe el servicio ${id}`);
    return service;
  }

  async create(data) {
    if (await this.services.getByCode(data.code)) throw conflict(`Ya existe un servicio con el código ${data.code}`);
    return this.services.create(data);
  }

  async update(id, data) {
    await this.getById(id);
    if (data.code) {
      const other = await this.services.getByCode(data.code);
      if (other && String(other._id) !== id) throw conflict(`Ya existe un servicio con el código ${data.code}`);
    }
    return this.services.update(id, data);
  }

  async toggleAvailability(id) {
    const service = await this.getById(id);
    return this.services.update(id, { available: !service.available });
  }

  // Un servicio que ya está en reservas no se borra: se marca como no disponible.
  async delete(id) {
    await this.getById(id);
    const used = await this.reservations.countUsingService(id);
    if (used > 0) throw conflict(`El servicio está en ${used} reserva(s) y no se puede borrar: márcalo como no disponible`);
    return this.services.delete(id);
  }
}

export const serviceService = new ServiceService(serviceRepository, reservationRepository);
