// Borra los servicios y reservas y carga los datos de ejemplo: npm run seed
import { connectDB, disconnectDB } from '../config/db.js';
import { ServiceModel } from '../models/service.model.js';
import { ReservationModel } from '../models/reservation.model.js';
import { services } from './data.js';

await connectDB();
await ReservationModel.deleteMany({});
await ServiceModel.deleteMany({});
await ServiceModel.syncIndexes();
await ReservationModel.syncIndexes();

const created = await ServiceModel.insertMany(services);
const id = Object.fromEntries(created.map((s) => [s.code, s._id]));

const date = new Date();
date.setDate(date.getDate() + 30);
date.setHours(20, 0, 0, 0);

const reservation = await ReservationModel.create({
  customer: { name: 'Lucía Martín', email: 'lucia.martin@example.com', phone: '+43 660 1234567' },
  date,
  status: 'confirmada',
  notes: 'Boda en Viena, unos 60 invitados.',
  services: [
    { service: id['BARRA-CLASICA'], quantity: 1 },
    { service: id['BARTENDER-HORA'], quantity: 5 },
    { service: id['HIELO-10KG'], quantity: 3 },
  ],
});

console.log(`Datos de ejemplo cargados: ${created.length} servicios y 1 reserva (${reservation._id}).`);
await disconnectDB();
