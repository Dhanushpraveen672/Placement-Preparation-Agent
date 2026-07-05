import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  
  const [name, setName] = useState(user?.name || '');
  const [targetRole, setTargetRole] = useState(user?.target_role || '');
  const [targetCompanies, setTargetCompanies] = useState(user?.target_companies?.join(', ') || '');
  const [skillLevel, setSkillLevel] = useState(user?.skill_level || 'Beginner');
  const [weakTopics, setWeakTopics] = useState(user?.weak_topics?.join(', ') || '');

  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);
    setError(null);

    // Format list attributes
    const companies = targetCompanies
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    const weak = weakTopics
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      const response = await axios.put('/api/users/profile', {
        name,
        target_role: targetRole,
        target_companies: companies,
        skill_level: skillLevel,
        weak_topics: weak
      });

      if (response.data.status === 'success') {
        setMessage('Your candidate profile has been updated successfully.');
        await refreshUser(); // Update AuthContext state
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || err.message || 'Failed to update profile settings.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
          Profile Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Customize your target roles, companies, and target prep parameters
        </p>
      </div>

      <div className="max-w-xl bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 backdrop-blur-sm shadow-xl">
        
        {message && (
          <div className="mb-6 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-medium">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Static details */}
          <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-850">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Account Email</span>
              <p className="text-sm font-semibold text-slate-350 mt-1">{user?.email}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Access Role</span>
              <p className="text-sm font-semibold text-indigo-400 mt-1">{user?.role}</p>
            </div>
          </div>

          {/* Edit Name */}
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Edit Target Role */}
          <div>
            <label htmlFor="profile-target-role" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Target Role
            </label>
            <input
              id="profile-target-role"
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="mt-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Edit Skill Level */}
          <div>
            <label htmlFor="profile-skill-level" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Preparation Skill Level
            </label>
            <select
              id="profile-skill-level"
              value={skillLevel}
              onChange={(e) => setSkillLevel(e.target.value)}
              className="mt-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          {/* Edit Target Companies */}
          <div>
            <label htmlFor="profile-companies" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Target Companies
            </label>
            <input
              id="profile-companies"
              type="text"
              value={targetCompanies}
              onChange={(e) => setTargetCompanies(e.target.value)}
              className="mt-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <span className="text-[10px] text-slate-500 mt-1.5 block">Separate with commas (e.g. Google, Meta, Uber).</span>
          </div>

          {/* Edit Weak Topics */}
          <div>
            <label htmlFor="profile-weak-topics" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Weak Topics
            </label>
            <input
              id="profile-weak-topics"
              type="text"
              value={weakTopics}
              onChange={(e) => setWeakTopics(e.target.value)}
              className="mt-1.5 w-full bg-slate-950/60 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors"
            />
            <span className="text-[10px] text-slate-500 mt-1.5 block">Separate with commas (e.g. Graphs, Dynamic Programming).</span>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed shadow-indigo-600/15 hover:shadow-indigo-600/25 transition-all"
            >
              {submitting ? 'Updating settings...' : 'Save Settings'}
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
