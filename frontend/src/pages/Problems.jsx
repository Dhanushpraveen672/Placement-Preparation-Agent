import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Problems() {
  const { user } = useAuth();
  
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filtering & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  // Selected IDE Workspace State
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [codeLanguage, setCodeLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState(null);
  const [evalError, setEvalError] = useState(null);

  // Fetch problem sets
  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get('/api/problems');
      if (response.data.status === 'success') {
        setProblems(response.data.data.problems);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch coding challenges. Make sure the backend API is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  // Starter Code Templates Object
  const starterTemplates = {
    'two-sum': {
      javascript: `function twoSum(nums, target) {\n  // Write your JavaScript code here\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
      python: `def twoSum(nums, target):\n    # Write your Python code here\n    seen = {}\n    for i, num in enumerate(nums):\n        complement = target - num\n        if complement in seen:\n            return [seen[complement], i]\n        seen[num] = i\n    return []`,
      java: `class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your Java code here\n        java.util.Map<Integer, Integer> map = new java.util.HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement)) {\n                return new int[] { map.get(complement), i };\n            }\n            map.put(nums[i], i);\n        }\n        return new int[0];\n    }\n}`
    },
    'reverse-string': {
      javascript: `function reverseString(s) {\n  // Write your JavaScript code here (in-place swap)\n  let left = 0, right = s.length - 1;\n  while (left < right) {\n    let temp = s[left];\n    s[left] = s[right];\n    s[right] = temp;\n    left++;\n    right--;\n  }\n}`,
      python: `def reverseString(s):\n    # Write your Python code here (in-place swap)\n    left, right = 0, len(s) - 1\n    while left < right:\n        s[left], s[right] = s[right], s[left]\n        left += 1\n        right -= 1`,
      java: `class Solution {\n    public void reverseString(char[] s) {\n        // Write your Java code here (in-place swap)\n        int left = 0, right = s.length - 1;\n        while (left < right) {\n            char temp = s[left];\n            s[left] = s[right];\n            s[right] = temp;\n            left++;\n            right--;\n        }\n    }\n}`
    },
    'default': {
      javascript: `function solve(input) {\n  // Write your JavaScript code here\n  return input;\n}`,
      python: `def solve(input):\n    # Write your Python code here\n    return input`,
      java: `class Solution {\n    public void solve() {\n        // Write your Java code here\n    }\n}`
    }
  };

  const handleOpenIDE = (problem) => {
    setSelectedProblem(problem);
    setEvaluationResult(null);
    setEvalError(null);
    
    // Load starter code matching problem or fallback
    const id = problem.id;
    const lang = codeLanguage;
    const template = starterTemplates[id] || starterTemplates['default'];
    setCode(template[lang] || template['javascript']);
  };

  const handleLanguageChange = (lang) => {
    setCodeLanguage(lang);
    if (selectedProblem) {
      const id = selectedProblem.id;
      const template = starterTemplates[id] || starterTemplates['default'];
      setCode(template[lang] || template['javascript']);
    }
  };

  const handleSubmitSolution = async (e) => {
    e.preventDefault();
    if (!code.trim() || evaluating) return;

    setEvaluating(true);
    setEvaluationResult(null);
    setEvalError(null);

    try {
      const response = await axios.post(`/api/problems/${selectedProblem.id}/submit`, {
        code,
        language: codeLanguage
      });

      if (response.data.status === 'success') {
        setEvaluationResult(response.data.data.evaluation);
        // Refresh local cache list if solved successfully
        if (response.data.data.evaluation.status === 'Accepted') {
          fetchProblems();
        }
      }
    } catch (err) {
      console.error(err);
      setEvalError(err.response?.data?.message || 'Failed to grade solution code.');
    } finally {
      setEvaluating(false);
    }
  };

  // Filtered List
  const filteredProblems = problems.filter((prob) => {
    const matchesSearch = 
      prob.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prob.topic.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTopic = selectedTopic === 'All' || prob.topic === selectedTopic;
    const matchesDiff = selectedDifficulty === 'All' || prob.difficulty === selectedDifficulty;

    return matchesSearch && matchesTopic && matchesDiff;
  });

  // Extract unique topics
  const topics = ['All', ...new Set(problems.map((p) => p.topic))];

  const getDifficultyColor = (diff) => {
    if (diff === 'Easy') return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
    if (diff === 'Medium') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
  };

  const getStatusColor = (status) => {
    if (status === 'Accepted') return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (status === 'Compile Error') return 'text-amber-450 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
  };

  if (loading) {
    return (
      <div className="flex-1 bg-slate-950 text-slate-450 p-8 flex items-center justify-center min-h-[calc(100vh-64px)]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold">Loading problems repository...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-6 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header banner */}
      <div className="border-b border-slate-900 pb-5 flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
            DSA Coding challenges
          </h1>
          <p className="text-xs text-slate-450 mt-1">
            Solve DSA problems inside the IDE console and calculate Big-O complexities
          </p>
        </div>
        {selectedProblem && (
          <button
            onClick={() => setSelectedProblem(null)}
            className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
          >
            &larr; Back to Challenges List
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
          {error}
        </div>
      )}

      {/* Main split workspce */}
      {!selectedProblem ? (
        
        // 1. Challenges List Table Layout
        <div className="space-y-6 animate-fadeIn">
          
          {/* Filtering bar */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-850">
            {/* Search */}
            <div className="sm:col-span-2">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by challenge title or topic..."
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/30"
              />
            </div>
            
            {/* Topic Filter */}
            <div>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-350 focus:outline-none focus:border-indigo-500/30"
              >
                {topics.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-xs text-slate-350 focus:outline-none focus:border-indigo-500/30"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* List display */}
          <div className="bg-slate-900/40 border border-slate-850 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-850 text-slate-500 font-bold uppercase tracking-wider bg-slate-950/40">
                    <th className="p-4 pl-6">Status</th>
                    <th className="p-4">Title</th>
                    <th className="p-4">Topic</th>
                    <th className="p-4">Difficulty</th>
                    <th className="p-4">Target Tags</th>
                    <th className="p-4 text-right pr-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-slate-350">
                  {filteredProblems.map((prob) => {
                    const isSolved = user?.solved_problems?.includes(prob.id) || false;
                    return (
                      <tr key={prob.id} className="hover:bg-slate-900/30 transition-colors">
                        <td className="p-4 pl-6">
                          {isSolved ? (
                            <span className="text-emerald-500 font-bold text-sm">✓</span>
                          ) : (
                            <span className="text-slate-700">&#9675;</span>
                          )}
                        </td>
                        <td className="p-4 font-semibold text-slate-200">{prob.title}</td>
                        <td className="p-4">{prob.topic}</td>
                        <td className="p-4">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getDifficultyColor(prob.difficulty)}`}>
                            {prob.difficulty}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500 text-[11px] font-medium">{prob.company_tags.slice(0, 3).join(', ')}</td>
                        <td className="p-4 text-right pr-6">
                          <button
                            onClick={() => handleOpenIDE(prob)}
                            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
                          >
                            Solve Challenge &rarr;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProblems.length === 0 && (
                    <tr>
                      <td colSpan="6" className="p-8 text-center text-slate-550 italic">
                        No DSA challenges found matching your criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        
        // 2. Dynamic Split-Pane IDE compiler workspace
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fadeIn h-[calc(100vh-190px)] overflow-hidden">
          
          {/* Left Pane: Problem specification details */}
          <div className="bg-slate-900/60 border border-slate-850 p-6 rounded-2xl flex flex-col justify-between overflow-y-auto h-full scrollbar-thin">
            <div className="space-y-6">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold">{selectedProblem.topic}</span>
                  <h3 className="text-lg font-bold text-slate-100 mt-2">{selectedProblem.title}</h3>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded border ${getDifficultyColor(selectedProblem.difficulty)}`}>
                  {selectedProblem.difficulty}
                </span>
              </div>

              {/* Description */}
              <div className="space-y-3 text-xs leading-relaxed text-slate-350">
                <strong className="text-slate-300 block">Problem Description</strong>
                <p className="whitespace-pre-line">{selectedProblem.description}</p>
              </div>

              {/* Target Companies tags */}
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-slate-500 block">Dream Company Gaps</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProblem.company_tags.map(tag => (
                    <span key={tag} className="text-[9px] px-2 py-0.5 rounded bg-slate-950 border border-slate-850 text-slate-500">{tag}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* AI Grader Feedback Display Panel */}
            {evaluationResult && (
              <div className={`mt-6 p-4 rounded-xl border ${getStatusColor(evaluationResult.status)} animate-fadeIn space-y-3`}>
                <div className="flex justify-between items-center text-xs font-bold uppercase">
                  <span>Grader Report Card</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950">{evaluationResult.status}</span>
                </div>
                
                {evaluationResult.status === 'Accepted' && (
                  <div className="flex gap-4 text-[10px] text-slate-350 font-bold border-b border-slate-850 pb-2">
                    <span>Time Complexity: <strong className="text-indigo-400">{evaluationResult.timeComplexity}</strong></span>
                    <span>Space Complexity: <strong className="text-indigo-400">{evaluationResult.spaceComplexity}</strong></span>
                  </div>
                )}

                <p className="text-[11px] leading-relaxed text-slate-400">{evaluationResult.feedback}</p>
              </div>
            )}

            {evalError && (
              <div className="mt-6 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-[11px] text-rose-400 font-medium">
                {evalError}
              </div>
            )}
          </div>

          {/* Right Pane: Code Area and submissions */}
          <div className="bg-slate-900/60 border border-slate-850 rounded-2xl flex flex-col justify-between overflow-hidden h-full shadow-xl">
            
            {/* Lang options bar */}
            <div className="p-4 border-b border-slate-850 bg-slate-950/40 flex justify-between items-center">
              <span className="text-[10px] uppercase font-bold text-slate-500">Source Editor</span>
              
              <div className="flex gap-2">
                {['javascript', 'python', 'java'].map(lang => (
                  <button
                    key={lang}
                    onClick={() => handleLanguageChange(lang)}
                    className={`px-3 py-1 rounded-lg text-[10px] font-semibold uppercase transition-all ${
                      codeLanguage === lang 
                        ? 'bg-indigo-600 text-white shadow shadow-indigo-600/10' 
                        : 'bg-slate-950 text-slate-500 border border-slate-850 hover:text-slate-300'
                    }`}
                  >
                    {lang === 'javascript' ? 'JS' : lang}
                  </button>
                ))}
              </div>
            </div>

            {/* Input IDE textbox */}
            <div className="flex-1 relative bg-slate-950 p-4 font-mono text-xs flex">
              {/* Line Gutter visual */}
              <div className="w-8 select-none text-right pr-3 border-r border-slate-900 text-slate-700 text-[10px] space-y-1.5 pt-0.5">
                {Array.from({ length: 15 }).map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck="false"
                className="flex-1 bg-transparent resize-none focus:outline-none pl-3 text-indigo-300 leading-relaxed font-mono whitespace-pre focus:ring-0 overflow-y-auto"
                style={{ tabSize: 2 }}
              />
            </div>

            {/* Submit block */}
            <div className="p-4 border-t border-slate-850 bg-slate-950/40 flex justify-between items-center">
              <button
                onClick={() => {
                  const id = selectedProblem.id;
                  const template = starterTemplates[id] || starterTemplates['default'];
                  setCode(template[codeLanguage] || template['javascript']);
                }}
                className="text-[10px] font-bold text-slate-550 hover:text-slate-400"
              >
                Reset Starter Code
              </button>

              <button
                onClick={handleSubmitSolution}
                disabled={evaluating || !code.trim()}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md disabled:opacity-50 transition-all"
              >
                {evaluating ? 'Analyzing Solution...' : 'Submit Code'}
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
