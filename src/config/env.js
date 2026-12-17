import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(8080),
  MONGO_URL: z.string().regex(/^mongodb(\+srv)?:\/\//, 'MONGO_URL tiene que ser una cadena de conexión de MongoDB'),
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  console.error('Configuración incompleta. Revisa el archivo .env (hay un ejemplo en .env.example):');
  for (const issue of result.error.issues) console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  process.exit(1);
}

export const env = result.data;
