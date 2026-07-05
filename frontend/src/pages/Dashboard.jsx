import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, refreshUser } = useAuth();
  const [stats, setStats] = useState(null);
  
  // Recommendations
  const [recommendedProblems, setRecommendedProblems] = useState([]);
  const [recommendedQuestions, setRecommendedQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // AI Agent Plan States
  const [aiPlan, setAiPlan] = useState(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [planError, setPlanError] = useState(null);
  const [checkedDays, setCheckedDays] = useState(new Array(7).fill(false));

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // 1. Fetch user dashboard stats
      const statsResponse = await axios.get('/api/users/dashboard');
      setStats(statsResponse.data.data);

      // 2. Fetch problems to generate smart recommendations based on weak topics
      const problemsResponse = await axios.get('/api/problems');
      const allProblems = problemsResponse.data.data.problems;
      
      // Filter out already solved problems
      const solvedIds = statsResponse.data.data.profile.solved_problems || [];
      const unsolved = allProblems.filter(p => !solvedIds.includes(p.id));

      // Recommend up to 3 problems from weak topics (fallback to any unsolved)
      const weak = statsResponse.data.data.profile.weak_topics || [];
      let recommended = unsolved.filter(p => weak.some(w => p.topic.toLowerCase().includes(w.toLowerCase())));
      if (recommended.length === 0) {
        recommended = unsolved;
      }
      setRecommendedProblems(recommended.slice(0, 3));

      // 3. Fetch interview questions to generate recommendations
      const questionsResponse = await axios.get('/api/questions');
      const allQuestions = questionsResponse.data.data.questions;
      setRecommendedQuestions(allQuestions.slice(0, 3));

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard metrics. Make sure your backend API is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleGenerateAIPlan = async () => {
    setGeneratingPlan(true);
    setPlanError(null);
    try {
      const response = await axios.post('/api/agent/plan');
      if (response.data.status === 'success') {
        setAiPlan(response.data.data.plan);
        setCheckedDays(new Array(response.data.data.plan.dailyPlan.length).fill(false));
      }
    } catch (err) {
      console.error('Failed to generate AI plan:', err);
      setPlanError('Failed to generate AI plan. Please check your credentials or backend logs.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const handleToggleDay = (idx) => {
    setCheckedDays(prev => {
      const copy = [...prev];
      copy[idx] = !copy[idx];
      return copy;
    });
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 text-slate-450 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Assembling placement statistics...</p>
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
          <h3 className="text-slate-200 font-bold text-lg">Failed to Connect</h3>
          <p className="text-slate-450 text-xs mt-2 leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  const { metrics, profile } = stats;

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
            Candidate Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track your target metrics and execute agent-guided placement roadmaps
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl text-xs flex items-center gap-3">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-slate-400 font-medium">Candidate: <strong className="text-slate-200">{profile.name}</strong></span>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Card: Readiness Score */}
        <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full"></div>
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Readiness Score</h3>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-extrabold text-indigo-400">{metrics.readinessPercentage}%</span>
          </div>
          <div className="w-full bg-slate-950 h-1.5 rounded-full mt-4 overflow-hidden border border-slate-850">
            <div className="bg-gradient-to-r from-indigo-500 to-violet-600 h-1.5 rounded-full" style={{ width: `${metrics.readinessPercentage}%` }}></div>
          </div>
          <span className="text-[10px] text-slate-500 block mt-2">Weighted average of solved difficulties</span>
        </div>

        {/* Card: Problems Solved */}
        <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl relative overflow-hidden">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Coding Tasks Completed</h3>
          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-4xl font-extrabold text-slate-100">{metrics.totalSolved}</span>
            <span className="text-xs text-slate-500">/ {metrics.totalSystemProblems} total</span>
          </div>
          <div className="w-full bg-slate-950 h-1.5 rounded-full mt-4 overflow-hidden border border-slate-850">
            <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${metrics.completionPercentage}%` }}></div>
          </div>
          <span className="text-[10px] text-slate-500 block mt-2">{metrics.completionPercentage}% syllabus complete</span>
        </div>

        {/* Card: Difficulties Breakdown */}
        <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl md:col-span-2">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Task Difficulty Breakdown</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Easy</span>
              <p className="text-2xl font-extrabold text-slate-200 mt-1">{metrics.difficultyBreakdown.Easy}</p>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">Medium</span>
              <p className="text-2xl font-extrabold text-slate-200 mt-1">{metrics.difficultyBreakdown.Medium}</p>
            </div>
            <div className="bg-slate-950/40 border border-slate-850 p-3 rounded-xl">
              <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Hard</span>
              <p className="text-2xl font-extrabold text-slate-200 mt-1">{metrics.difficultyBreakdown.Hard}</p>
            </div>
          </div>
        </div>

      </div>

      {/* AI PLANNER MAIN PANEL */}
      <section className="bg-slate-900/40 border border-indigo-900/30 p-6 rounded-2xl backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-850">
          <div>
            <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
              🤖 AI Agent Placement Advisor
            </h2>
            <p className="text-xs text-slate-450 mt-0.5">Let our intelligent planner inspect your gaps and write a targeted weekly prepare roadmap</p>
          </div>
          {!aiPlan && (
            <button
              onClick={handleGenerateAIPlan}
              disabled={generatingPlan}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all disabled:opacity-50 shrink-0"
            >
              {generatingPlan ? 'Generating Custom Plan...' : 'Generate AI Prep Plan'}
            </button>
          )}
        </div>

        {generatingPlan && (
          <div className="py-16 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <div>
              <p className="text-xs text-slate-250 font-bold">Claude is analyzing your weak topics [ {profile.weak_topics.join(', ')} ]</p>
              <p className="text-[10px] text-slate-500 mt-1.5">Checking unsolved problems, selecting mock drills, and formatting schedule...</p>
            </div>
          </div>
        )}

        {planError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
            {planError}
          </div>
        )}

        {aiPlan && (
          <div className="mt-6 space-y-8 animate-fadeIn">
            
            {/* Plan Executive Summary */}
            <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl space-y-1">
              <span className="text-[9px] uppercase font-bold text-slate-500">Executive Advisor Summary</span>
              <p className="text-xs text-slate-300 leading-relaxed">{aiPlan.summary}</p>
            </div>

            {/* Daily Schedule & Weekly Schedule splits */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Daily Checklist */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">📅 Daily Tasks Checklist</span>
                <div className="space-y-2.5">
                  {aiPlan.dailyPlan.map((task, idx) => {
                    const isChecked = checkedDays[idx];
                    return (
                      <div
                        key={idx}
                        onClick={() => handleToggleDay(idx)}
                        className={`p-3 rounded-xl border cursor-pointer flex items-start gap-3 transition-all ${
                          isChecked 
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-400' 
                            : 'bg-slate-950/60 border-slate-850 text-slate-200 hover:border-slate-800'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0 ${
                          isChecked ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-slate-800 bg-slate-950'
                        }`}>
                          {isChecked && '✓'}
                        </div>
                        <span className={`text-xs leading-relaxed ${isChecked ? 'line-through' : ''}`}>{task}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Milestones */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">🗓️ Monthly Milestones</span>
                <div className="space-y-3">
                  {aiPlan.weeklyPlan.map((week, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-start gap-3.5">
                      <div className="w-5 h-5 rounded bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center font-bold text-[10px] text-indigo-400 shrink-0">
                        W{idx + 1}
                      </div>
                      <span className="text-xs text-slate-350 leading-relaxed">{week}</span>
                    </div>
                  ))}
                </div>

                {/* AI Reasoning */}
                <div className="mt-6 p-4 rounded-xl bg-indigo-600/10 border border-indigo-500/20">
                  <span className="text-[9px] uppercase font-bold text-indigo-400 block mb-2">💡 Strategic Decision Reasoning</span>
                  <ul className="space-y-1.5">
                    {aiPlan.reasoning.map((reason, idx) => (
                      <li key={idx} className="text-[10px] text-slate-450 flex items-start gap-2">
                        <span className="w-1 h-1 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>

            {/* Dynamic AI Problems & Questions recomendations */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t border-slate-850">
              
              {/* Recommended Problems */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">🎯 Target Problems Assigned</span>
                <div className="space-y-3">
                  {aiPlan.codingProblems.map((prob) => (
                    <div key={prob.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl">
                      <div className="flex justify-between items-center gap-2">
                        <h4 className="font-semibold text-slate-200 text-xs">{prob.title}</h4>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">{prob.difficulty}</span>
                      </div>
                      <p className="text-[10px] text-slate-450 mt-2 leading-relaxed">{prob.reason}</p>
                      <div className="mt-3 flex justify-between items-center text-[10px]">
                        <span className="text-slate-500">Topic: {prob.topic}</span>
                        <Link to="/problems" className="text-indigo-400 font-semibold hover:text-indigo-300">Solve &rarr;</Link>
                      </div>
                    </div>
                  ))}
                  {aiPlan.codingProblems.length === 0 && <p className="text-xs text-slate-500">No specific coding recommendations generated.</p>}
                </div>
              </div>

              {/* Recommended Questions */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">🎯 Target Questions Assigned</span>
                <div className="space-y-3">
                  {aiPlan.interviewQuestions.map((q) => (
                    <div key={q.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl">
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20 font-semibold uppercase">{q.category}</span>
                        <span className="text-[10px] text-slate-500 font-bold">{q.difficulty}</span>
                      </div>
                      <h4 className="font-semibold text-slate-200 text-xs mt-2 leading-relaxed">{q.question}</h4>
                      <p className="text-[10px] text-slate-450 mt-2 leading-relaxed">{q.reason}</p>
                      <div className="mt-3 text-right">
                        <Link to="/questions" className="text-xs text-indigo-400 font-semibold hover:text-indigo-300">Review Guide</Link>
                      </div>
                    </div>
                  ))}
                  {aiPlan.interviewQuestions.length === 0 && <p className="text-xs text-slate-500">No specific interview recommendations generated.</p>}
                </div>
              </div>

            </div>

            <div className="flex justify-end pt-4 border-t border-slate-850">
              <button
                onClick={() => setAiPlan(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-400"
              >
                Clear / Recalculate Plan
              </button>
            </div>

          </div>
        )}

      </section>

      {/* Main Grid: Target Details & Recommended Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Target Specifications */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Card: Target details */}
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
              🎯 Target Information
            </h3>
            <div className="space-y-4 text-sm">
              <div className="py-2 border-b border-slate-850 flex justify-between">
                <span className="text-slate-400">Target Role</span>
                <span className="text-slate-200 font-semibold">{profile.target_role || 'Not set'}</span>
              </div>
              <div className="py-2 border-b border-slate-850 flex justify-between">
                <span className="text-slate-400">Skill Level</span>
                <span className="text-indigo-400 font-semibold">{profile.skill_level}</span>
              </div>
              <div className="space-y-2 py-2 border-b border-slate-850">
                <span className="text-slate-400 block">Dream Companies</span>
                <div className="flex flex-wrap gap-1.5">
                  {profile.target_companies.length > 0 ? (
                    profile.target_companies.map((c) => (
                      <span key={c} className="text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        {c}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No companies specified</span>
                  )}
                </div>
              </div>
              <div className="space-y-2 py-2">
                <span className="text-slate-400 block">Weak Topics to Work On</span>
                <div className="flex flex-wrap gap-1.5">
                  {profile.weak_topics.length > 0 ? (
                    profile.weak_topics.map((t) => (
                      <span key={t} className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">None marked</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Card: Daily Placement Stats */}
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl">
            <h3 className="text-sm font-bold text-slate-200 mb-4">📈 Daily Stats</h3>
            <div className="space-y-3">
              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 flex justify-between items-center">
                <div className="text-xs">
                  <p className="font-semibold text-slate-300">Daily Study Streak</p>
                  <p className="text-[10px] text-slate-500">Keep it up to build memory</p>
                </div>
                <span className="text-lg font-bold text-indigo-400">5 Days</span>
              </div>
              <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-850 flex justify-between items-center">
                <div className="text-xs">
                  <p className="font-semibold text-slate-300">Review Recommendations</p>
                  <p className="text-[10px] text-slate-500">AI-curated problems</p>
                </div>
                <span className="text-lg font-bold text-violet-400">3 Pending</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Dynamic Recommendations */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Section: Recommended Problems */}
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-200">
                🚀 Recommended Problems for You
              </h3>
              <Link to="/problems" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                View All &rarr;
              </Link>
            </div>
            
            <div className="space-y-3">
              {recommendedProblems.map((prob) => (
                <div key={prob.id} className="p-4 bg-slate-950/40 border border-slate-850/80 rounded-xl hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-slate-200 text-sm">{prob.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                      <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px]">
                        {prob.topic}
                      </span>
                      {prob.company_tags.slice(0, 2).map(tag => (
                        <span key={tag} className="text-[10px] text-slate-500">
                          {tag}
                        </span>
                      ))}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      prob.difficulty === 'Easy' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : prob.difficulty === 'Medium'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {prob.difficulty}
                    </span>
                    <Link to="/problems" className="text-xs text-indigo-400 font-semibold hover:text-indigo-300">
                      Solve
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Recommended Interview Questions */}
          <div className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-bold text-slate-200">
                🗣️ Recommended Interview Prep
              </h3>
              <Link to="/questions" className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {recommendedQuestions.map((q) => (
                <div key={q.id} className="p-4 bg-slate-950/40 border border-slate-850/80 rounded-xl hover:border-slate-700 transition-colors">
                  <div className="flex justify-between items-start gap-4">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-violet-500/10 text-violet-400 border border-violet-500/20">
                      {q.category}
                    </span>
                    <span className="text-[10px] text-slate-500">{q.difficulty}</span>
                  </div>
                  <h4 className="font-semibold text-slate-200 text-sm mt-2">{q.question}</h4>
                  <div className="mt-3 text-[10px] text-slate-400 italic">Target: {q.role}</div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
