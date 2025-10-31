import Recipe from '../models/Recipe.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';

// Helper: parse JSON safely
const safeParse = (value, defaultValue = []) => {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : defaultValue;
  } catch {
    return defaultValue;
  }
};

// Create a recipe
export const createRecipe = catchAsync(async (req, res, next) => {
  const { title, description, ingredients, steps, tags, servings, cookTime } =
    req.body;

  const images = req.files
    ? req.files.map((f) => `/uploads/${f.filename}`)
    : [];

  const recipe = await Recipe.create({
    title,
    description,
    ingredients: safeParse(ingredients), // array of objects
    steps: safeParse(steps), // array of strings
    tags: safeParse(tags), // array of strings
    servings,
    cookTime,
    images,
    author: req.user._id,
  });

  res.status(201).json(recipe);
});

// Get all recipes with search, tag filter, pagination
export const getRecipes = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  let filter = {};
  if (req.query.tag) filter.tags = req.query.tag;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const recipes = await Recipe.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'name avatarUrl');

  res.json({ data: recipes });
});

// Get recipe by ID
export const getRecipeById = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.findById(req.params.id).populate(
    'author',
    'name avatarUrl'
  );
  if (!recipe) throw new ApiError(404, 'Recipe not found');
  res.json(recipe);
});

// Update recipe
export const updateRecipe = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, 'Recipe not found');
  if (recipe.author.toString() !== req.user._id.toString())
    throw new ApiError(403, 'Forbidden');

  const updates = { ...req.body };

  // Parse arrays safely
  if (updates.ingredients) updates.ingredients = safeParse(updates.ingredients);
  if (updates.steps) updates.steps = safeParse(updates.steps);
  if (updates.tags) updates.tags = safeParse(updates.tags);

  // Handle images
  if (req.files)
    updates.images = req.files.map((f) => `/uploads/${f.filename}`);

  Object.assign(recipe, updates);
  await recipe.save();
  res.json(recipe);
});

// Delete recipe
export const deleteRecipe = catchAsync(async (req, res, next) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, 'Recipe not found');
  if (recipe.author.toString() !== req.user._id.toString())
    throw new ApiError(403, 'Forbidden');

  await recipe.remove();
  res.json({ message: 'Recipe deleted' });
});

export const toggleLike = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, 'Recipe not found');

  const already = recipe.likes.some((l) => l.toString() === userId.toString());
  if (already) {
    recipe.likes = recipe.likes.filter(
      (l) => l.toString() !== userId.toString()
    );
  } else {
    recipe.likes.push(userId);
  }

  await recipe.save();
  res.json({ likesCount: recipe.likes.length, liked: !already });
});

/**
 * Toggle favorite for current user
 * POST /api/recipes/:id/favorite
 * stored on User.favorites array
 */
export const toggleFavorite = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const recipeId = req.params.id;

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  const already = user.favorites.some(
    (f) => f.toString() === recipeId.toString()
  );
  if (already) {
    user.favorites = user.favorites.filter(
      (f) => f.toString() !== recipeId.toString()
    );
  } else {
    user.favorites.push(recipeId);
  }

  await user.save();

  // Optional: update aggregate favoritesCount on recipe
  const recipe = await Recipe.findById(recipeId);
  if (recipe) {
    recipe.favoritesCount = await User.countDocuments({
      favorites: recipe._id,
    });
    await recipe.save();
  }

  res.json({
    favorited: !already,
    favoritesCount: recipe ? recipe.favoritesCount : null,
  });
});

/**
 * Add or update a rating for a recipe
 * POST /api/recipes/:id/rate  with body { rating: 1..5 }
 */
export const rateRecipe = catchAsync(async (req, res) => {
  const userId = req.user._id;
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, 'Recipe not found');

  const { rating } = req.body;
  const num = parseInt(rating, 10);
  if (!num || num < 1 || num > 5)
    throw new ApiError(400, 'Rating must be 1..5');

  // check if user already rated
  const existingIndex = recipe.ratings.findIndex(
    (r) => r.user.toString() === userId.toString()
  );
  if (existingIndex >= 0) {
    // update existing rating
    recipe.ratings[existingIndex].rating = num;
  } else {
    recipe.ratings.push({ user: userId, rating: num });
  }

  // recompute avgRating
  const sum = recipe.ratings.reduce((s, r) => s + (r.rating || 0), 0);
  recipe.avgRating = recipe.ratings.length
    ? +(sum / recipe.ratings.length).toFixed(2)
    : 0;

  await recipe.save();

  res.json({
    avgRating: recipe.avgRating,
    ratingsCount: recipe.ratings.length,
  });
});
