import React, { useState, useEffect, useContext } from 'react';
import api from '../api/api';
import { AuthContext } from '../contexts/AuthContext';

const CommentList = ({ recipeId }) => {
  const { user } = useContext(AuthContext);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/comments/${recipeId}`);
      setComments(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [recipeId]);

  const submitComment = async (e) => {
    e.preventDefault();
    if (!user) return alert('Please login to comment');
    if (!newComment.trim()) return;

    try {
      const res = await api.post(`/comments/${recipeId}`, {
        text: newComment,
      });
      setComments([...comments, res.data]);
      setNewComment('');
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || 'Failed to post comment');
    }
  };

  return (
    <div className="mt-10 border-t pt-6">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">
        Comments ({comments.length})
      </h3>

      {/* Comment input box */}
      <form
        onSubmit={submitComment}
        className="bg-gray-50 p-4 rounded-lg border mb-6"
      >
        <textarea
          className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
          rows={3}
          placeholder="Write your comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <div className="flex justify-end mt-3">
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
          >
            Post Comment
          </button>
        </div>
      </form>

      {/* Comment list */}
      {loading ? (
        <div className="text-gray-500 text-sm">Loading comments...</div>
      ) : comments.length === 0 ? (
        <div className="text-gray-500 text-sm">No comments yet.</div>
      ) : (
        <div className="space-y-4">
          {comments.map((c) => (
            <div
              key={c._id}
              className="border border-gray-200 p-3 rounded-lg bg-white shadow-sm"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-gray-800">
                  {c.author?.name || 'Anonymous'}
                </span>
                <span className="text-xs text-gray-500">
                  {new Date(c.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-gray-700 text-sm whitespace-pre-wrap">
                {c.text}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentList;
