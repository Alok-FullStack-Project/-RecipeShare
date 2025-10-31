import User from '../models/User.js';
import { catchAsync } from '../utils/catchAsync.js';

// ✅ Get user by ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Optional: list all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/users/me
export const getMe = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) throw new ApiError(404, 'User not found');
  res.json(user);
});

// PUT /api/users/me
export const updateMe = catchAsync(async (req, res) => {
  const updates = {};
  if ('name' in req.body) updates.name = req.body.name;
  if ('bio' in req.body) updates.bio = req.body.bio;

  // if avatar uploaded, set its path (publicly served via /uploads)
  if (req.file) {
    // store relative path accessible by client, eg '/uploads/123.jpg'
    updates.avatarUrl = `/uploads/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
  }).select('-password');
  if (!user) throw new ApiError(404, 'User not found');
  res.json(user);
});


