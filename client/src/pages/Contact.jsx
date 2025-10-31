// ContactPage.jsx
// React component (Vite + Tailwind). Default export a component.

import React, { useState } from 'react';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({
    loading: false,
    success: null,
    message: '',
  });

  const backendBase = import.meta.env.VITE_API_BASE_URL || '';

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required.';
    if (!form.email.trim()) e.email = 'Email is required.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email))
      e.email = 'Enter a valid email.';
    if (!form.message.trim()) e.message = 'Message cannot be empty.';
    return e;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const eObj = validate();
    setErrors(eObj);
    if (Object.keys(eObj).length) return;

    try {
      setStatus({ loading: true, success: null, message: '' });

      const res = await fetch(`${backendBase}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Server error');

      setStatus({
        loading: false,
        success: true,
        message: data.message || 'Message sent!',
      });
      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      setStatus({
        loading: false,
        success: false,
        message: err.message || 'Failed to send message.',
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white shadow-md rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold">Contact Us</h2>
          <p className="text-sm text-gray-600">
            Have a question, feedback or want to collaborate? Send us a message
            — we usually reply within 1–2 business days.
          </p>

          <div className="pt-4">
            <h3 className="font-medium">Our office</h3>
            <p className="text-sm text-gray-600">
              123 Example Street
              <br />
              City, State — 400001
            </p>
            <p className="text-sm text-gray-600">
              Email: hello@example.com
              <br />
              Phone: +91 98765 43210
            </p>
          </div>

          <div className="pt-4">
            <h3 className="font-medium">Follow us</h3>
            <div className="flex gap-3 pt-2">
              <a className="text-sm underline" href="#">
                Twitter
              </a>
              <a className="text-sm underline" href="#">
                LinkedIn
              </a>
              <a className="text-sm underline" href="#">
                GitHub
              </a>
            </div>
          </div>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`w-full rounded-lg border p-3 focus:outline-none focus:ring ${
                errors.name ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="Your name"
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className={`w-full rounded-lg border p-3 focus:outline-none focus:ring ${
                errors.email ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="you@domain.com"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Message</label>
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              rows={5}
              className={`w-full rounded-lg border p-3 focus:outline-none focus:ring ${
                errors.message ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="Write your message..."
            />
            {errors.message && (
              <p className="text-red-500 text-xs mt-1">{errors.message}</p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl shadow-sm bg-indigo-600 text-white font-medium disabled:opacity-60"
              disabled={status.loading}
            >
              {status.loading ? 'Sending...' : 'Send Message'}
            </button>

            {status.success === true && (
              <p className="text-green-600 text-sm">{status.message}</p>
            )}
            {status.success === false && (
              <p className="text-red-600 text-sm">{status.message}</p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
