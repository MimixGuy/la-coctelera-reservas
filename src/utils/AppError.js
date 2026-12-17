// Error con código HTTP: lo lanzan las capas de negocio y lo traduce el middleware de errores.
export class AppError extends Error {
  constructor(status, message) {
    super(message);
    this.name = 'AppError';
    this.status = status;
  }
}

export const notFound = (message) => new AppError(404, message);
export const conflict = (message) => new AppError(409, message);
