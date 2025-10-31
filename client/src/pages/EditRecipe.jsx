import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/api';
import RecipeForm from '../components/RecipeForm';

const EditRecipe = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const [initial, setInitial] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      const res = await api.get(`/recipes/${id}`);
      setInitial(res.data);
    };
    fetch();
  }, [id]);

  if (!initial) return <div>Loading...</div>;

  return (
    <div>
      <h2>Edit Recipe</h2>
      <RecipeForm
        initial={initial}
        onSuccess={(r) => nav(`/recipes/${r._id}`)}
      />
    </div>
  );
};

export default EditRecipe;
