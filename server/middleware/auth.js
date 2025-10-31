import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

const auth = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return next(new ApiError(401, 'No token provided'));

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return next(new ApiError(401, 'User not found'));
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid token'));
  }
};

export default auth;
