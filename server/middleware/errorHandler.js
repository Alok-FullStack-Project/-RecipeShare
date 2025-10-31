export default (err, req, res, next) => {
  console.error(err);

  // Handle known operational errors
  if (err.isOperational) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }

  // Handle duplicate key errors (e.g., email)
  if (err.code && err.code === 11000) {
    const field = Object.keys(err.keyValue);
    return res.status(400).json({ message: `${field} already exists` });
  }

  // Default to 500 server error
  res.status(500).json({ message: 'Internal Server Error' });
};
