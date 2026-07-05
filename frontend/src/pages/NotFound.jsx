import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-950 flex flex-col justify-center items-center px-6 text-center relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-indigo-600/5 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="relative z-10 space-y-6">
        <h1 className="text-8xl font-black text-slate-800 tracking-wider">404</h1>
        <div>
          <h2 className="text-xl font-bold text-slate-200">Roadmap Terminated</h2>
          <p className="text-xs text-slate-400 mt-2 max-w-sm leading-relaxed">
            The section or tool you are trying to access does not exist on this candidate pipeline node.
          </p>
        </div>
        <div className="pt-4">
          <Link
            to="/dashboard"
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20"
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
