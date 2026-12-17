import express from 'express';
import { engine } from 'express-handlebars';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import servicesRouter from './routes/services.router.js';
import reservationsRouter from './routes/reservations.router.js';
import viewsRouter from './routes/views.router.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';
import { helpers } from './utils/handlebarsHelpers.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const viewsDir = path.join(dirname, 'views');

export function createApp() {
  const app = express();

  app.engine('handlebars', engine({ defaultLayout: 'main', layoutsDir: path.join(viewsDir, 'layouts'), helpers }));
  app.set('view engine', 'handlebars');
  app.set('views', viewsDir);

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(express.static(path.join(dirname, 'public')));

  app.use('/api/services', servicesRouter);
  app.use('/api/reservations', reservationsRouter);
  app.use('/', viewsRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
