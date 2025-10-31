import React, { useState } from 'react';
import api from '../api/api';

const LikeButton = ({ recipeId, initialLiked = false, initialCount = 0 }) => {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await api.post(`/recipes/${recipeId}/like`);
      setLiked(res.data.liked);
      setCount(res.data.likesCount);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className="px-3 py-1 bg-gray-100 rounded"
    >
      {liked ? '♥ Liked' : '♡ Like'} ({count})
    </button>
  );
};

export default LikeButton;
