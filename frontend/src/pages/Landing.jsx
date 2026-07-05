import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-hidden">
      {/* Radial glow background effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20 md:py-32 flex-1 flex flex-col items-center text-center relative z-10">
        
        {/* Animated Feature Tag */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold mb-6 animate-pulse">
          <span>🚀 Introducing Placement Prep Agent v1.0</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-none mb-6">
          Accelerate Your Career. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-500">
            Master the Placements.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="max-w-2xl text-slate-400 text-base md:text-lg mb-10 leading-relaxed">
          An intelligent agent-guided workspace packed with 50+ DSA challenges, 30+ structured technical and behavioral interview drills, AI-powered resume feedback, roadmap timelines, and skill-gap audits.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 items-center mb-16">
          {user ? (
            <Link
              to="/dashboard"
              className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all w-full sm:w-auto"
            >
              Go to Dashboard &rarr;
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 transition-all w-full sm:w-auto"
              >
                Start Preparing Free
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 rounded-xl bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white text-sm font-semibold transition-all w-full sm:w-auto"
              >
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl mt-8">
          
          {/* Card 1 */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl text-left backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 font-bold">
              {"<>"}
            </div>
            <h3 className="text-base font-bold text-slate-200 mb-2">50+ Curated DSA Challenges</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Targeted practice questions covering arrays, strings, trees, graphs, and dynamic programming tagged by top product companies.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl text-left backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 flex items-center justify-center text-violet-400 mb-4 font-bold">
              ?
            </div>
            <h3 className="text-base font-bold text-slate-200 mb-2">30+ Structured Drills</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review expert questions in system design, behavioral, and general computer science topics tailored to your dream roles.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl text-left backdrop-blur-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 font-bold">
              🧠
            </div>
            <h3 className="text-base font-bold text-slate-200 mb-2">AI Copilot Support</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Get detailed resume reviews using STAR methods, identify developer skill gaps, and explore auto-generated roadmaps.
            </p>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 text-center text-xs text-slate-500 w-full relative z-10 bg-slate-950">
        <p>&copy; {new Date().getFullYear()} Placement Prep Agent. All rights reserved.</p>
      </footer>
    </div>
  );
}
