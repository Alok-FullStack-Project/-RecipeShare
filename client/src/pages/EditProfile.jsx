// client/src/pages/EditProfile.jsx
import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { AuthContext } from '../contexts/AuthContext';

const EditProfile = () => {
  const { user, setUser } = useContext(AuthContext); // assume AuthContext exposes setter
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarFile, setAvatarFile] = useState(null); // new file to upload
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatarUrl || '/uploads/default-avatar.png'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();
  const backendUrl = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    // If user object updates externally (e.g. login), reflect that.
    setName(user?.name || '');
    setBio(user?.bio || '');
    setAvatarPreview(user?.avatarUrl || '/uploads/default-avatar.png');
  }, [user]);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }
    setAvatarFile(f);
    const url = URL.createObjectURL(f);
    setAvatarPreview(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Name is required');

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', name.trim());
      fd.append('bio', bio.trim());
      if (avatarFile) fd.append('avatar', avatarFile);

      // Endpoint updates current user — requires auth cookie / header
      const res = await api.put('/users/me', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      // Update AuthContext with new user data (if your context allows)
      if (res.data) {
        setUser && setUser(res.data);
      }

      nav(`/profile/${res.data._id || res.data.id}`);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl bg-white rounded-xl shadow p-6 space-y-6"
      >
        <h2 className="text-2xl font-semibold text-gray-800">
          Edit Profile - {user.name} - {user.bio}
        </h2>

        {error && (
          <div className="text-red-600 bg-red-50 p-2 rounded">{error}</div>
        )}

        <div className="flex items-center gap-6">
          <div className="w-28 h-28 rounded-lg overflow-hidden border">
            <img
              src={`${backendUrl}${avatarPreview}`}
              alt="avatar preview"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700">
              Change avatar
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="mt-2"
            />
            <p className="text-xs text-gray-500 mt-1">
              JPG, PNG. Recommend 500×500px. Max 2MB.
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-2 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            className="w-full mt-2 border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="A short bio about you..."
          />
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              // reset to last saved
              setName(user?.name || '');
              setBio(user?.bio || '');
              setAvatarFile(null);
              setAvatarPreview(user?.avatarUrl || '/default-avatar.png');
              setError('');
            }}
            className="px-4 py-2 border rounded text-sm"
          >
            Reset
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 rounded text-white font-medium ${
              loading
                ? 'bg-amber-300 cursor-not-allowed'
                : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
