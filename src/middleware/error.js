function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

function errorHandler(err, req, res, next) {
  if (err.name === 'MulterError') {
    const messages = {
      LIMIT_FILE_SIZE: 'File too large',
      LIMIT_FILE_COUNT: 'Too many files (max 5)',
      LIMIT_UNEXPECTED_FILE: 'Unexpected file field: use "media"',
    };
    return res.status(400).json({ message: messages[err.code] || err.message });
  }
  console.error(err);
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid ID' });
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
}

module.exports = { notFound, errorHandler };