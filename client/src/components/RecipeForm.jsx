// client/src/components/RecipeForm.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/api';

const RecipeForm = ({ onSuccess, initial = {} }) => {
  const [title, setTitle] = useState(initial.title || '');
  const [description, setDescription] = useState(initial.description || '');
  const [ingredients, setIngredients] = useState(
    initial.ingredients?.length
      ? initial.ingredients
      : [{ name: '', quantity: '' }]
  );
  const [steps, setSteps] = useState(
    initial.steps?.length ? initial.steps : ['']
  );
  const [tags, setTags] = useState(
    (initial.tags && initial.tags.join(',')) || ''
  );
  const [files, setFiles] = useState([]); // new File objects to upload
  const [previews, setPreviews] = useState(initial.images || []); // urls (existing + blob)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // cleanup generated object URLs on unmount
  useEffect(() => {
    return () => {
      previews.forEach((p) => {
        if (p && p.startsWith('blob:')) URL.revokeObjectURL(p);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addIngredient = () =>
    setIngredients((s) => [...s, { name: '', quantity: '' }]);
  const removeIngredient = (i) =>
    setIngredients((s) => s.filter((_, idx) => idx !== i));
  const updateIngredient = (i, field, value) => {
    setIngredients((s) =>
      s.map((it, idx) => (idx === i ? { ...it, [field]: value } : it))
    );
  };

  const addStep = () => setSteps((s) => [...s, '']);
  const removeStep = (i) => setSteps((s) => s.filter((_, idx) => idx !== i));
  const updateStep = (i, value) =>
    setSteps((s) => s.map((it, idx) => (idx === i ? value : it)));

  const handleFileChange = (e) => {
    const chosen = Array.from(e.target.files || []);
    setFiles((s) => [...s, ...chosen]);

    const blobs = chosen.map((f) => URL.createObjectURL(f));
    setPreviews((s) => [...s, ...blobs]);
  };

  const removePreview = (idx) => {
    // if preview corresponds to an uploaded file (blob), remove file too
    const existingCount = initial.images ? initial.images.length : 0;
    setPreviews((s) => s.filter((_, i) => i !== idx));
    if (idx >= existingCount) {
      // remove from files array
      const fileIndex = idx - existingCount;
      setFiles((s) => s.filter((_, i) => i !== fileIndex));
    } else {
      // it's an existing server image — mark for deletion by adding a deletedImages array to FormData
      // we'll handle by including `deletedImages` during submit (server should accept it)
      // to keep simple, push a marker to files state as null; alternatively track deletedExistingImages
      // here we will manage deletedExistingImages
      setDeletedExisting((d) => [...d, previews[idx]]);
    }
  };

  // track existing images user removed (so server can delete them)
  const [deletedExisting, setDeletedExisting] = useState([]);

  const validate = () => {
    if (!title.trim()) return 'Title is required';
    if (ingredients.every((i) => !i.name.trim()))
      return 'Add at least one ingredient';
    if (steps.every((s) => !s.trim())) return 'Add at least one step';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const v = validate();
    if (v) return setError(v);

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append(
        'ingredients',
        JSON.stringify(ingredients.filter((i) => i.name || i.quantity))
      );
      fd.append('steps', JSON.stringify(steps.filter(Boolean)));
      fd.append(
        'tags',
        JSON.stringify(
          tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        )
      );

      // include file uploads
      files.forEach((f) => fd.append('images', f));

      // send list of deleted existing images so server removes them (if your controller supports it)
      if (deletedExisting.length) {
        fd.append('deletedImages', JSON.stringify(deletedExisting));
      }

      const url = initial._id ? `/recipes/${initial._id}` : '/recipes';
      const method = initial._id ? api.put : api.post;

      const res = await method(url, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onSuccess && onSuccess(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to save recipe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-3xl mx-auto bg-white p-6 rounded-xl shadow-md space-y-6"
    >
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-800">
          {initial._id ? 'Edit Recipe' : 'Create Recipe'}
        </h2>
        <p className="text-sm text-gray-500">
          Share your delicious recipe with the community
        </p>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 p-3 rounded">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Title
        </label>
        <input
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          placeholder="e.g. Classic Chocolate Cake"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Short description
        </label>
        <textarea
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          rows={3}
          placeholder="A brief description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {/* Ingredients */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">
            Ingredients
          </label>
          <button
            type="button"
            onClick={addIngredient}
            className="text-sm text-amber-600 hover:underline"
          >
            + Add ingredient
          </button>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Enter ingredient name and quantity separately for better structure.
        </p>

        <div className="space-y-2">
          {ingredients.map((ing, i) => (
            <div key={i} className="flex gap-2">
              <input
                className="flex-2 w-2/3 border rounded-md px-2 py-2 focus:outline-none"
                placeholder="Ingredient (e.g. Flour)"
                value={ing.name}
                onChange={(e) => updateIngredient(i, 'name', e.target.value)}
              />
              <input
                className="flex-1 w-1/3 border rounded-md px-2 py-2 focus:outline-none"
                placeholder="Qty (e.g. 2 cups)"
                value={ing.quantity}
                onChange={(e) =>
                  updateIngredient(i, 'quantity', e.target.value)
                }
              />
              <button
                type="button"
                onClick={() => removeIngredient(i)}
                className="text-sm text-red-500 px-2"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-gray-700">Steps</label>
          <button
            type="button"
            onClick={addStep}
            className="text-sm text-amber-600 hover:underline"
          >
            + Add step
          </button>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Write each step clearly. You can reorder or edit later.
        </p>

        <div className="space-y-2">
          {steps.map((s, i) => (
            <div key={i} className="flex gap-2 items-start">
              <textarea
                className="flex-1 border rounded-md px-2 py-2 focus:outline-none"
                rows={2}
                placeholder={`Step ${i + 1}`}
                value={s}
                onChange={(e) => updateStep(i, e.target.value)}
              />
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => removeStep(i)}
                  className="text-sm text-red-500 px-2"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tags
        </label>
        <input
          className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
          placeholder="dessert, chocolate, quick"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <p className="text-xs text-gray-500 mt-1">
          Comma separated tags help users find your recipe.
        </p>
      </div>

      {/* Images */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Images
        </label>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
        />
        <div className="mt-3 grid grid-cols-3 gap-3">
          {previews.map((p, idx) => (
            <div
              key={idx}
              className="relative h-28 rounded overflow-hidden border"
            >
              <img
                src={p}
                alt={`preview-${idx}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removePreview(idx)}
                className="absolute top-1 right-1 bg-white rounded-full p-1 text-red-500"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {deletedExisting.length > 0 && (
          <div className="text-xs text-gray-500 mt-2">
            Removed {deletedExisting.length} existing image(s) — will be deleted
            on save.
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => {
            // reset to initial state (useful during edit)
            setTitle(initial.title || '');
            setDescription(initial.description || '');
            setIngredients(
              initial.ingredients?.length
                ? initial.ingredients
                : [{ name: '', quantity: '' }]
            );
            setSteps(initial.steps?.length ? initial.steps : ['']);
            setTags((initial.tags && initial.tags.join(',')) || '');
            setFiles([]);
            setPreviews(initial.images || []);
            setDeletedExisting([]);
            setError('');
          }}
          className="px-4 py-2 rounded-md border text-sm"
        >
          Reset
        </button>

        <button
          type="submit"
          disabled={loading}
          className={`px-6 py-2 rounded-md text-white font-medium ${
            loading
              ? 'bg-amber-300 cursor-not-allowed'
              : 'bg-amber-600 hover:bg-amber-700'
          }`}
        >
          {loading
            ? 'Saving...'
            : initial._id
            ? 'Update Recipe'
            : 'Create Recipe'}
        </button>
      </div>
    </form>
  );
};

export default RecipeForm;
