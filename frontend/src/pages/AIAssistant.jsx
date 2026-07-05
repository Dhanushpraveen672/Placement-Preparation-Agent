import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function AIAssistant() {
  const { user } = useAuth();
  
  const [threads, setThreads] = useState([]);
  const [threadId, setThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Active Persona Mode
  const [chatMode, setChatMode] = useState('general');

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Fetch all chat threads for user
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      const response = await axios.get('/api/chat/history');
      if (response.data.status === 'success') {
        setThreads(response.data.data.threads);
      }
    } catch (err) {
      console.error('Failed to fetch chat history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [threadId]);

  // Load a specific thread
  const handleLoadThread = async (id) => {
    setError(null);
    setThreadId(id);
    try {
      const response = await axios.get(`/api/chat/history/${id}`);
      if (response.data.status === 'success') {
        setMessages(response.data.data.thread.messages);
      }
    } catch (err) {
      console.error('Failed to load chat thread:', err);
      setError('Failed to load conversation messages.');
    }
  };

  // Delete a thread
  const handleDeleteThread = async (e, id) => {
    e.stopPropagation(); // Stop thread loading trigger
    if (!window.confirm('Are you sure you want to delete this conversation?')) return;

    try {
      const response = await axios.delete(`/api/chat/history/${id}`);
      if (response.data.status === 'success') {
        if (threadId === id) {
          handleNewChat();
        } else {
          fetchHistory();
        }
      }
    } catch (err) {
      console.error('Failed to delete chat thread:', err);
    }
  };

  // Start new conversation
  const handleNewChat = () => {
    setThreadId(null);
    setMessages([]);
    setError(null);
  };

  // Send message
  const handleSend = async (textToSend) => {
    const text = textToSend || input;
    if (!text || !text.trim() || loading) return;

    setError(null);
    setInput('');
    setLoading(true);

    // Optimistically update UI with user's message
    const userMsg = { role: 'user', content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const response = await axios.post('/api/chat', {
        message: text,
        threadId: threadId,
        mode: chatMode
      });

      if (response.data.status === 'success') {
        const { threadId: newThreadId, messages: updatedMessages } = response.data.data;
        setThreadId(newThreadId);
        setMessages(updatedMessages);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setError(err.response?.data?.message || err.message || 'Failed to communicate with AI Copilot.');
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSend();
  };

  // Suggested Prompts
  const suggestedPrompts = [
    "Recommend DSA problems for Java.",
    "Generate HR interview questions.",
    "Review my resume.",
    "Create a weekly placement plan.",
    "Explain SQL joins."
  ];

  // Cohesive Markdown Parser
  const formatInlineCode = (text) => {
    const codeParts = text.split(/(`.*?`)/g);
    return codeParts.map((part, cIdx) => {
      if (part.startsWith('`') && part.endsWith('`')) {
        const codeText = part.slice(1, -1);
        return <code key={cIdx} className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-850 font-mono text-indigo-300 text-[10px]">{codeText}</code>;
      }
      return part;
    });
  };

  const formatBoldAndCode = (text) => {
    const boldParts = text.split(/(\*\*.*?\*\*)/g);
    return boldParts.map((part, bIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        const boldText = part.slice(2, -2);
        return <strong key={bIdx} className="font-bold text-slate-100">{formatInlineCode(boldText)}</strong>;
      }
      return <React.Fragment key={bIdx}>{formatInlineCode(part)}</React.Fragment>;
    });
  };

  const renderMarkdown = (text) => {
    if (!text) return '';
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('```')) {
        const match = part.match(/```(\w*)\n([\s\S]*?)```/);
        const lang = match ? match[1] : '';
        const code = match ? match[2] : part.slice(3, -3);
        
        return (
          <pre key={index} className="bg-slate-950 p-4 rounded-xl border border-slate-800 my-3 overflow-x-auto text-[11px] font-mono text-indigo-300">
            {lang && <div className="text-[9px] uppercase font-bold text-slate-500 mb-1 border-b border-slate-900 pb-1">{lang}</div>}
            <code>{code}</code>
          </pre>
        );
      }
      
      const lines = part.split('\n');
      return (
        <div key={index} className="space-y-1.5">
          {lines.map((line, lIdx) => {
            if (line.startsWith('### ')) {
              return <h4 key={lIdx} className="text-sm font-bold text-slate-200 mt-3 mb-1">{line.substring(4)}</h4>;
            }
            if (line.startsWith('## ')) {
              return <h3 key={lIdx} className="text-base font-extrabold text-slate-150 mt-4 mb-2">{line.substring(3)}</h3>;
            }
            if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
              const textContent = line.trim().substring(2);
              return (
                <div key={lIdx} className="flex items-start gap-2 text-xs text-slate-350 pl-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                  <span>{formatBoldAndCode(textContent)}</span>
                </div>
              );
            }
            return <p key={lIdx} className="text-xs text-slate-300 leading-relaxed">{formatBoldAndCode(line)}</p>;
          })}
        </div>
      );
    });
  };

  return (
    <div className="flex-1 bg-slate-950 flex h-[calc(100vh-64px)] relative overflow-hidden">
      
      {/* 1. Chat History Left Sidebar */}
      <aside className="w-64 bg-slate-900/50 border-r border-slate-800 flex flex-col justify-between shrink-0 hidden sm:flex">
        
        {/* Top items */}
        <div className="p-4 flex flex-col overflow-hidden space-y-4">
          <button
            onClick={handleNewChat}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950 hover:bg-slate-900 text-xs font-semibold text-slate-200 transition-colors"
          >
            <span>+</span> New Conversation
          </button>

          {/* Persona selector toggle */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-bold text-slate-550 uppercase tracking-wider px-1 block">Specialist Mode</span>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                onClick={() => setChatMode('general')}
                className={`py-2 px-3 rounded-lg text-left text-[11px] font-semibold transition-all border ${
                  chatMode === 'general'
                    ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-400'
                    : 'bg-slate-950/40 border-slate-850 text-slate-500 hover:text-slate-350'
                }`}
              >
                🌐 General Advisor
              </button>
              <button
                onClick={() => setChatMode('java')}
                className={`py-2 px-3 rounded-lg text-left text-[11px] font-semibold transition-all border ${
                  chatMode === 'java'
                    ? 'bg-amber-600/10 border-amber-500/50 text-amber-500'
                    : 'bg-slate-950/40 border-slate-850 text-slate-500 hover:text-slate-350'
                }`}
              >
                ☕ Java Specialist
              </button>
            </div>
          </div>

          <div className="h-px bg-slate-850" />
          
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">
            History Threads
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {historyLoading ? (
              <div className="p-4 text-center text-[10px] text-slate-500 animate-pulse">Loading histories...</div>
            ) : threads.length > 0 ? (
              threads.map((t) => {
                const isActive = threadId === t._id;
                return (
                  <div
                    key={t._id}
                    onClick={() => handleLoadThread(t._id)}
                    className={`group w-full flex items-center justify-between p-3 rounded-xl cursor-pointer text-xs transition-all border ${
                      isActive 
                        ? 'bg-indigo-600/10 border-indigo-500/40 text-slate-200' 
                        : 'bg-slate-950/45 border-slate-850/50 text-slate-400 hover:border-slate-800'
                    }`}
                  >
                    <span className="truncate pr-2 font-medium">{t.title}</span>
                    <button
                      onClick={(e) => handleDeleteThread(e, t._id)}
                      className="opacity-0 group-hover:opacity-100 hover:text-rose-400 text-slate-500 transition-all p-1"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                );
              })
            ) : (
              <div className="text-[10px] text-slate-550 text-center py-6 italic">No conversations recorded.</div>
            )}
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 border-t border-slate-850 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-indigo-400 text-xs">
            {user?.name?.substring(0, 2).toUpperCase()}
          </div>
          <div className="text-xs truncate">
            <p className="font-semibold text-slate-200">{user?.name}</p>
            <p className="text-[10px] text-slate-500">{user?.target_role}</p>
          </div>
        </div>

      </aside>

      {/* 2. Main Chat Workspace */}
      <div className="flex-1 flex flex-col justify-between h-full bg-slate-950">
        
        {/* Header bar */}
        <div className="p-4 border-b border-slate-900 bg-slate-950/80 backdrop-blur-md flex items-center justify-between z-10">
          <div>
            <h1 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
              Placement Prep Chatbot
            </h1>
            <p className="text-[10px] text-slate-550 mt-0.5">Custom Claude model with recruitment guardrails</p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
              chatMode === 'java'
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
            }`}>
              {chatMode === 'java' ? '☕ Java Specialist Mode' : '🌐 General Mode'}
            </span>
          </div>
          <button 
            onClick={handleNewChat}
            className="sm:hidden text-xs text-indigo-400 font-semibold"
          >
            New Chat
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-450 font-medium">
            {error}
          </div>
        )}

        {/* Messaging Box */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
          {messages.length > 0 ? (
            messages.map((msg, index) => {
              const isUser = msg.role === 'user';
              return (
                <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none shadow shadow-indigo-600/15'
                      : 'bg-slate-900 border border-slate-850 text-slate-200 rounded-tl-none'
                  }`}>
                    <div className="text-[9px] text-slate-500 mb-1.5 font-bold uppercase tracking-wider">
                      {isUser ? 'Candidate' : 'AI Copilot'}
                    </div>
                    <div>
                      {isUser ? <p>{msg.content}</p> : renderMarkdown(msg.content)}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            // Suggested Prompts Starter Layout
            <div className="max-w-2xl mx-auto h-full flex flex-col justify-center py-16 text-center space-y-8 animate-fadeIn">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-extrabold text-white text-2xl shadow-lg shadow-indigo-500/20 mx-auto mb-6">
                  P
                </div>
                <h2 className="text-xl font-extrabold text-slate-100">AI Prep Copilot</h2>
                <p className="text-xs text-slate-450 mt-1 max-w-sm mx-auto leading-relaxed">
                  Start a conversation by typing below, or select a suggested topic to explore recruitment preparation models
                </p>
              </div>

              {/* Suggestions Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 text-left">
                {suggestedPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="p-3 bg-slate-900/40 border border-slate-850 hover:border-slate-700 rounded-xl text-xs text-slate-300 hover:text-white transition-all flex items-center justify-between"
                  >
                    <span>{prompt}</span>
                    <span className="text-[10px] text-indigo-400 font-bold font-mono ml-2">&rarr;</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Typing Indicator */}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-900 border border-slate-850 rounded-2xl rounded-tl-none p-4 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input tray */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/80 backdrop-blur-md">
          <form onSubmit={handleFormSubmit} className="max-w-4xl mx-auto flex gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about time complexities, write SQL queries, format resumes, or try mock coding..."
              className="flex-1 bg-transparent px-3 py-2 text-xs text-slate-200 placeholder-slate-550 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-white font-semibold text-xs px-5 py-2.5 rounded-lg"
            >
              Send
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
