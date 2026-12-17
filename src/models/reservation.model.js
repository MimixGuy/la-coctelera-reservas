import { Schema, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

export const RESERVATION_STATUSES = ['pendiente', 'confirmada', 'cancelada'];

// Cada línea guarda solo la referencia al servicio (ObjectId) y la cantidad, nunca el servicio completo.
const reservedServiceSchema = new Schema(
  {
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const reservationSchema = new Schema(
  {
    customer: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, trim: true },
    },
    date: { type: Date, required: true },
    services: { type: [reservedServiceSchema], default: [] },
    status: { type: String, enum: RESERVATION_STATUSES, default: 'pendiente', index: true },
    notes: { type: String, trim: true },
  },
  { timestamps: true, versionKey: false },
);

reservationSchema.index({ 'services.service': 1 });
reservationSchema.plugin(mongoosePaginate);

export const ReservationModel = model('Reservation', reservationSchema, 'reservations');
