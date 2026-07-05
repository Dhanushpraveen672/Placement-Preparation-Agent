import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function SkillGap() {
  const { user } = useAuth();
  const targetRole = user?.target_role || 'Software Engineer';

  const [skills, setSkills] = useState([]);
  const [gapsCount, setGapsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [checkedGaps, setCheckedGaps] = useState({});

  const fetchSkillsGap = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/api/analytics/skills');
      if (response.data.status === 'success') {
        setSkills(response.data.data.analysis.skillsChecklist);
        setGapsCount(response.data.data.analysis.overallGapsCount);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch skill gap analysis data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkillsGap();
  }, []);

  const handleToggleGap = (idx) => {
    setCheckedGaps(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const getPriorityColor = (priority) => {
    if (priority === 'Critical') return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    if (priority === 'High') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 text-slate-450 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Auditing competency matrices...</p>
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
          <h3 className="text-slate-200 font-bold text-lg">Skills Audit Failed</h3>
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
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
            Skill Gap Analysis
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Audit competency checklists and priority actions to clear hiring benchmarks for <span className="text-indigo-400 font-semibold">{targetRole}</span>
          </p>
        </div>
        
        <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl text-xs flex items-center gap-3">
          <span className="text-slate-400">Identified Gaps: <strong className="text-rose-400 font-bold">{gapsCount} Critical Areas</strong></span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left: Interactive checklists */}
        <div className="lg:col-span-3 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Competency Checklists</h3>
          
          <div className="space-y-3.5">
            {skills.map((skill, idx) => {
              const isChecked = !!checkedGaps[idx];
              return (
                <div
                  key={idx}
                  onClick={() => handleToggleGap(idx)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-4 ${
                    isChecked 
                      ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-500' 
                      : 'bg-slate-900/60 border-slate-850 hover:border-slate-805 text-slate-350'
                  }`}
                >
                  <div className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold mt-0.5 shrink-0 ${
                    isChecked ? 'border-emerald-500 bg-emerald-600 text-white' : 'border-slate-800 bg-slate-950'
                  }`}>
                    {isChecked && '✓'}
                  </div>
                  
                  <div className="flex-1 space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <h4 className={`font-semibold ${isChecked ? 'line-through text-slate-500' : 'text-slate-200'}`}>{skill.name}</h4>
                      <div className="flex gap-2">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded border font-semibold ${getPriorityColor(skill.priority)}`}>
                          {skill.priority}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-850 text-slate-500 font-medium">
                          {skill.status}
                        </span>
                      </div>
                    </div>
                    <p className={`text-[11px] leading-relaxed ${isChecked ? 'text-slate-550' : 'text-slate-400'}`}>{skill.action}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Advisor Gaps Audit Summary */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gap Advisor Audit</h3>
          
          <div className="bg-slate-900/60 border border-slate-850 p-6 rounded-2xl shadow-xl space-y-4">
            <div className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl space-y-2">
              <span className="text-[10px] uppercase font-bold text-indigo-400 block">Syllabus Coverage</span>
              <p className="text-xs text-slate-350 leading-relaxed">
                Ensure that you complete coding challenges in your target topics. Company match calculations indicate top recruiters evaluate DSA speed and design scalability metrics during early rounds.
              </p>
            </div>
            
            <div className="p-4 bg-slate-950/45 border border-slate-850 rounded-xl space-y-2">
              <span className="text-[10px] uppercase font-bold text-amber-500 block">Preparation Priorities</span>
              <p className="text-xs text-slate-350 leading-relaxed">
                Prioritize **Critical** and **High** priority skill items first. Resolving resume keywords and taking mock interview screens directly improves overall placement probabilities.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
