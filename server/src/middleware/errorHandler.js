export function notFound(req, res) {
  res.status(404).json({ message: 'Not found' });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ message: 'Already exists (duplicate value)' });
  res.status(err.status || 500).json({ message: err.message || 'Something went wrong' });
}
