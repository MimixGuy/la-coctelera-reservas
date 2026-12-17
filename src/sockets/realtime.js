import { ZodError } from 'zod';
import { serviceService } from '../services/service.service.js';
import { serviceCreateSchema, serviceIdParams } from '../validations/service.schema.js';
import { zodDetails } from '../middlewares/errorHandler.js';

let io = null;

// Envía la lista actualizada de servicios a todos los navegadores conectados.
export async function broadcastServices() {
  if (!io) return;
  try {
    io.emit('services:list', await serviceService.listAll());
  } catch (err) {
    console.error('No se pudo enviar la lista de servicios:', err.message);
  }
}

function errorMessage(err) {
  if (err instanceof ZodError) return zodDetails(err).map((d) => `${d.field}: ${d.message}`).join(' · ');
  if (err.status && err.status < 500) return err.message;
  console.error(err);
  return 'Error interno del servidor';
}

// Ejecuta la acción, avisa a todos y responde al que la pidió.
async function run(ack, action) {
  const reply = typeof ack === 'function' ? ack : () => {};
  try {
    await action();
    await broadcastServices();
    reply({ ok: true });
  } catch (err) {
    reply({ ok: false, error: errorMessage(err) });
  }
}

const serviceId = (id) => serviceIdParams.parse({ sid: id }).sid;

export function initRealtime(server) {
  io = server;
  io.on('connection', async (socket) => {
    socket.on('service:create', (data, ack) => run(ack, () => serviceService.create(serviceCreateSchema.parse(data))));
    socket.on('service:toggle', (id, ack) => run(ack, () => serviceService.toggleAvailability(serviceId(id))));
    socket.on('service:delete', (id, ack) => run(ack, () => serviceService.delete(serviceId(id))));
    try {
      socket.emit('services:list', await serviceService.listAll());
    } catch (err) {
      console.error('No se pudo enviar la lista inicial:', err.message);
    }
  });
}
