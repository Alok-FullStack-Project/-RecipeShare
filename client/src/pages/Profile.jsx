// client/src/pages/Profile.jsx
import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/api';
import RecipeCard from '../components/RecipeCard';
import { AuthContext } from '../contexts/AuthContext';

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useContext(AuthContext);

  const [user, setUser] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const backendUrl = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    let mounted = true;
    const fetchData = async () => {
      setLoading(true);
      setErr('');
      try {
        const res = await api.get(`/users/${id}`);
        if (!mounted) return;
        setUser(res.data);

        const rec = await api.get('/recipes', {
          params: { user: id, limit: 24 },
        });
        if (!mounted) return;
        setRecipes(rec.data.data || rec.data);
      } catch (error) {
        console.error(error);
        if (!mounted) return;
        setErr(error.response?.data?.message || 'Failed to load profile');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="h-6 bg-gray-200 rounded w-72" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-red-600">
        {err}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-600">
        User not found.
      </div>
    );
  }

  const isOwner =
    currentUser && String(currentUser.id) === String(user._id || user.id);

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col md:flex-row gap-6 items-center">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <img
            src={`${backendUrl}${user.avatarUrl || 'default-avatar.png'}`}
            alt={user.name}
            className="w-28 h-28 rounded-xl object-cover border"
          />
        </div>

        {/* Info */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">
                {user.name}
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                {user.bio || 'No bio yet.'}
              </p>
              <div className="mt-3 flex items-center gap-4 text-sm text-gray-600">
                <div>
                  <strong className="text-gray-800">{recipes.length}</strong>{' '}
                  Recipes
                </div>
                {Array.isArray(user.favorites) && (
                  <div>
                    <strong className="text-gray-800">
                      {user.favorites.length}
                    </strong>{' '}
                    Saved
                  </div>
                )}
                {user.joinedAt && (
                  <div>
                    Joined {new Date(user.joinedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isOwner ? (
                <Link
                  to={`/profile/edit/${user._id}`}
                  className="px-4 py-2 rounded-md bg-amber-500 text-white text-sm hover:bg-amber-600"
                >
                  Edit Profile
                </Link>
              ) : (
                // Placeholder for follow/favorite user action — implement if you want
                <button className="px-4 py-2 rounded-md border border-gray-200 text-sm hover:bg-gray-50">
                  Follow
                </button>
              )}
            </div>
          </div>

          {/* Optional social links or badges */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {user.location && (
              <span className="text-sm text-gray-500">📍 {user.location}</span>
            )}
            {user.website && (
              <a
                href={user.website}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-amber-600 hover:underline"
              >
                Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Recipes section */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">
            {isOwner ? 'Your Recipes' : `${user.name}'s Recipes`}
          </h2>
          <div className="text-sm text-gray-600">
            {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
          </div>
        </div>

        {recipes.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-6 text-center text-gray-600">
            No recipes yet.
            {isOwner && (
              <div className="mt-4">
                <Link
                  className="px-4 py-2 bg-amber-500 text-white rounded-md"
                  to="/create"
                >
                  Create your first recipe
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((r) => (
              <RecipeCard key={r._id} recipe={r} />
            ))}
          </div>
        )}
      </div>

      {/* Favorites preview (if available) */}
      {Array.isArray(user.favorites) && user.favorites.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Saved Recipes
            </h3>
            <Link
              to={`/profile/${user._id}/favorites`}
              className="text-sm text-amber-600 hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {user.favorites.slice(0, 6).map((favId) => (
              // simple fetch each favorite recipe inline (could be optimized server side)
              <SavedRecipePreview key={favId} recipeId={favId} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const SavedRecipePreview = ({ recipeId }) => {
  const [r, setR] = useState(null);

  useEffect(() => {
    let mounted = true;
    api
      .get(`/recipes/${recipeId}`)
      .then((res) => {
        if (mounted) setR(res.data);
      })
      .catch(() => {
        if (mounted) setR(null);
      });
    return () => {
      mounted = false;
    };
  }, [recipeId]);

  if (!r) return <div className="h-40 bg-gray-50 rounded-lg border" />;

  return (
    <Link
      to={`/recipes/${r._id}`}
      className="block bg-white rounded-lg shadow-sm overflow-hidden"
    >
      {r.images?.[0] ? (
        <img
          src={r.images[0]}
          alt={r.title}
          className="h-40 w-full object-cover"
        />
      ) : (
        <div className="h-40 w-full bg-gray-100 flex items-center justify-center text-gray-400">
          No Image
        </div>
      )}
      <div className="p-3">
        <div className="font-medium text-gray-800">{r.title}</div>
        <div className="text-sm text-gray-500 mt-1">
          {r.description?.slice(0, 80)}
        </div>
      </div>
    </Link>
  );
};

export default Profile;
