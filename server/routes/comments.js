import express from 'express';
import auth from '../middleware/auth.js';
import {
  addComment,
  getComments,
  deleteComment,
} from '../controllers/commentController.js';

const router = express.Router();

// Comments for a recipe
router.get('/:recipeId', getComments);
router.post('/:recipeId', auth, addComment);
router.delete('/:id', auth, deleteComment);

export default router;
