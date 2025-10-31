// client/src/components/RecipeCard.jsx
import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../contexts/AuthContext';

const small = {
  fontSize: 12,
  color: '#666',
};

const btn = {
  padding: '6px 10px',
  borderRadius: 6,
  border: '1px solid #ddd',
  background: '#fafafa',
  cursor: 'pointer',
};

const RecipeCard = ({ recipe, onUpdated }) => {
  const { user } = useContext(AuthContext);

  // initial states (defensive: recipe may or may not contain arrays)
  const initialLikes = Array.isArray(recipe.likes) ? recipe.likes.length : 0;
  const initialLiked =
    user &&
    Array.isArray(recipe.likes) &&
    recipe.likes.some((id) => String(id) === String(user.id));

  // favorites count may be on recipe.favoritesCount; user.favorites holds saved recipes
  const initialFavCount = recipe.favoritesCount ?? 0;
  const initialFavorited =
    user &&
    Array.isArray(user.favorites) &&
    user.favorites.some((id) => String(id) === String(recipe._id));

  const initialAvgRating = recipe.avgRating ?? 0;

  const [likesCount, setLikesCount] = useState(initialLikes);
  const [liked, setLiked] = useState(Boolean(initialLiked));
  const [favorited, setFavorited] = useState(Boolean(initialFavorited));
  const [favoritesCount, setFavoritesCount] = useState(initialFavCount);
  const [avgRating, setAvgRating] = useState(initialAvgRating);
  const [submitting, setSubmitting] = useState(false);

  // Toggle like
  const handleToggleLike = async () => {
    if (!user) return alert('Please login to like recipes.');
    if (submitting) return;
    setSubmitting(true);

    // optimistic
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikesCount((c) => c + (nextLiked ? 1 : -1));

    try {
      const res = await api.post(`/recipes/${recipe._id}/like`);
      // keep server state (res.data contains liked and likesCount)
      if (res?.data?.likesCount != null) setLikesCount(res.data.likesCount);
      if (res?.data?.liked != null) setLiked(res.data.liked);
      onUpdated && onUpdated(); // notify parent to refresh if desired
    } catch (err) {
      // revert optimistic
      setLiked((v) => !v);
      setLikesCount((c) => (liked ? c + 1 : Math.max(0, c - 1)));
      alert(err.response?.data?.message || 'Failed to update like');
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle favorite (saved)
  const handleToggleFavorite = async () => {
    if (!user) return alert('Please login to save recipes.');
    if (submitting) return;
    setSubmitting(true);

    const nextFav = !favorited;
    setFavorited(nextFav);
    setFavoritesCount((c) => c + (nextFav ? 1 : -1));

    try {
      const res = await api.post(`/recipes/${recipe._id}/favorite`);
      if (res?.data?.favoritesCount != null)
        setFavoritesCount(res.data.favoritesCount);
      if (res?.data?.favorited != null) setFavorited(res.data.favorited);
      // optionally update local user.favorites in context (AuthContext) — out of scope here
      onUpdated && onUpdated();
    } catch (err) {
      setFavorited((v) => !v);
      setFavoritesCount((c) => (favorited ? c + 1 : Math.max(0, c - 1)));
      alert(err.response?.data?.message || 'Failed to update favorite');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit rating
  const submitRating = async (r) => {
    if (!user) return alert('Please login to rate recipes.');
    if (submitting) return;
    setSubmitting(true);

    const prevAvg = avgRating;
    // optimistic: set avg to new rating (not perfect but immediate feedback)
    setAvgRating(r);

    try {
      const res = await api.post(`/recipes/${recipe._id}/rate`, { rating: r });
      if (res?.data?.avgRating != null) setAvgRating(res.data.avgRating);
      onUpdated && onUpdated();
    } catch (err) {
      setAvgRating(prevAvg);
      alert(err.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmitting(false);
    }
  };

  // Render star rating UI (clickable)
  const StarRow = ({ value }) => {
    const stars = [1, 2, 3, 4, 5];
    return (
      <div style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
        {stars.map((n) => (
          <button
            key={n}
            onClick={() => submitRating(n)}
            disabled={!user || submitting}
            title={`${n} star${n > 1 ? 's' : ''}`}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: user ? 'pointer' : 'not-allowed',
              fontSize: 18,
              color: n <= Math.round(value) ? '#f59e0b' : '#cbd5e1', // gold vs gray
              padding: 0,
            }}
          >
            ★
          </button>
        ))}
        <span style={{ marginLeft: 8, color: '#555', fontSize: 13 }}>
          {' '}
          {Number(value || 0).toFixed(1)}
        </span>
      </div>
    );
  };

  return (
    <div style={{ border: '1px solid #ddd', padding: 12, borderRadius: 8 }}>
      <h3 style={{ margin: 0 }}>
        <Link to={`/recipes/${recipe._id}`}>{recipe.title}</Link>
      </h3>

      <p style={{ marginTop: 8 }}>
        {recipe.description?.slice(0, 120)}
        {recipe.description && recipe.description.length > 120 ? '...' : ''}
      </p>

      <div style={{ ...small, marginTop: 6 }}>
        By {recipe.author?.name || 'Unknown'} •{' '}
        {new Date(recipe.createdAt).toLocaleDateString()}
      </div>

      <div
        style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}
      >
        <button
          onClick={handleToggleLike}
          style={btn}
          disabled={!user || submitting}
        >
          {liked ? '♥ Liked' : '♡ Like'} ({likesCount})
        </button>

        <button
          onClick={handleToggleFavorite}
          style={btn}
          disabled={!user || submitting}
        >
          {favorited ? '💾 Saved' : '💾 Save'} ({favoritesCount})
        </button>

        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <StarRow value={avgRating} />
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;
