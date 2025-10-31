import React, { useState } from 'react';
import api from '../api/api';

const Rating = ({ recipeId, initial = 0 }) => {
  const [value, setValue] = useState(initial);
  const submit = async (v) => {
    try {
      const res = await api.post(`/recipes/${recipeId}/rate`, { rating: v });
      setValue(res.data.avgRating);
      // you may also update avgRating shown elsewhere using res.data.avgRating
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to rate');
    }
  };
  return (
    <div>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => submit(n)}
          style={{ color: n <= value ? 'gold' : 'gray' }}
        >
          ★
        </button>
      ))}
    </div>
  );
};
export default Rating;
