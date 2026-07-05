import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Progress() {
  const [dashboard, setDashboard] = useState(null);
  const [progress, setProgress] = useState(null);
  const [readiness, setReadiness] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch parallel analytics data from backend
      const [dashRes, progRes, readRes] = await Promise.all([
        axios.get('/api/analytics/dashboard'),
        axios.get('/api/analytics/progress'),
        axios.get('/api/analytics/company-readiness')
      ]);

      setDashboard(dashRes.data.data);
      setProgress(progRes.data.data);
      setReadiness(readRes.data.data.companyReadiness);
    } catch (err) {
      console.error('Failed to load analytics dashboard:', err);
      setError('Failed to calculate candidate analytics. Make sure the backend dev server is active.');
    } finally {
      setLoading(true);
      // Brief delay to prevent flicker and show loader cleanly
      setTimeout(() => setLoading(false), 300);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 text-slate-450 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Running statistical regressions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 bg-slate-950 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center">
          <div className="w-12 h-12 bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center rounded-2xl text-xl font-bold mx-auto mb-4">
            !
          </div>
          <h3 className="text-slate-200 font-bold text-lg">Failed to Calculate</h3>
          <p className="text-slate-450 text-xs mt-2 leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  const { codingProgress, interviews } = progress;
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getStatusColor = (status) => {
    if (status === 'Ready') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (status === 'In Progress') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  };

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
            Career Intelligence & Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Aggregated placement matching coefficients, coding progress logs, and badges
          </p>
        </div>
        
        {/* Learning Streak indicator */}
        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/25 px-4 py-2 rounded-xl">
          <span className="text-lg">🔥</span>
          <div className="text-left">
            <span className="text-[9px] uppercase font-bold text-amber-500 block">Learning Streak</span>
            <span className="text-xs font-bold text-slate-200">{dashboard.streak} Days Streak</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Probability & Activity Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Placement Probability Score gauge */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-850 p-6 rounded-2xl flex flex-col items-center justify-center text-center relative overflow-hidden shadow-xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-bl-full pointer-events-none" />
          
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6">Placement Probability Index</h3>
          
          <div className="relative w-36 h-36 rounded-full border-12 border-slate-800 flex items-center justify-center mb-6">
            {/* Visual glow indicator border */}
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/40 animate-pulse" />
            <div className="text-center">
              <span className="text-4xl font-black text-white">{dashboard.probability}%</span>
              <span className="text-[9px] text-slate-400 block mt-1">Ready Rating</span>
            </div>
          </div>

          <p className="text-xs text-slate-350 leading-relaxed max-w-xs">
            Calculated dynamically based on verified resume ATS parameters, coding challenge logs, and mock screening scores.
          </p>
        </div>

        {/* Weekly Activity custom chart */}
        <div className="lg:col-span-3 bg-slate-900/60 border border-slate-850 p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Weekly Activity Trend</h3>
            <p className="text-[10px] text-slate-500">Commits, solved challenges, and review uploads over the past 7 days</p>
          </div>

          {/* Styled CSS Bar Chart */}
          <div className="grid grid-cols-7 gap-3 items-end h-32 pt-6 pb-2 px-4 border-b border-slate-850">
            {dashboard.weeklyActivity.map((count, idx) => {
              const maxVal = Math.max(...dashboard.weeklyActivity, 1);
              const heightPercent = (count / maxVal) * 100;
              return (
                <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[9px] font-bold text-slate-400">{count}</span>
                  <div
                    style={{ height: `${Math.max(heightPercent, 8)}%` }}
                    className="w-full rounded-t bg-gradient-to-t from-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-violet-400 transition-all cursor-pointer"
                  />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-7 gap-3 text-center text-[10px] text-slate-500 pt-2">
            {daysOfWeek.map(d => <span key={d}>{d}</span>)}
          </div>
        </div>

      </div>

      {/* Stats Breakdown cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* DSA counts */}
        <div className="bg-slate-900/50 border border-slate-850 p-5 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-550 block">DSA Syllabus</span>
            <p className="text-2xl font-black text-slate-200 mt-2">{dashboard.metrics.solvedCount} / {dashboard.metrics.totalProblemsCount}</p>
            <span className="text-[10px] text-slate-500 block mt-1">Challenges Mark Solved</span>
          </div>
          <div className="w-10 h-10 rounded bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center font-bold text-indigo-400">
            &lt;/&gt;
          </div>
        </div>

        {/* Mock interview scores */}
        <div className="bg-slate-900/50 border border-slate-850 p-5 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-550 block">Mock Interviews</span>
            <p className="text-2xl font-black text-slate-200 mt-2">
              {dashboard.metrics.avgInterviewScore > 0 ? `${dashboard.metrics.avgInterviewScore}%` : 'Not run'}
            </p>
            <span className="text-[10px] text-slate-500 block mt-1">{dashboard.metrics.totalInterviewsCount} completed sessions</span>
          </div>
          <div className="w-10 h-10 rounded bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-emerald-400">
            🎙️
          </div>
        </div>

        {/* Resume score */}
        <div className="bg-slate-900/50 border border-slate-850 p-5 rounded-xl flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-slate-550 block">Resume ATS rating</span>
            <p className="text-2xl font-black text-slate-200 mt-2">
              {dashboard.metrics.resumeScore > 0 ? `${dashboard.metrics.resumeScore}%` : 'Not Uploaded'}
            </p>
            <span className="text-[10px] text-slate-500 block mt-1">Latest document scan grade</span>
          </div>
          <div className="w-10 h-10 rounded bg-violet-500/10 border border-violet-500/20 flex items-center justify-center font-bold text-violet-400">
            📄
          </div>
        </div>

      </div>

      {/* Company Readiness Grids & Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left: Company readiness scorecard */}
        <div className="lg:col-span-3 bg-slate-900/60 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200">🏢 Company Compatibility Scorecard</h3>
          <p className="text-[10px] text-slate-500">Readiness indexes calculated against target benchmark parameters</p>
          
          <div className="space-y-3.5 pt-2">
            {readiness.map((r, idx) => (
              <div key={idx} className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-slate-200 text-xs">{r.companyName}</h4>
                  <span className={`inline-block mt-2 text-[9px] px-2 py-0.5 rounded border font-semibold ${getStatusColor(r.status)}`}>
                    {r.status}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold text-slate-100">{r.score}%</span>
                  <p className="text-[8px] text-slate-500 mt-1">Compatibility match</p>
                </div>
              </div>
            ))}
            {readiness.length === 0 && (
              <p className="text-xs text-slate-500 italic text-center py-6">Setup dream target companies in profile to audit compatibility indexes.</p>
            )}
          </div>
        </div>

        {/* Right: Achievement badges */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-200">🏆 Earned Badges</h3>
          <p className="text-[10px] text-slate-500">Milestones unlocked during placement training activities</p>
          
          <div className="grid grid-cols-2 gap-3 pt-2">
            {dashboard.badges.map((badge, idx) => (
              <div key={idx} className="p-3 bg-slate-950/45 border border-slate-850 rounded-xl text-center space-y-2 relative overflow-hidden flex flex-col items-center justify-center">
                <span className="text-xl">🏅</span>
                <span className="text-[10px] font-bold text-slate-350 leading-tight">{badge}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
