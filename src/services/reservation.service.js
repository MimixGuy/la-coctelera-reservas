import { reservationRepository } from '../repositories/reservation.repository.js';
import { serviceRepository } from '../repositories/service.repository.js';
import { AppError, notFound, conflict } from '../utils/AppError.js';

const MAX_QUANTITY = 100;
const round2 = (n) => Math.round(n * 100) / 100;

// Añade el subtotal de cada línea y el total (la reserva llega con los servicios populados).
function withTotals(reservation) {
  const services = reservation.services.map(({ service, quantity }) => ({
    service,
    quantity,
    subtotal: service ? round2(service.price * quantity) : 0,
  }));
  return { ...reservation, services, total: round2(services.reduce((sum, line) => sum + line.subtotal, 0)) };
}

// Si el mismo servicio aparece dos veces, se suma en una sola línea.
function mergeLines(lines) {
  const quantities = new Map();
  for (const { service, quantity } of lines) quantities.set(String(service), (quantities.get(String(service)) ?? 0) + quantity);
  const merged = [...quantities].map(([service, quantity]) => ({ service, quantity }));
  if (merged.some((line) => line.quantity > MAX_QUANTITY)) {
    throw new AppError(400, `La cantidad máxima por servicio es ${MAX_QUANTITY}`);
  }
  return merged;
}

const plainLines = (reservation) => reservation.services.map((l) => ({ service: String(l.service), quantity: l.quantity }));

export class ReservationService {
  constructor(reservations, services) {
    this.reservations = reservations;
    this.services = services;
  }

  // Todos los servicios tienen que existir y estar disponibles.
  async assertBookable(serviceIds) {
    const ids = [...new Set(serviceIds.map(String))];
    if (!ids.length) return;
    const found = await this.services.getByIds(ids);
    const missing = ids.filter((id) => !found.some((s) => String(s._id) === id));
    if (missing.length) throw notFound(`No existe el servicio ${missing.join(', ')}`);
    const unavailable = found.filter((s) => !s.available);
    if (unavailable.length) throw conflict(`No disponible ahora: ${unavailable.map((s) => s.title).join(', ')}`);
  }

  async list({ limit, page, status }) {
    const result = await this.reservations.paginate(status ? { status } : {}, { limit, page, sort: { date: 1, _id: 1 } });
    return { ...result, docs: result.docs.map(withTotals) };
  }

  async getById(id) {
    const reservation = await this.reservations.getByIdWithServices(id);
    if (!reservation) throw notFound(`No existe la reserva ${id}`);
    return withTotals(reservation);
  }

  async getEditable(id) {
    const reservation = await this.reservations.getById(id);
    if (!reservation) throw notFound(`No existe la reserva ${id}`);
    if (reservation.status === 'cancelada') throw conflict('La reserva está cancelada y no se puede modificar');
    return reservation;
  }

  async create(data) {
    const services = mergeLines(data.services);
    await this.assertBookable(services.map((l) => l.service));
    const created = await this.reservations.create({ ...data, services });
    return this.getById(String(created._id));
  }

  async update(id, data) {
    await this.getEditable(id);
    const changes = { ...data };
    if (data.services) {
      changes.services = mergeLines(data.services);
      await this.assertBookable(changes.services.map((l) => l.service));
    }
    await this.reservations.update(id, changes);
    return this.getById(id);
  }

  async addService(rid, sid, quantity) {
    const lines = plainLines(await this.getEditable(rid));
    await this.assertBookable([sid]);
    await this.reservations.update(rid, { services: mergeLines([...lines, { service: sid, quantity }]) });
    return this.getById(rid);
  }

  async updateServiceQuantity(rid, sid, quantity) {
    const lines = plainLines(await this.getEditable(rid));
    const line = lines.find((l) => l.service === sid);
    if (!line) throw notFound(`El servicio ${sid} no está en la reserva`);
    line.quantity = quantity;
    await this.reservations.update(rid, { services: lines });
    return this.getById(rid);
  }

  async removeService(rid, sid) {
    const lines = plainLines(await this.getEditable(rid));
    const rest = lines.filter((l) => l.service !== sid);
    if (rest.length === lines.length) throw notFound(`El servicio ${sid} no está en la reserva`);
    await this.reservations.update(rid, { services: rest });
    return this.getById(rid);
  }

  async delete(id) {
    const deleted = await this.reservations.delete(id);
    if (!deleted) throw notFound(`No existe la reserva ${id}`);
    return deleted;
  }
}

export const reservationService = new ReservationService(reservationRepository, serviceRepository);
