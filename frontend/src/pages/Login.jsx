import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setError(null);
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-bold text-white text-xl shadow-lg shadow-indigo-500/20">
            P
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight">
          Welcome back
        </h2>
        <p className="mt-2 text-center text-xs text-slate-400">
          Or{' '}
          <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            create a new candidate profile
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-2xl backdrop-blur-sm shadow-xl">
          
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Email Address
              </label>
              <div className="mt-1.5">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <div className="mt-1.5">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-650 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all"
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
              </button>
            </div>
          </form>

          {/* Quick login info boxes */}
          <div className="mt-8 pt-6 border-t border-slate-850 text-center">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block mb-3">Demo Accounts</span>
            <div className="flex flex-col gap-2 text-left">
              <div 
                onClick={() => { setEmail('student@example.com'); setPassword('password123'); }}
                className="p-2.5 rounded-lg bg-slate-950/45 border border-slate-850 hover:border-slate-700 cursor-pointer transition-colors flex justify-between items-center"
              >
                <div className="text-xs">
                  <p className="font-semibold text-slate-300">Student Profile</p>
                  <p className="text-[10px] text-slate-500">student@example.com</p>
                </div>
                <span className="text-[10px] text-indigo-400 font-semibold font-mono">Use &rarr;</span>
              </div>
              <div 
                onClick={() => { setEmail('admin@example.com'); setPassword('adminpassword'); }}
                className="p-2.5 rounded-lg bg-slate-950/45 border border-slate-850 hover:border-slate-700 cursor-pointer transition-colors flex justify-between items-center"
              >
                <div className="text-xs">
                  <p className="font-semibold text-slate-300">Admin Profile</p>
                  <p className="text-[10px] text-slate-500">admin@example.com</p>
                </div>
                <span className="text-[10px] text-indigo-400 font-semibold font-mono">Use &rarr;</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
