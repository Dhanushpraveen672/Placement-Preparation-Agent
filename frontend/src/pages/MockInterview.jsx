import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function MockInterview() {
  const { user } = useAuth();
  
  // Selection State
  const [selectedType, setSelectedType] = useState('Technical');
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Active Session State
  const [session, setSession] = useState(null); // active interview data
  const [activeQuestion, setActiveQuestion] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [totalRounds, setTotalRounds] = useState(3);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);

  // Timer State
  const [seconds, setSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // Completed Session Report State
  const [report, setReport] = useState(null);
  const [error, setError] = useState(null);

  // Video Ref
  const videoRef = useRef(null);

  // Fetch history list on mount
  const fetchHistory = async () => {
    try {
      setHistoryLoading(true);
      const response = await axios.get('/api/interview/history');
      if (response.data.status === 'success') {
        setHistory(response.data.data.sessions);
      }
    } catch (err) {
      console.error('Failed to load interview history:', err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [report]);

  // Timer Effect
  useEffect(() => {
    let interval = null;
    if (timerActive) {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerActive]);

  // Camera stream effect
  useEffect(() => {
    let activeStream = null;
    if (session && videoRef.current) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(stream => {
          activeStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => {
          console.warn("Camera access denied or missing:", err.message);
        });
    }
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [session]);

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartInterview = async () => {
    setStarting(true);
    setError(null);
    setReport(null);
    setSession(null);
    setSeconds(0);
    try {
      const response = await axios.post('/api/interview/start', { type: selectedType });
      if (response.data.status === 'success') {
        const { sessionId, questionText, currentQuestionIndex, totalQuestions } = response.data.data;
        setSession({ id: sessionId, type: selectedType });
        setActiveQuestion(questionText);
        setCurrentIdx(currentQuestionIndex);
        setTotalRounds(totalQuestions);
        setTimerActive(true);
      }
    } catch (err) {
      console.error('Failed to start interview:', err);
      setError(err.response?.data?.message || 'Failed to start interview session.');
    } finally {
      setStarting(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answer.trim() || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await axios.post('/api/interview/answer', {
        sessionId: session.id,
        answer: answer
      });

      if (response.data.status === 'success') {
        const resultData = response.data.data;
        setAnswer('');
        
        if (resultData.completed) {
          // Stop timer and show report
          setTimerActive(false);
          setSession(null);
          setReport(resultData.session);
        } else {
          // Move to next question
          setActiveQuestion(resultData.questionText);
          setCurrentIdx(resultData.currentQuestionIndex);
        }
      }
    } catch (err) {
      console.error('Failed to submit answer:', err);
      setError(err.response?.data?.message || 'Failed to submit response.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoadReport = async (id) => {
    setError(null);
    setReport(null);
    setSession(null);
    try {
      const response = await axios.get(`/api/interview/report/${id}`);
      if (response.data.status === 'success') {
        setReport(response.data.data.session);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load interview report details.');
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;

    const mdContent = `# AI Mock Interview Report
Type: ${report.type} Interview
Target Role: ${report.targetRole}
Skill Level Evaluation: ${report.skillLevel}
Overall Score: ${report.overallPerformance.averageOverall}/100
Date: ${new Date(report.createdAt).toLocaleDateString()}

## Performance Breakdown
- Technical Accuracy: ${report.overallPerformance.averageTechnicalAccuracy}/100
- Communication: ${report.overallPerformance.averageCommunication}/100
- Confidence: ${report.overallPerformance.averageConfidence}/100
- Problem Solving: ${report.overallPerformance.averageProblemSolving}/100

## Summary Advisor Critique
${report.overallPerformance.summaryFeedback}

## Question by Question Details
${report.questions.map((q, idx) => `
### Round ${idx + 1}: ${q.questionText}
* **Candidate Answer**: "${q.userAnswer}"
* **Critique & Advice**: ${q.evaluation.feedback}
* **Round Scores**: Overall: ${q.evaluation.overall}/100 | Technical: ${q.evaluation.technicalAccuracy}/100 | Communication: ${q.evaluation.communication}/100
`).join('\n')}

---
Generated by Placement Prep Agent Mock Interview System.
`;

    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Interview_Report_${report.type}_${new Date(report.createdAt).toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 65) return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
  };

  return (
    <div className="flex-1 bg-slate-950 p-6 md:p-8 space-y-8 overflow-y-auto max-h-[calc(100vh-64px)]">
      
      {/* Header */}
      <div className="border-b border-slate-900 pb-6">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100">
          AI Mock Interviews
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Simulate standard corporate recruitment rounds with conversational evaluation loops
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-455 font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Left Side: Setup or History List */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: New Session Setup */}
          {!session && (
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
              <h3 className="text-sm font-bold text-slate-200 mb-4">Start New Session</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 block mb-2">Select Round Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Technical', 'HR', 'Behavioral', 'System Design'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`p-3 rounded-xl text-left border text-xs transition-all ${
                          selectedType === type
                            ? 'bg-indigo-600/10 border-indigo-500/50 text-indigo-400 font-semibold'
                            : 'bg-slate-950 border-slate-850/80 text-slate-400 hover:border-slate-800'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleStartInterview}
                  disabled={starting}
                  className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition-all"
                >
                  {starting ? 'Starting Session...' : 'Start Mock Interview'}
                </button>
              </div>
            </div>
          )}

          {/* Card: Active HUD Details with Camera Preview */}
          {session && (
            <div className="space-y-6 animate-fadeIn">
              
              {/* Floating Camera Preview */}
              <div className="bg-slate-900/60 border border-slate-850 rounded-2xl overflow-hidden shadow-xl aspect-video relative bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className="absolute top-3 left-3 bg-red-500 text-white font-bold text-[8px] px-2 py-0.5 rounded uppercase tracking-wider animate-pulse flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white"></span> LIVE
                </div>
              </div>

              {/* HUD Details */}
              <div className="bg-slate-900/60 border border-indigo-900/30 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
                <h3 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" /> Interview HUD
                </h3>
                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between border-b border-slate-850 py-2">
                    <span className="text-slate-455">Session Type</span>
                    <span className="text-indigo-400 font-semibold uppercase">{session.type}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-850 py-2">
                    <span className="text-slate-455">Active Round</span>
                    <span className="text-slate-200 font-bold">Question {currentIdx + 1} of {totalRounds}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-850 py-2">
                    <span className="text-slate-455">Time Elapsed</span>
                    <span className="text-slate-250 font-mono font-bold text-xs">{formatTime(seconds)}</span>
                  </div>
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setTimerActive(false);
                        setSession(null);
                      }}
                      className="text-xs text-rose-500 font-semibold hover:text-rose-455"
                    >
                      Abort Interview
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* Card: Session History */}
          <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
            <h3 className="text-sm font-bold text-slate-200 mb-4">Completed Interviews</h3>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {historyLoading ? (
                <p className="text-center text-[10px] text-slate-550 animate-pulse">Loading sessions...</p>
              ) : history.length > 0 ? (
                history.map((h, idx) => (
                  <div
                    key={h._id || idx}
                    onClick={() => handleLoadReport(h._id)}
                    className="p-3.5 bg-slate-950/45 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition-all flex justify-between items-center"
                  >
                    <div>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-semibold uppercase">{h.type}</span>
                      <p className="text-xs font-semibold text-slate-350 mt-2">Target: {h.targetRole}</p>
                    </div>
                    <span className="text-xs font-extrabold text-slate-200">{h.overallPerformance?.averageOverall}%</span>
                  </div>
                ))
              ) : (
                <p className="text-[10px] text-slate-550 text-center italic py-4">No completed mock sessions.</p>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Conversation Frame or Report Screen */}
        <div className="lg:col-span-3">
          
          {/* Active Interview Panel */}
          {session ? (
            <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl space-y-6">
              
              <div className="p-4 bg-slate-950/60 border border-slate-855 rounded-xl">
                <span className="text-[9px] font-bold text-slate-550 uppercase">Interviewer Question</span>
                <p className="text-sm font-semibold text-slate-200 mt-2 leading-relaxed">{activeQuestion}</p>
              </div>

              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-555 block mb-2">Your Answer</label>
                  <textarea
                    required
                    rows={6}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type your answer clearly. Provide details, logical arguments, and metrics..."
                    className="w-full bg-slate-950 border border-slate-850 rounded-xl p-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/40"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !answer.trim()}
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md disabled:opacity-50 transition-all"
                  >
                    {submitting ? 'Evaluating response...' : 'Submit Answer'}
                  </button>
                </div>
              </form>

            </div>
          ) : report ? (
            
            // Completed Report Screen
            <div className="space-y-6 animate-fadeIn">
              
              {/* Report Header */}
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className={`w-24 h-24 rounded-full border-8 ${getScoreColor(report.overallPerformance.averageOverall)} flex items-center justify-center`}>
                    <div className="text-center">
                      <span className="text-2xl font-extrabold text-white">{report.overallPerformance.averageOverall}</span>
                      <span className="text-[8px] text-slate-500 block">Overall Score</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold uppercase">{report.type} INTERVIEW</span>
                    <h3 className="text-base font-bold text-slate-200 mt-2">Mock Performance Report</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Role target: <strong className="text-slate-355">{report.targetRole}</strong></p>
                  </div>
                </div>

                <button
                  onClick={handleDownloadReport}
                  className="px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950 hover:bg-slate-900 text-xs font-semibold text-indigo-400 flex items-center gap-1.5 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Report
                </button>
              </div>

              {/* Performance Score Dashboard */}
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl space-y-4">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Metrics Score Dashboard</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  
                  {/* Metric: Technical Accuracy */}
                  <div className="space-y-1.5 p-3 bg-slate-950/45 border border-slate-850 rounded-xl">
                    <div className="flex justify-between text-slate-400">
                      <span>Technical Accuracy</span>
                      <span className="font-bold text-slate-200">{report.overallPerformance.averageTechnicalAccuracy}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${report.overallPerformance.averageTechnicalAccuracy}%` }} />
                    </div>
                  </div>

                  {/* Metric: Communication */}
                  <div className="space-y-1.5 p-3 bg-slate-950/45 border border-slate-850 rounded-xl">
                    <div className="flex justify-between text-slate-400">
                      <span>Communication Score</span>
                      <span className="font-bold text-slate-200">{report.overallPerformance.averageCommunication}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-violet-500 h-1.5 rounded-full" style={{ width: `${report.overallPerformance.averageCommunication}%` }} />
                    </div>
                  </div>

                  {/* Metric: Confidence */}
                  <div className="space-y-1.5 p-3 bg-slate-950/45 border border-slate-850 rounded-xl">
                    <div className="flex justify-between text-slate-400">
                      <span>Confidence & Pace</span>
                      <span className="font-bold text-slate-200">{report.overallPerformance.averageConfidence}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${report.overallPerformance.averageConfidence}%` }} />
                    </div>
                  </div>

                  {/* Metric: Problem Solving */}
                  <div className="space-y-1.5 p-3 bg-slate-950/45 border border-slate-850 rounded-xl">
                    <div className="flex justify-between text-slate-400">
                      <span>Problem Solving logic</span>
                      <span className="font-bold text-slate-200">{report.overallPerformance.averageProblemSolving}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: `${report.overallPerformance.averageProblemSolving}%` }} />
                    </div>
                  </div>

                </div>
              </div>

              {/* Summary critique */}
              <div className="bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-sm shadow-xl">
                <span className="text-[9px] uppercase font-bold text-indigo-400 block mb-1">Executive Recruiter Feedback Critique</span>
                <p className="text-xs text-slate-350 leading-relaxed italic">"{report.overallPerformance.summaryFeedback}"</p>
              </div>

              {/* Round-by-round conversation logs */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Round Dialogue logs</h3>
                <div className="space-y-4">
                  {report.questions.map((q, idx) => (
                    <div key={idx} className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl backdrop-blur-sm space-y-3 text-xs">
                      <span className="text-[9px] px-2 py-0.5 rounded bg-slate-950 border border-slate-855 font-bold text-slate-500">ROUND {idx + 1}</span>
                      
                      <div className="space-y-1">
                        <strong className="text-slate-300 block">Question:</strong>
                        <p className="text-slate-400">{q.questionText}</p>
                      </div>

                      <div className="space-y-1 pt-2 border-t border-slate-850">
                        <strong className="text-slate-300 block">Candidate Answer:</strong>
                        <p className="text-slate-400 italic">"{q.userAnswer || 'No answer recorded.'}"</p>
                      </div>

                      <div className="p-3.5 bg-slate-950/45 border border-slate-850 rounded-xl mt-3 space-y-2">
                        <div className="flex justify-between items-center text-[10px] font-bold text-indigo-400 uppercase">
                          <span>Evaluation Notes</span>
                          <span>Round Score: {q.evaluation?.overall}%</span>
                        </div>
                        <p className="text-slate-350 leading-relaxed text-[11px]">{q.evaluation?.feedback}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          ) : (
            <div className="bg-slate-900/20 border border-dashed border-slate-850 p-12 rounded-2xl text-center flex flex-col items-center justify-center min-h-[450px] text-slate-550">
              <svg className="w-12 h-12 text-slate-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
              <h4 className="font-bold text-slate-450 text-sm">Interactive AI Interviewer ready</h4>
              <p className="text-[10px] text-slate-500 mt-1.5 max-w-xs leading-relaxed">Choose an interview round type on the left, start the session, and answer questions to receive real-time, scorecard evaluations</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
