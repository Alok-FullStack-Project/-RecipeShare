import React, { useEffect, useState } from 'react';
import api from '../api/api';
import RecipeCard from '../components/RecipeCard';

const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/recipes', { params: { search: q } });
      setRecipes(res.data.data || res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    fetchRecipes();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-yellow-50 p-6">
      {/* Page Header */}
      <div className="max-w-5xl mx-auto text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          🍲 Delicious Recipes
        </h1>
        <p className="text-gray-600">
          Discover and share mouth-watering recipes from around the world!
        </p>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="flex justify-center mb-10 max-w-lg mx-auto"
      >
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for a recipe..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-l-md focus:ring-2 focus:ring-orange-400 focus:outline-none"
        />
        <button
          type="submit"
          className="px-6 py-2 bg-orange-500 text-white font-semibold rounded-r-md hover:bg-orange-600 transition-colors"
        >
          Search
        </button>
      </form>

      {/* Recipe Grid */}
      <div className="max-w-6xl mx-auto">
        {loading ? (
          <div className="text-center text-gray-500 py-10">
            Loading recipes...
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center text-gray-500 py-10">
            No recipes found. Try a different keyword 🍳
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((r) => (
              <div
                key={r._id}
                className="transform transition-all hover:scale-[1.02]"
              >
                <RecipeCard recipe={r} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
