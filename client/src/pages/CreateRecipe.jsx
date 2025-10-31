import React from 'react';
import { useNavigate } from 'react-router-dom';
import RecipeForm from '../components/RecipeForm';

const CreateRecipe = () => {
  const nav = useNavigate();

  return (
    <div>
      <RecipeForm onSuccess={(r) => nav(`/recipes/${r._id}`)} />
    </div>
  );
};

export default CreateRecipe;
