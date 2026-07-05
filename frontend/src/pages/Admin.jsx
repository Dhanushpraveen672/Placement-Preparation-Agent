import React, { useState } from 'react';
import axios from 'axios';

export default function Admin() {
  // Problem Form State
  const [probId, setProbId] = useState('');
  const [probTitle, setProbTitle] = useState('');
  const [probDiff, setProbDiff] = useState('Easy');
  const [probTopic, setProbTopic] = useState('Arrays');
  const [probTags, setProbTags] = useState('');
  const [probLink, setProbLink] = useState('');
  const [probDesc, setProbDesc] = useState('');

  // Question Form State
  const [qId, setQId] = useState('');
  const [qText, setQText] = useState('');
  const [qCat, setQCat] = useState('Behavioral');
  const [qRole, setQRole] = useState('Software Engineer');
  const [qDiff, setQDiff] = useState('Easy');

  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    const tags = probTags
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    try {
      const response = await axios.post('/api/problems', {
        id: probId,
        title: probTitle,
        difficulty: probDiff,
        topic: probTopic,
        company_tags: tags,
        link: probLink,
        description: probDesc
      });

      if (response.data.status === 'success') {
        setMessage(`Coding problem '${probTitle}' created successfully!`);
        // Reset fields
        setProbId('');
        setProbTitle('');
        setProbTags('');
        setProbLink('');
        setProbDesc('');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to create coding problem.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const response = await axios.post('/api/questions', {
        id: qId,
        question: qText,
        category: qCat,
        role: qRole,
        difficulty: qDiff
      });

      if (response.data.status === 'success') {
        setMessage(`Interview question created successfully!`);
        // Reset fields
        setQId('');
        setQText('');
        setQRole('');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to create interview question.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
          Admin Console
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          System administration tools to manage coding syllabus problems and interview questions database
        </p>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-medium">
          {message}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Form: Create Coding Problem */}
        <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-6 flex items-center gap-2">
            📥 Add Coding Challenge
          </h3>

          <form onSubmit={handleCreateProblem} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Problem ID (Slug)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. lru-cache"
                  value={probId}
                  onChange={(e) => setProbId(e.target.value)}
                  className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. LRU Cache"
                  value={probTitle}
                  onChange={(e) => setProbTitle(e.target.value)}
                  className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Topic</label>
                <select
                  value={probTopic}
                  onChange={(e) => setProbTopic(e.target.value)}
                  className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none"
                >
                  <option value="Arrays">Arrays</option>
                  <option value="Strings">Strings</option>
                  <option value="Trees">Trees</option>
                  <option value="Graphs">Graphs</option>
                  <option value="Dynamic Programming">Dynamic Programming</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Difficulty</label>
                <select
                  value={probDiff}
                  onChange={(e) => setProbDiff(e.target.value)}
                  className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Company Tags</label>
              <input
                type="text"
                placeholder="Google, Meta, Uber (comma separated)"
                value={probTags}
                onChange={(e) => setProbTags(e.target.value)}
                className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">External Link</label>
              <input
                type="url"
                placeholder="https://leetcode.com/problems/..."
                value={probLink}
                onChange={(e) => setProbLink(e.target.value)}
                className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Description</label>
              <textarea
                rows="4"
                required
                placeholder="Specify details, input constraints, and return specs..."
                value={probDesc}
                onChange={(e) => setProbDesc(e.target.value)}
                className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all"
              >
                Create Coding Problem
              </button>
            </div>
          </form>
        </div>

        {/* Form: Create Interview Question */}
        <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
          <h3 className="text-sm font-bold text-slate-200 mb-6 flex items-center gap-2">
            📥 Add Interview Question
          </h3>

          <form onSubmit={handleCreateQuestion} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Question ID (Slug)</label>
              <input
                type="text"
                required
                placeholder="e.g. process-vs-thread"
                value={qId}
                onChange={(e) => setQId(e.target.value)}
                className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Question Description</label>
              <input
                type="text"
                required
                placeholder="e.g. Explain difference between processes and threads."
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category</label>
                <select
                  value={qCat}
                  onChange={(e) => setQCat(e.target.value)}
                  className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none"
                >
                  <option value="Behavioral">Behavioral</option>
                  <option value="Technical">Technical</option>
                  <option value="System Design">System Design</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Difficulty</label>
                <select
                  value={qDiff}
                  onChange={(e) => setQDiff(e.target.value)}
                  className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Target Role</label>
              <input
                type="text"
                required
                placeholder="e.g. Fullstack Engineer"
                value={qRole}
                onChange={(e) => setQRole(e.target.value)}
                className="mt-1 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-150 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all"
              >
                Create Interview Question
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
