import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="mt-16 bg-gray-50 border-t">
      <div className="max-w-6xl mx-auto px-4 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="text-lg font-semibold text-gray-800">RecipeShare</div>
          <div className="text-sm text-gray-500">Cook • Share • Enjoy</div>
        </div>

        <div className="flex gap-6">
          <div>
            <div className="font-medium text-gray-700">Explore</div>
            <nav className="flex flex-col mt-2 text-sm text-gray-500">
              <Link to="/explore" className="hover:text-gray-700">
                All Recipes
              </Link>
              <Link to="/tags" className="hover:text-gray-700">
                Tags
              </Link>
              <Link to="/popular" className="hover:text-gray-700">
                Popular
              </Link>
            </nav>
          </div>

          <div>
            <div className="font-medium text-gray-700">Company</div>
            <nav className="flex flex-col mt-2 text-sm text-gray-500">
              <Link to="/about" className="hover:text-gray-700">
                About
              </Link>
              <Link to="/contact" className="hover:text-gray-700">
                Contact
              </Link>
              <Link to="/privacy" className="hover:text-gray-700">
                Privacy
              </Link>
            </nav>
          </div>
        </div>

        <div className="text-sm text-gray-500">
          © {new Date().getFullYear()} RecipeShare. Built with ❤️.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
