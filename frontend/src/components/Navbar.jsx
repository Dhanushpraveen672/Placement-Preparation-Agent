import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/75 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
            P
          </div>
          <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Placement Prep Agent
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          {user ? (
            <>
              <Link to="/dashboard" className="text-slate-300 hover:text-white transition-colors">Dashboard</Link>
              <Link to="/problems" className="text-slate-300 hover:text-white transition-colors">Problems</Link>
              <Link to="/questions" className="text-slate-300 hover:text-white transition-colors">Questions</Link>
              {user.role === 'Admin' && (
                <Link to="/admin" className="text-indigo-400 font-medium hover:text-indigo-300 transition-colors">Admin Console</Link>
              )}
              <div className="h-4 w-px bg-slate-800" />
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400">
                  Hi, <strong className="text-slate-200">{user.name}</strong> 
                  <span className="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {user.role}
                  </span>
                </span>
                <button
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-slate-850 hover:bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-all"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-slate-300 hover:text-white transition-colors">Login</Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/15 transition-all text-xs"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-slate-400 hover:text-white focus:outline-none p-2"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-b border-slate-800 px-6 py-4 space-y-3">
          {user ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-slate-300 hover:text-white py-1"
              >
                Dashboard
              </Link>
              <Link
                to="/problems"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-slate-300 hover:text-white py-1"
              >
                Coding Problems
              </Link>
              <Link
                to="/questions"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-slate-300 hover:text-white py-1"
              >
                Interview Questions
              </Link>
              {user.role === 'Admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-indigo-400 py-1"
                >
                  Admin Console
                </Link>
              )}
              <div className="border-t border-slate-900 pt-3 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Signed in as <strong className="text-slate-200">{user.name}</strong>
                </span>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center text-slate-300 hover:text-white py-2"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
