import { ZodError } from 'zod';

export const zodDetails = (error) => error.issues.map((i) => ({ field: i.path.join('.') || '(cuerpo)', message: i.message }));

function describe(err) {
  if (err instanceof ZodError) return { status: 400, message: 'Datos no válidos', details: zodDetails(err) };
  if (err.type === 'entity.parse.failed') return { status: 400, message: 'El cuerpo de la petición no es un JSON válido' };
  if (err.name === 'CastError') return { status: 400, message: 'ID no válido' };
  if (err.name === 'ValidationError') return { status: 400, message: err.message };
  if (err.code === 11000) return { status: 409, message: `Ya existe un registro con ese valor: ${JSON.stringify(err.keyValue)}` };
  if (err.status && err.status < 500) return { status: err.status, message: err.message };
  console.error(err);
  return { status: 500, message: 'Error interno del servidor' };
}

export function notFoundHandler(req, res, next) {
  const err = new Error(`No existe la ruta ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
}

// Las rutas /api responden JSON; las vistas, una página de error.
export function errorHandler(err, req, res, next) {
  const { status, message, details } = describe(err);
  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({ status: 'error', error: message, ...(details && { details }) });
  }
  res.status(status).render('error', { title: 'Error', status, message, details });
}
