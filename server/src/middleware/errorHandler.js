export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, _req, res, _next) {
  console.error('[API Error]', err);
  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: err.errors?.[0]?.message || 'Validation failed',
      details: err.errors,
    });
  }
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Internal server error',
  });
}
