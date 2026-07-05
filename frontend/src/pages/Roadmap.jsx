import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Roadmap() {
  const { user } = useAuth();
  const targetRole = user?.target_role || 'Software Engineer';

  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Track check state for timeline tasks
  const [checkedTasks, setCheckedTasks] = useState({});

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/api/analytics/roadmap');
      if (response.data.status === 'success') {
        setRoadmap(response.data.data.roadmap);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch personalized AI career roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleToggleTask = (phaseIdx, taskIdx) => {
    const key = `${phaseIdx}-${taskIdx}`;
    setCheckedTasks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 text-slate-450 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Generating AI career roadmap tracks...</p>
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
          <h3 className="text-slate-200 font-bold text-lg">Roadmap Generation Failed</h3>
          <p className="text-slate-450 text-xs mt-2 leading-relaxed">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 animate-slideDown">
            AI Career Roadmap
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic preparation timeline mapped by Claude analysis loops for <span className="text-indigo-400 font-semibold">{targetRole}</span>
          </p>
        </div>
        <button
          onClick={fetchRoadmap}
          className="px-4 py-2 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900 hover:bg-slate-850 text-xs font-semibold text-slate-200 transition-colors"
        >
          Regenerate Roadmap
        </button>
      </div>

      {/* Focus Area summary card */}
      <div className="bg-slate-900/60 border border-slate-850 p-6 rounded-2xl relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500/5 rounded-bl-full pointer-events-none" />
        <span className="text-[9px] uppercase font-bold text-indigo-400 block mb-1">AI Strategic Focus</span>
        <p className="text-xs text-slate-350 leading-relaxed max-w-2xl">{roadmap.focus}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left: Dynamic timeline phases checklist */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Weekly Preparation Phases</h3>
          
          <div className="relative border-l border-slate-800 ml-4 pl-6 space-y-8">
            {roadmap.timeline.map((phase, pIdx) => (
              <div key={pIdx} className="relative">
                {/* Timeline dot icon */}
                <div className="absolute -left-10 top-0.5 w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-[10px] text-indigo-400">
                  {pIdx + 1}
                </div>
                
                <div className="bg-slate-900/60 border border-slate-850 p-5 rounded-2xl space-y-4">
                  <div>
                    <h4 className="font-semibold text-slate-200 text-xs">{phase.phase}</h4>
                    <p className="text-[10px] text-slate-450 mt-1">{phase.objective}</p>
                  </div>

                  {/* Tasks */}
                  <div className="space-y-2 pt-2 border-t border-slate-850">
                    <span className="text-[9px] uppercase font-bold text-slate-500 block mb-1">Homework Checklist</span>
                    {phase.tasks.map((task, tIdx) => {
                      const isChecked = !!checkedTasks[`${pIdx}-${tIdx}`];
                      return (
                        <div
                          key={tIdx}
                          onClick={() => handleToggleTask(pIdx, tIdx)}
                          className={`p-2.5 rounded-xl cursor-pointer flex items-center gap-3 transition-colors ${
                            isChecked 
                              ? 'bg-emerald-500/5 text-slate-500' 
                              : 'bg-slate-950/60 hover:bg-slate-950 text-slate-300'
                          }`}
                        >
                          <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[9px] font-bold shrink-0 ${
                            isChecked ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-slate-800 bg-slate-950'
                          }`}>
                            {isChecked && '✓'}
                          </div>
                          <span className={`text-[11px] ${isChecked ? 'line-through' : ''}`}>{task}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Monthly Goals milestones */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Goals Milestones</h3>
          
          <div className="bg-slate-900/60 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
            {roadmap.monthlyGoals.map((goal, idx) => (
              <div key={idx} className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl flex gap-3">
                <span className="text-xs">🎯</span>
                <div>
                  <span className="text-[9px] uppercase font-bold text-indigo-400 block mb-1">Milestone {idx + 1}</span>
                  <p className="text-xs text-slate-350 leading-relaxed">{goal}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
