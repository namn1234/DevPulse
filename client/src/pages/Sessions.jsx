import React, { useEffect, useState, useContext } from 'react';
import API from '../api/api.js';
import { useTimer } from '../hooks/useTimer.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  Square,
  History,
  Trash2,
  Calendar,
  Layers,
  Code,
  Tag,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

const moods = [
  { emoji: '😴', label: 'Tired', score: 2 },
  { emoji: '😐', label: 'Neutral', score: 5 },
  { emoji: '😊', label: 'Happy', score: 8 },
  { emoji: '🔥', label: 'Focused', score: 10 },
];

const types = ['feature', 'bug', 'refactor', 'learning', 'other'];

export const Sessions = () => {
  const { isRunning, isPaused, formattedTime, seconds, startTimer, pauseTimer, resumeTimer, endTimer } = useTimer();

  // Active form state (session setup)
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('JavaScript');
  const [selectedType, setSelectedType] = useState('feature');
  const [selectedMoodBefore, setSelectedMoodBefore] = useState(moods[1]); // Neutral
  const [notes, setNotes] = useState('');

  // End Session modal state
  const [showEndModal, setShowEndModal] = useState(false);
  const [selectedMoodAfter, setSelectedMoodAfter] = useState(moods[2]); // Happy
  const [endingSessionId, setEndingSessionId] = useState(null);

  // History state
  const [history, setHistory] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Sync state with active session on load
  const [activeSession, setActiveSession] = useState(null);

  useEffect(() => {
    fetchProjects();
    fetchHistory();
    checkActiveSession();
  }, [page]);

  const checkActiveSession = async () => {
    try {
      const res = await API.get('/sessions?limit=1');
      const latest = res.data.sessions[0];
      if (latest && latest.endTime === null) {
        setActiveSession(latest);
        setSelectedProjectId(latest.projectId?._id || '');
        setSelectedLanguage(latest.language);
        setSelectedType(latest.type);
        setNotes(latest.notes);
        setEndingSessionId(latest._id);
      } else {
        setActiveSession(null);
        setEndingSessionId(null);
      }
    } catch (err) {
      console.error('Error checking active session:', err);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await API.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    }
  };

  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await API.get(`/sessions?page=${page}&limit=10`);
      setHistory(res.data.sessions);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleStart = async () => {
    try {
      const payload = {
        projectId: selectedProjectId || null,
        language: selectedLanguage,
        type: selectedType,
        mood_before: selectedMoodBefore,
        notes,
      };

      const res = await API.post('/sessions/start', payload);
      setEndingSessionId(res.data._id);
      setActiveSession(res.data);
      startTimer();
      toast.success('Coding session started. Focus activated!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to start session';
      toast.error(message);
    }
  };

  const handlePauseResume = () => {
    if (isPaused) {
      resumeTimer();
      toast.success('Session resumed');
    } else {
      pauseTimer();
      toast.success('Session paused');
    }
  };

  const handleOpenEndModal = () => {
    setShowEndModal(true);
  };

  const handleEnd = async () => {
    if (!endingSessionId) return;

    try {
      await API.patch(`/sessions/${endingSessionId}/end`, {
        mood_after: selectedMoodAfter,
      });

      endTimer();
      setShowEndModal(false);
      setEndingSessionId(null);
      setActiveSession(null);
      setNotes('');
      fetchHistory();
      toast.success('Session completed and logged!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to end session';
      toast.error(message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this session record? This will recalculate focus scores.')) {
      return;
    }

    try {
      await API.delete(`/sessions/${id}`);
      fetchHistory();
      toast.success('Session record deleted');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete session';
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-black tracking-wide">THE FOCUS ROOM</h1>
        <p className="text-textMuted text-sm mt-0.5">Enter deep work state. Log sessions, watch parameters, reduce noise.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Session Logger Controller */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 md:p-8 flex flex-col justify-between min-h-[400px] glow-card relative overflow-hidden">
            {/* Live session pulse indicator */}
            {isRunning && !isPaused && (
              <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-primaryCyan/5 border border-primaryCyan/20 px-3 py-1 rounded-full text-[10px] font-heading font-bold text-primaryCyan animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-primaryCyan" />
                ACTIVE WORKFLOW
              </div>
            )}

            {/* Timer Output */}
            <div className="flex flex-col items-center justify-center my-6 space-y-4">
              <span className="text-xs font-heading font-semibold text-textMuted uppercase tracking-widest">
                ELAPSED TIME
              </span>
              <div className="text-6xl md:text-7xl font-mono font-bold tracking-wider text-textPrimary select-all">
                {formattedTime}
              </div>
              {isPaused && (
                <span className="text-xs font-heading font-bold text-warningYellow tracking-wider">
                  PAUSED
                </span>
              )}
            </div>

            {/* Config & Controls */}
            {!isRunning && !activeSession ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Project Selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      Select Project
                    </label>
                    <select
                      value={selectedProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="w-full py-2.5 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary"
                    >
                      <option value="">No Project</option>
                      {projects.map((proj) => (
                        <option key={proj._id} value={proj._id}>
                          {proj.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Language Selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      Language
                    </label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="w-full py-2.5 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary"
                    >
                      {['JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'HTML/CSS', 'C++', 'Java', 'Other'].map(
                        (lang) => (
                          <option key={lang} value={lang}>
                            {lang}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* Type Selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      Session Type
                    </label>
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="w-full py-2.5 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
                    >
                      {types.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Mood Before */}
                <div className="space-y-2">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Mood Before Session
                  </label>
                  <div className="flex gap-4">
                    {moods.map((m) => (
                      <button
                        key={m.label}
                        type="button"
                        onClick={() => setSelectedMoodBefore(m)}
                        className={`flex-1 py-3 bg-darkBg border rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${
                          selectedMoodBefore.label === m.label
                            ? 'border-primaryCyan bg-primaryCyan/5'
                            : 'border-slate-850 hover:bg-slate-800/40 text-textMuted hover:text-textPrimary'
                        }`}
                      >
                        <span className="text-xl">{m.emoji}</span>
                        <span className="text-[9px] font-heading font-bold uppercase tracking-wider">
                          {m.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Work Notes */}
                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Session Notes
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Refactoring state management and squashing bugs..."
                    className="w-full px-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
                  />
                </div>

                {/* Start Button */}
                <button
                  onClick={handleStart}
                  className="w-full py-3.5 bg-gradient-to-r from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-sm shadow-md shadow-primaryCyan/15 flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-darkBg" />
                  START CODING SESSION
                </button>
              </div>
            ) : (
              // Active Session Controls
              <div className="space-y-6">
                <div className="bg-darkBg/60 border border-slate-800/60 p-4 rounded-xl space-y-3 font-mono text-xs text-textMuted">
                  <div className="flex justify-between">
                    <span>Project:</span>
                    <span className="text-textPrimary font-semibold">
                      {projects.find((p) => p._id === selectedProjectId)?.name || 'No Project'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Language:</span>
                    <span className="text-textPrimary font-semibold">{selectedLanguage}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="text-textPrimary font-semibold capitalize">{selectedType}</span>
                  </div>
                  {notes && (
                    <div className="flex justify-between">
                      <span>Notes:</span>
                      <span className="text-textPrimary font-semibold truncate max-w-[200px]">{notes}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={handlePauseResume}
                    className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-700 active:scale-[0.98] transition-all text-textPrimary border border-slate-700/60 font-heading font-bold rounded-xl text-xs flex items-center justify-center gap-2"
                  >
                    {isPaused ? (
                      <>
                        <Play className="w-4 h-4 text-primaryCyan fill-primaryCyan" />
                        RESUME SESSION
                      </>
                    ) : (
                      <>
                        <Pause className="w-4 h-4 text-warningYellow fill-warningYellow" />
                        PAUSE SESSION
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleOpenEndModal}
                    className="flex-1 py-3.5 bg-errorRed/10 hover:bg-errorRed/20 hover:text-errorRed active:scale-[0.98] transition-all text-errorRed border border-errorRed/20 font-heading font-bold rounded-xl text-xs flex items-center justify-center gap-2"
                  >
                    <Square className="w-4 h-4 fill-errorRed" />
                    END SESSION
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Info panel */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h2 className="text-lg font-heading font-semibold text-textPrimary flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primaryCyan" />
              FOCUS STATISTICS
            </h2>
            <p className="text-xs text-textMuted leading-relaxed">
              Coding sessions are synchronized in real-time. Pausing holds duration tracking. Ending calculations trigger instant Focus Score increments.
            </p>
          </div>
          <div className="p-4 bg-darkBg/60 border border-slate-850 rounded-xl space-y-4 font-heading text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-primaryCyan/10 flex items-center justify-center text-primaryCyan shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-textPrimary">Session Limits</p>
                <p className="text-[10px] text-textMuted">Max 40 points in focus algorithm (4 hrs)</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-secondaryViolet/10 flex items-center justify-center text-secondaryViolet shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-textPrimary">Project Hours</p>
                <p className="text-[10px] text-textMuted">Aggregated automatically into project dashboards</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History log */}
      <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary flex items-center gap-2">
            <History className="w-5 h-5 text-textMuted" />
            CODING HISTORY
          </h2>
        </div>

        {loadingHistory ? (
          <div className="py-8 flex justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-slate-800 border-t-primaryCyan animate-spin" />
          </div>
        ) : history.length > 0 ? (
          <div className="space-y-3">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-textMuted font-heading font-semibold">
                    <th className="py-3 px-4">PROJECT</th>
                    <th className="py-3 px-4">DATE</th>
                    <th className="py-3 px-4">TYPE</th>
                    <th className="py-3 px-4">LANGUAGE</th>
                    <th className="py-3 px-4 font-mono">DURATION</th>
                    <th className="py-3 px-4">MOOD</th>
                    <th className="py-3 px-4">NOTES</th>
                    <th className="py-3 px-4 text-center">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {history.map((session) => (
                    <tr key={session._id} className="hover:bg-slate-800/20 transition-all font-mono">
                      <td className="py-3 px-4 font-heading font-bold text-textPrimary">
                        {session.projectId?.name || 'No Project'}
                      </td>
                      <td className="py-3 px-4 text-textMuted">
                        {new Date(session.startTime).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-heading font-bold capitalize ${
                          session.type === 'bug'
                            ? 'bg-red-500/10 text-errorRed'
                            : session.type === 'refactor'
                            ? 'bg-purple-500/10 text-secondaryViolet'
                            : session.type === 'learning'
                            ? 'bg-amber-500/10 text-warningYellow'
                            : 'bg-cyan-500/10 text-primaryCyan'
                        }`}>
                          {session.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-textPrimary">{session.language}</td>
                      <td className="py-3 px-4 text-primaryCyan font-semibold">{session.durationMinutes}m</td>
                      <td className="py-3 px-4 text-base">
                        {session.mood_before?.emoji} ➔ {session.mood_after?.emoji || '😐'}
                      </td>
                      <td className="py-3 px-4 text-textMuted max-w-xs truncate" title={session.notes}>
                        {session.notes || '-'}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          onClick={() => handleDelete(session._id)}
                          className="p-1.5 text-textMuted hover:text-errorRed hover:bg-red-500/10 rounded-lg transition-colors outline-none"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-between items-center pt-4 border-t border-slate-800">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-xs font-heading font-bold border border-slate-700/60"
                >
                  PREVIOUS
                </button>
                <span className="text-xs font-mono text-textMuted">
                  PAGE {page} OF {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 bg-slate-850 hover:bg-slate-800 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-xs font-heading font-bold border border-slate-700/60"
                >
                  NEXT
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <History className="w-10 h-10 text-textMuted mb-2" />
            <p className="text-sm font-heading font-medium text-textPrimary">No Sessions Found</p>
            <p className="text-xs text-textMuted">Your completed coding sessions will be listed here.</p>
          </div>
        )}
      </div>

      {/* End Session Mood Modal */}
      <AnimatePresence>
        {showEndModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-darkCard border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6"
            >
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-heading font-bold text-textPrimary">CONGRATULATIONS!</h2>
                <p className="text-xs text-textMuted">How do you feel after this coding session?</p>
              </div>

              <div className="flex gap-4">
                {moods.map((m) => (
                  <button
                    key={m.label}
                    onClick={() => setSelectedMoodAfter(m)}
                    className={`flex-1 py-3.5 bg-darkBg border rounded-xl flex flex-col items-center justify-center gap-1 transition-all ${
                      selectedMoodAfter.label === m.label
                        ? 'border-primaryCyan bg-primaryCyan/5'
                        : 'border-slate-850 hover:bg-slate-800/40 text-textMuted hover:text-textPrimary'
                    }`}
                  >
                    <span className="text-2xl">{m.emoji}</span>
                    <span className="text-[9px] font-heading font-bold uppercase tracking-wider">
                      {m.label}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowEndModal(false)}
                  className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 text-textPrimary border border-slate-700/60 font-heading font-bold rounded-xl text-xs"
                >
                  CANCEL
                </button>
                <button
                  onClick={handleEnd}
                  className="flex-1 py-2.5 bg-gradient-to-r from-primaryCyan to-secondaryViolet hover:opacity-90 font-heading font-bold rounded-xl text-xs text-darkBg shadow-lg shadow-primaryCyan/10"
                >
                  SAVE & COMPLETE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Sessions;
