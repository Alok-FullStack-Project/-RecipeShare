// client/src/pages/RecipeDetail.jsx
import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/api';
import CommentList from '../components/CommentList';
import { AuthContext } from '../contexts/AuthContext';

const RecipeDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const nav = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mainImageIndex, setMainImageIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const fetchRecipe = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/recipes/${id}`);
      setRecipe(res.data);
      setMainImageIndex(0);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to load recipe');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="animate-pulse space-y-4">
          <div className="h-64 bg-gray-200 rounded" />
          <div className="h-6 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-red-600">
        {error || 'Recipe not found'}
      </div>
    );
  }

  const isOwner =
    user &&
    String(user.id) ===
      String(recipe.author?._id || recipe.author?._id || recipe.author);

  // Mutation handlers
  const toggleLike = async () => {
    if (!user) return alert('Please login to like recipes.');
    setSubmitting(true);
    try {
      const res = await api.post(`/recipes/${id}/like`);
      // server returns likesCount and liked
      if (res?.data) {
        // refresh recipe to get latest state (simple approach)
        await fetchRecipe();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update like');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleFavorite = async () => {
    if (!user) return alert('Please login to save recipes.');
    setSubmitting(true);
    try {
      const res = await api.post(`/recipes/${id}/favorite`);
      if (res?.data) await fetchRecipe();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update favorite');
    } finally {
      setSubmitting(false);
    }
  };

  const submitRating = async (value) => {
    if (!user) return alert('Please login to rate recipes.');
    setSubmitting(true);
    try {
      const res = await api.post(`/recipes/${id}/rate`, { rating: value });
      if (res?.data) await fetchRecipe();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  // small helpers
  const formatDate = (d) => new Date(d).toLocaleDateString();
  const mainImage = recipe.images?.[mainImageIndex];

  const backendUrl = import.meta.env.VITE_API_BASE_URL;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
          {/* Left column: images */}
          <div className="lg:col-span-1">
            <div className="rounded-lg overflow-hidden border">
              {mainImage ? (
                <img
                  src={`${backendUrl}${mainImage}`}
                  alt={recipe.title}
                  className="w-full h-64 object-cover"
                />
              ) : (
                <div className="w-full h-64 bg-gray-100 flex items-center justify-center text-gray-400">
                  No image
                </div>
              )}
            </div>

            {/* thumbnails */}
            {recipe.images && recipe.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {recipe.images.map((src, idx) => (
                  <button
                    key={idx}
                    onClick={() => setMainImageIndex(idx)}
                    className={`w-20 h-16 flex-shrink-0 rounded overflow-hidden border ${
                      idx === mainImageIndex
                        ? 'ring-2 ring-amber-400'
                        : 'border-gray-200'
                    }`}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img
                      src={src}
                      alt={`thumb-${idx}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Author card */}
            <div className="mt-6 border rounded-lg p-4">
              <div className="flex items-center gap-3">
                <img
                  src={
                    recipe.author?.avatarUrl
                      ? `${backendUrl}${recipe.author.avatarUrl}`
                      : '/default-avatar.png'
                  }
                  alt={recipe.author?.name}
                  className="w-12 h-12 rounded-full object-cover border"
                />
                <div>
                  <div className="text-sm font-semibold">
                    {recipe.author?.name || 'Unknown'}
                  </div>
                  <div className="text-xs text-gray-500">
                    Posted {formatDate(recipe.createdAt)}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 items-center">
                <button
                  onClick={toggleLike}
                  disabled={submitting}
                  className="px-3 py-1 rounded-md border text-sm hover:bg-gray-50"
                >
                  {Array.isArray(recipe.likes) &&
                  user &&
                  recipe.likes.some((l) => String(l) === String(user.id))
                    ? '♥ Liked'
                    : '♡ Like'}{' '}
                  <span className="text-gray-600">
                    ({recipe.likes?.length ?? 0})
                  </span>
                </button>

                <button
                  onClick={toggleFavorite}
                  disabled={submitting}
                  className="px-3 py-1 rounded-md border text-sm hover:bg-gray-50"
                >
                  {user &&
                  user.favorites &&
                  user.favorites.some((f) => String(f) === String(recipe._id))
                    ? '💾 Saved'
                    : '💾 Save'}{' '}
                  <span className="text-gray-600">
                    ({recipe.favoritesCount ?? 0})
                  </span>
                </button>

                {isOwner && (
                  <button
                    onClick={() => nav(`/edit/${recipe._id}`)}
                    className="px-3 py-1 rounded-md bg-amber-500 text-white text-sm hover:bg-amber-600"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Rating */}
              <div className="mt-4">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() => submitRating(n)}
                        disabled={submitting}
                        title={`Rate ${n}`}
                        className="text-2xl"
                        style={{
                          color:
                            n <= Math.round(recipe.avgRating || 0)
                              ? '#f59e0b'
                              : '#cbd5e1',
                        }}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                  <div className="text-sm text-gray-600">
                    {Number(recipe.avgRating || 0).toFixed(1)} (
                    {recipe.ratings?.length ?? 0})
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: content */}
          <div className="lg:col-span-2">
            <h1 className="text-2xl font-semibold text-gray-800">
              {recipe.title}
            </h1>
            <p className="text-gray-600 mt-2">{recipe.description}</p>

            {/* tags */}
            {recipe.tags && recipe.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {recipe.tags.map((t) => (
                  <span
                    key={t}
                    className="text-xs px-2 py-1 bg-amber-100 text-amber-700 rounded-full"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Ingredients */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-2">Ingredients</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-700">
                  {(recipe.ingredients || []).map((ing, i) => {
                    // ing may be object { name, qty } or string
                    const name = typeof ing === 'string' ? ing : ing.name;
                    const qty =
                      typeof ing === 'string'
                        ? ''
                        : ing.qty || ing.quantity || '';
                    return (
                      <li key={i}>
                        <span className="font-medium">{name}</span>
                        {qty && <span className="text-gray-500"> — {qty}</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Steps */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-800 mb-2">Steps</h4>
                <ol className="list-decimal list-inside space-y-2 text-gray-700">
                  {(recipe.steps || []).map((s, i) => (
                    <li key={i} className="whitespace-pre-wrap">
                      {s}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Misc */}
            <div className="mt-6 flex gap-4 items-center text-sm text-gray-600">
              {recipe.servings && (
                <div>
                  Serves:{' '}
                  <strong className="text-gray-800">{recipe.servings}</strong>
                </div>
              )}
              {recipe.cookTime && (
                <div>
                  Cook time:{' '}
                  <strong className="text-gray-800">
                    {recipe.cookTime} mins
                  </strong>
                </div>
              )}
            </div>

            {/* Comments */}
            <div className="mt-8">
              <CommentList recipeId={id} key={`comments-${id}`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetail;
