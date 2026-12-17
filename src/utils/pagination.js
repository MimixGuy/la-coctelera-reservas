// Enlace a otra página conservando el resto de query params (filtros, orden, límite).
export function pageLink(req, page, { absolute = true } = {}) {
  const params = new URLSearchParams(req.query);
  params.set('page', page);
  const path = `${req.baseUrl}${req.path === '/' ? '' : req.path}` || '/';
  return `${absolute ? `${req.protocol}://${req.get('host')}` : ''}${path}?${params}`;
}

// Formato de respuesta paginada de la API.
export function paginatedResponse(req, result) {
  return {
    status: 'success',
    payload: result.docs,
    totalDocs: result.totalDocs,
    limit: result.limit,
    totalPages: result.totalPages,
    prevPage: result.prevPage,
    nextPage: result.nextPage,
    page: result.page,
    hasPrevPage: result.hasPrevPage,
    hasNextPage: result.hasNextPage,
    prevLink: result.hasPrevPage ? pageLink(req, result.prevPage) : null,
    nextLink: result.hasNextPage ? pageLink(req, result.nextPage) : null,
  };
}
