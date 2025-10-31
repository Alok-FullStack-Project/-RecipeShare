// client/src/pages/About.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const About = () => {
  const backendUrl = import.meta.env.VITE_API_BASE_URL;
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          About <span className="text-amber-600">TastyShare</span>
        </h1>
        <p className="text-gray-600 text-lg leading-relaxed max-w-3xl mx-auto">
          Welcome to <strong>TastyShare</strong> — your go-to recipe community
          where food lovers come together to discover, share, and celebrate the
          joy of cooking. Whether you're a home chef or a beginner, we make it
          simple to share your culinary creations with the world.
        </p>
      </section>

      {/* Mission Section */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="bg-white shadow-md rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Our Mission
          </h2>
          <p className="text-gray-600 leading-relaxed max-w-3xl mx-auto">
            We believe that food brings people together. Our mission is to make
            it easy for everyone to share recipes, inspire others, and explore
            diverse cuisines from around the world. From family traditions to
            modern fusions, every recipe has a story — and we help you tell it.
          </p>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-6xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-semibold text-gray-800 text-center mb-10">
          What Makes Us Special
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              title: 'Share Your Recipes',
              desc: 'Easily upload and share your favorite dishes with step-by-step instructions and photos.',
              icon: '🍳',
            },
            {
              title: 'Discover New Flavors',
              desc: 'Explore recipes from home cooks and chefs worldwide, customized to your taste.',
              icon: '🌍',
            },
            {
              title: 'Connect With Foodies',
              desc: 'Comment, rate, and like recipes. Join a growing community of passionate food lovers.',
              icon: '💬',
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="bg-white shadow-md rounded-xl p-6 text-center hover:shadow-lg transition-shadow"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="font-semibold text-gray-800 text-lg mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Team Section */}
      <section className="bg-amber-50 py-16">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-semibold text-gray-800 mb-10">
            Meet the Creator
          </h2>
          <div className="flex flex-col items-center">
            <img
              src={`${backendUrl}/uploads/default-avatar.png`}
              alt="Creator"
              className="w-24 h-24 rounded-full object-cover border border-amber-300 mb-4"
            />
            <h3 className="font-semibold text-gray-800">Alok Kumar</h3>
            <p className="text-gray-500 text-sm mb-3">
              Developer & Food Enthusiast
            </p>
            <p className="text-gray-600 max-w-md mx-auto">
              I built TastyShare to bring food lovers together through
              technology. Cooking isn’t just about recipes — it’s about sharing
              happiness, creativity, and culture.
            </p>
          </div>
        </div>
      </section>

      {/* Call-to-Action */}
      <section className="max-w-5xl mx-auto text-center py-16">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">
          Ready to share your first recipe?
        </h2>
        <p className="text-gray-600 mb-6">
          Join our growing community of passionate home cooks today.
        </p>
        <Link
          to="/register"
          className="px-6 py-3 bg-amber-600 text-white rounded-md hover:bg-amber-700 transition-colors"
        >
          Get Started
        </Link>
      </section>
    </div>
  );
};

export default About;
