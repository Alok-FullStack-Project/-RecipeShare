import express from 'express';
import {
  getUserById,
  getAllUsers,
  getMe,
  updateMe,
} from '../controllers/userController.js';
import auth from '../middleware/auth.js';
import multer from '../middleware/upload.js';

const router = express.Router();

// GET all users (optional)
router.get('/', auth, getAllUsers);

// ✅ GET specific user by ID
router.get('/:id', auth, getUserById);

// get current user
router.get('/me', auth, getMe);

// update current user (avatar single file field named "avatar")
router.put('/me', auth, multer.single('avatar'), updateMe);

export default router;
