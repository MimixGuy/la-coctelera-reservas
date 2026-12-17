import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  await mongoose.connect(env.MONGO_URL, { serverSelectionTimeoutMS: 10000 });
  console.log(`Conectado a MongoDB (base: ${mongoose.connection.name})`);
}

export function disconnectDB() {
  return mongoose.disconnect();
}
