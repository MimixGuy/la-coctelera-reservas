// Un filtro vacío (?category=) cuenta como no enviado.
const withoutEmpty = (query) => Object.fromEntries(Object.entries(query).filter(([, value]) => value !== ''));

// Valida params, query y body con Zod antes de llegar al controlador.
// Los datos ya validados (y convertidos) quedan en req.valid.
export const validate = (schemas) => (req, res, next) => {
  req.valid = {};
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const input = part === 'query' ? withoutEmpty(req.query) : (req[part] ?? {});
    const result = schemas[part].safeParse(input);
    if (!result.success) return next(result.error);
    req.valid[part] = result.data;
  }
  next();
};
