import React, { useState } from 'react';
import api from '../api/api';

const FavoriteButton = ({
  recipeId,
  initialFavorited = false,
  initialCount = 0,
}) => {
  const [fav, setFav] = useState(initialFavorited);
  const [count, setCount] = useState(initialCount);
  const toggleFav = async () => {
    try {
      const res = await api.post(`/recipes/${recipeId}/favorite`);
      setFav(res.data.favorited);
      if (res.data.favoritesCount != null) setCount(res.data.favoritesCount);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update favorite');
    }
  };
  return (
    <button onClick={toggleFav}>
      {fav ? 'Saved' : 'Save'} ({count})
    </button>
  );
};

export default FavoriteButton;
