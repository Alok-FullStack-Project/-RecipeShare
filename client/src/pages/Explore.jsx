// client/src/pages/Explore.jsx
import React, { useEffect, useState } from 'react';
import api from '../api/api';
import RecipeCard from '../components/RecipeCard';

const SORT_OPTIONS = [
  { label: 'Newest', val: 'newest' },
  { label: 'Most liked', val: 'liked' },
  { label: 'Top rated', val: 'rating' },
  { label: 'Popular', val: 'popular' },
];

const Explore = () => {
  const [recipes, setRecipes] = useState([]);
  const [tags, setTags] = useState([]); // available tags from server (optional)
  const [query, setQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  // Fetch available tags (optional endpoint)
  useEffect(() => {
    let mounted = true;
    api
      .get('/recipes/tags')
      .then((res) => {
        if (!mounted) return;
        setTags(res.data || []);
      })
      .catch(() => {
        // ignore non-fatal
      });
    return () => (mounted = false);
  }, []);

  useEffect(() => {
    // reset when filters change
    setRecipes([]);
    setPage(1);
    setHasMore(true);
    fetchRecipes(1, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, selectedTags, sort]);

  const fetchRecipes = async (pageToFetch = page, replace = false) => {
    if (!hasMore && !replace) return;
    setLoading(true);
    setError('');
    try {
      const params = {
        page: pageToFetch,
        limit,
      };
      if (query) params.search = query;
      if (selectedTags.length) params.tag = selectedTags.join(',');
      if (sort) params.sort = sort; // backend should support this param mapping
      const res = await api.get('/recipes', { params });
      const data = res.data.data || res.data;
      if (replace) setRecipes(data);
      else setRecipes((prev) => [...prev, ...data]);

      // determine hasMore: simple heuristic using length
      setHasMore((data.length || 0) === limit);
      setPage(pageToFetch + 1);
    } catch (err) {
      console.error(err);
      setError('Failed to load recipes');
    } finally {
      setLoading(false);
    }
  };

  const toggleTag = (t) => {
    setSelectedTags((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const clearFilters = () => {
    setSelectedTags([]);
    setQuery('');
    setSort('newest');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-orange-50 py-10">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Explore Recipes
            </h1>
            <p className="text-gray-500 mt-1">
              Discover trending and tasty recipes from the community
            </p>
          </div>

          <div className="flex gap-3 items-center w-full lg:w-auto">
            <div className="flex items-center bg-white rounded-md overflow-hidden border shadow-sm">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recipes, ingredients, tags..."
                className="px-4 py-2 w-72 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    fetchRecipes(1, true);
                  }
                }}
              />
              <button
                onClick={() => {
                  setRecipes([]);
                  setPage(1);
                  fetchRecipes(1, true);
                }}
                className="px-4 bg-amber-500 text-white font-medium"
              >
                Search
              </button>
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-2 rounded-md border bg-white"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.val} value={s.val}>
                  {s.label}
                </option>
              ))}
            </select>

            <button
              onClick={clearFilters}
              className="px-3 py-2 rounded-md border bg-white text-sm"
            >
              Clear
            </button>
          </div>
        </div>

        {/* Tags filter */}
        <div className="mb-6">
          <div className="flex items-center gap-2 flex-wrap">
            {/* If server returned tags */}
            {tags.length > 0
              ? tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`px-3 py-1 rounded-full text-sm border ${
                      selectedTags.includes(t)
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-gray-700'
                    }`}
                  >
                    #{t}
                  </button>
                ))
              : // fallback popular tags
                [
                  'dessert',
                  'vegan',
                  'quick',
                  'chicken',
                  'bake',
                  'breakfast',
                ].map((t) => (
                  <button
                    key={t}
                    onClick={() => toggleTag(t)}
                    className={`px-3 py-1 rounded-full text-sm border ${
                      selectedTags.includes(t)
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-gray-700'
                    }`}
                  >
                    #{t}
                  </button>
                ))}
          </div>
        </div>

        {/* Grid */}
        <div>
          {error && <div className="text-red-600 mb-4">{error}</div>}

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.map((r) => (
              <RecipeCard
                key={r._id}
                recipe={r}
                onUpdated={() => {
                  /* optional refresh handler */
                }}
              />
            ))}
          </div>

          {/* Loading / empty */}
          {loading && (
            <div className="text-center py-8 text-gray-500">Loading...</div>
          )}
          {!loading && recipes.length === 0 && (
            <div className="text-center py-12 text-gray-500 bg-white border rounded-lg">
              No recipes found — try different filters.
            </div>
          )}

          {/* Load more */}
          {hasMore && !loading && recipes.length > 0 && (
            <div className="mt-8 text-center">
              <button
                onClick={() => fetchRecipes(page)}
                className="px-6 py-2 bg-amber-600 text-white rounded-md hover:bg-amber-700"
              >
                Load more
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Explore;
