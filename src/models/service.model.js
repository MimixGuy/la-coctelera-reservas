import { Schema, model } from 'mongoose';
import mongoosePaginate from 'mongoose-paginate-v2';

export const SERVICE_CATEGORIES = ['barra', 'personal', 'formacion', 'extras'];

const serviceSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    category: { type: String, required: true, enum: SERVICE_CATEGORIES, index: true },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 15 },
    available: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false },
);

serviceSchema.plugin(mongoosePaginate);

export const ServiceModel = model('Service', serviceSchema, 'services');
