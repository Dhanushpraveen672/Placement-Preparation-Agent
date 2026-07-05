import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Questions() {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  // Expanded tips map
  const [expandedId, setExpandedId] = useState(null);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/api/questions');
      if (response.data.status === 'success') {
        setQuestions(response.data.data.questions);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch interview questions. Make sure the backend server is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const categories = ['All', 'Behavioral', 'Technical', 'System Design'];
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          q.role.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || q.category === selectedCategory;
    const matchesDifficulty = selectedDifficulty === 'All' || q.difficulty === selectedDifficulty;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const getSimulatedTip = (q) => {
    if (q.category === 'Behavioral') {
      return "Use the STAR methodology. 1. Situation: Set the scene. 2. Task: Describe the challenge. 3. Action: Detail the specific action YOU took. 4. Result: Share quantitative results (e.g. saved 10 hours/week).";
    }
    if (q.category === 'System Design') {
      return "Walk through: 1. Functional & Non-Functional requirements. 2. API Design & Signature. 3. High-level architecture (load balancers, web servers, databases). 4. Deep dives (caching, partition strategies, scaling bottlenecks).";
    }
    return "Explain your conceptual understanding first, then speak about standard runtime and space complexities. Give examples of how this is applied (e.g. indexing structures or multi-threading patterns in modern backend engines).";
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 text-slate-450 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Aligning question banks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
          Interview Drills
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review standard behavioral, technical, and system design questions asked during corporate screenings
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
          {error}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between backdrop-blur-sm">
        
        {/* Search */}
        <div className="w-full md:w-80 bg-slate-950/80 border border-slate-850 rounded-xl px-3 py-2 flex items-center gap-2">
          <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search questions or target roles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent text-sm text-slate-200 placeholder-slate-500 focus:outline-none w-full"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 w-full md:w-auto items-center">
          
          {/* Category */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-500">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950/80 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Difficulty */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-500">Difficulty:</span>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="bg-slate-950/80 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none"
            >
              {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

        </div>

      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredQuestions.length > 0 ? (
          filteredQuestions.map((q) => {
            const isExpanded = expandedId === q.id;
            return (
              <div
                key={q.id}
                className="bg-slate-900/50 border border-slate-850 p-6 rounded-2xl hover:border-slate-700 transition-all flex flex-col justify-between backdrop-blur-sm group"
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-violet-500/10 text-violet-400 border border-violet-500/20">
                      {q.category}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      q.difficulty === 'Easy' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : q.difficulty === 'Medium'
                        ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {q.difficulty}
                    </span>
                  </div>
                  
                  <h3 className="text-slate-100 font-bold text-base group-hover:text-white transition-colors leading-relaxed">
                    {q.question}
                  </h3>
                  
                  <div className="text-[10px] text-slate-450 mt-3 font-semibold uppercase tracking-wider">
                    Role Target: <span className="text-slate-350">{q.role}</span>
                  </div>

                  {/* Expansion Tips block */}
                  {isExpanded && (
                    <div className="mt-4 p-4 rounded-xl bg-slate-950/60 border border-slate-850 text-xs text-indigo-300 leading-relaxed font-sans animate-fadeIn">
                      <strong className="text-slate-300 block mb-1">Answer Strategy Advice:</strong>
                      {getSimulatedTip(q)}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-850 flex justify-end">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : q.id)}
                    className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1.5"
                  >
                    <span>{isExpanded ? 'Hide Strategy Guide' : 'Reveal Strategy Guide'}</span>
                    <svg className={`w-3.5 h-3.5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>

              </div>
            );
          })
        ) : (
          <div className="md:col-span-2 py-12 text-center text-slate-500 text-xs">
            No interview questions found matching the filter options.
          </div>
        )}
      </div>

    </div>
  );
}
