import express from 'express';
import auth from '../middleware/auth.js';
import {
  createRecipe,
  getRecipes,
  getRecipeById,
  updateRecipe,
  deleteRecipe,
  toggleLike,
  toggleFavorite,
  rateRecipe,
} from '../controllers/recipeController.js';
import multer from '../middleware/upload.js';

const router = express.Router();

// Public
router.get('/', getRecipes);
router.get('/:id', getRecipeById);

// Protected
router.post('/', auth, multer.array('images', 5), createRecipe);
router.put('/:id', auth, multer.array('images', 5), updateRecipe);
router.delete('/:id', auth, deleteRecipe);

router.post('/:id/like', auth, toggleLike); // toggle like
router.post('/:id/favorite', auth, toggleFavorite); // toggle favorite for current user
router.post('/:id/rate', auth, rateRecipe); // rate or update rating

export default router;
