import Comment from '../models/Comment.js';
import Recipe from '../models/Recipe.js';
import ApiError from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';

// Create a comment
export const addComment = catchAsync(async (req, res, next) => {
  const { recipeId } = req.params;
  const { text } = req.body;

  const recipe = await Recipe.findById(recipeId);
  if (!recipe) return next(new ApiError(404, 'Recipe not found'));

  const comment = await Comment.create({
    text,
    author: req.user._id,
    recipe: recipeId,
  });

  res.status(201).json(comment);
});

// Get all comments for a recipe
export const getComments = catchAsync(async (req, res) => {
  const { recipeId } = req.params;

  const comments = await Comment.find({ recipe: recipeId })
    .populate('author', 'name email avatarUrl')
    .sort({ createdAt: -1 });

  console.log(comments);

  res.json(comments);
});

// Delete a comment
export const deleteComment = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const comment = await Comment.findById(id);

  if (!comment) return next(new ApiError(404, 'Comment not found'));
  if (comment.author.toString() !== req.user._id.toString())
    return next(new ApiError(403, 'You can delete only your own comments'));

  await comment.deleteOne();
  res.json({ message: 'Comment deleted successfully' });
});
