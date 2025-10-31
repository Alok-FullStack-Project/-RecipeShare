import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    nav('/');
  };

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-amber-400 rounded-md flex items-center justify-center text-white font-bold">
                R
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-semibold text-gray-800">
                  RecipeShare
                </div>
                <div className="text-xs text-gray-500">
                  Cook • Share • Enjoy
                </div>
              </div>
            </Link>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-4">
            <Link to="/" className="text-sm text-gray-700 hover:text-amber-600">
              Home
            </Link>
            <Link
              to="/create"
              className="text-sm text-gray-700 hover:text-amber-600"
            >
              Create
            </Link>
            <Link
              to="/explore"
              className="text-sm text-gray-700 hover:text-amber-600"
            >
              Explore
            </Link>
            <Link
              to="/about"
              className="text-sm text-gray-700 hover:text-amber-600"
            >
              About
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* simple search icon/link 
            <Link
              to="/search"
              className="hidden sm:inline-flex items-center px-3 py-1 rounded-md text-sm bg-gray-100 hover:bg-gray-200"
            >
              🔎 Search
            </Link>*/}

            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to={`/profile/${user.id}`}
                  className="text-sm text-gray-700 hover:text-amber-600"
                >
                  {user.name}
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1 rounded-md bg-amber-500 text-white text-sm hover:bg-amber-600"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm text-gray-700 hover:text-amber-600"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="text-sm px-3 py-1 rounded-md border border-gray-200 hover:bg-gray-50"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:bg-gray-100"
              onClick={() => setOpen((s) => !s)}
              aria-label="Toggle menu"
            >
              {open ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden mt-3 pb-4 border-t pt-4">
            <nav className="flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="text-gray-700 px-2 py-2 rounded hover:bg-gray-50"
              >
                Home
              </Link>
              <Link
                to="/create"
                onClick={() => setOpen(false)}
                className="text-gray-700 px-2 py-2 rounded hover:bg-gray-50"
              >
                Create
              </Link>
              <Link
                to="/explore"
                onClick={() => setOpen(false)}
                className="text-gray-700 px-2 py-2 rounded hover:bg-gray-50"
              >
                Explore
              </Link>
              <Link
                to="/about"
                onClick={() => setOpen(false)}
                className="text-gray-700 px-2 py-2 rounded hover:bg-gray-50"
              >
                About
              </Link>

              <div className="border-t pt-3 mt-2">
                {user ? (
                  <>
                    <Link
                      to={`/profile/${user.id}`}
                      onClick={() => setOpen(false)}
                      className="block px-2 py-2 text-gray-700"
                    >
                      Profile
                    </Link>
                    <button
                      onClick={() => {
                        setOpen(false);
                        handleLogout();
                      }}
                      className="block w-full text-left px-2 py-2 text-gray-700"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="block px-2 py-2 text-gray-700"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setOpen(false)}
                      className="block px-2 py-2 text-gray-700"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
