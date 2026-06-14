import React, { useEffect, useState } from 'react';
import API from '../api/api.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Plus,
  Flame,
  CheckCircle,
  Clock,
  Zap,
  TrendingUp,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';

const types = ['daily', 'weekly', 'monthly'];
const units = ['hours', 'bugs', 'projects', 'concepts', 'commits', 'tasks'];

export const Goals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [type, setType] = useState('daily');
  const [targetCount, setTargetCount] = useState(2);
  const [unit, setUnit] = useState('hours');

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await API.get('/goals');
      setGoals(res.data);
    } catch (err) {
      console.error('Failed to fetch goals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!title.trim() || targetCount < 1) return;

    try {
      await API.post('/goals', {
        title: title.trim(),
        type,
        targetCount,
        unit,
      });

      setShowModal(false);
      setTitle('');
      setType('daily');
      setTargetCount(2);
      setUnit('hours');
      fetchGoals();
      toast.success('Goal established');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create goal';
      toast.error(message);
    }
  };

  const handleUpdateProgress = async (id, currentProgressList, diff) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const match = currentProgressList.find((p) => p.date === todayStr);
    const newCount = Math.max(0, (match ? match.count : 0) + diff);

    try {
      await API.patch(`/goals/${id}/progress`, {
        date: todayStr,
        count: newCount,
      });
      fetchGoals();
      toast.success('Goal progress updated');
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Delete this goal track? This will remove historical progress records.')) {
      return;
    }

    try {
      await API.delete(`/goals/${id}`);
      fetchGoals();
      toast.success('Goal removed');
    } catch (error) {
      toast.error('Failed to remove goal');
    }
  };

  // Render a mini 30-day calendar progress graph for a goal
  const renderGoalCalendar = (goal) => {
    const cells = [];
    const now = new Date();
    
    // Last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const match = goal.progress.find((p) => p.date === dateStr);
      const count = match ? match.count : 0;
      
      cells.push({
        date: dateStr,
        count,
        percent: Math.min(100, Math.round((count / goal.targetCount) * 100)),
      });
    }

    const getIntensityClass = (percent) => {
      if (percent === 0) return 'bg-slate-800/40 border border-slate-900/60';
      if (percent < 50) return 'bg-secondaryViolet/20 border border-secondaryViolet/10';
      if (percent < 100) return 'bg-secondaryViolet/55 border border-secondaryViolet/30';
      return 'bg-secondaryViolet border border-secondaryViolet/50';
    };

    return (
      <div className="flex gap-1 overflow-x-auto pb-1 select-none scrollbar-none max-w-full justify-start md:justify-end">
        {cells.map((day, idx) => (
          <div
            key={idx}
            className={`w-3.5 h-3.5 rounded-sm shrink-0 transition-transform duration-200 hover:scale-125 cursor-pointer relative group ${getIntensityClass(
              day.percent
            )}`}
          >
            {/* Tooltip */}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-[10px] text-textPrimary px-2 py-1 rounded shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap font-mono">
              {day.date}: {day.count}/{goal.targetCount} {goal.unit} ({day.percent}%)
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-black tracking-wide">GOALS & HABITS</h1>
          <p className="text-textMuted text-sm mt-0.5">Establish daily, weekly, or monthly coding routines. Measure discipline.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-tr from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-sm shadow-md shadow-primaryCyan/10"
        >
          <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
          NEW GOAL
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-primaryCyan animate-spin" />
        </div>
      ) : goals.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {goals.map((goal, idx) => {
            const todayStr = new Date().toISOString().split('T')[0];
            const todayProgress = goal.progress.find((p) => p.date === todayStr)?.count || 0;
            const percent = Math.min(100, Math.round((todayProgress / goal.targetCount) * 100));

            return (
              <motion.div
                key={goal._id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: idx * 0.05 }}
                className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 glow-card flex flex-col justify-between space-y-6"
              >
                {/* Header & streak */}
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <h2 className="text-lg font-heading font-bold text-textPrimary truncate" title={goal.title}>
                      {goal.title}
                    </h2>
                    <p className="text-[10px] text-textMuted font-heading font-semibold uppercase tracking-wider mt-0.5">
                      {goal.type} target: {goal.targetCount} {goal.unit}
                    </p>
                  </div>
                  <div className="flex gap-2 items-center shrink-0">
                    <span className="text-xs font-mono font-bold text-successGreen bg-successGreen/5 border border-successGreen/10 px-2.5 py-1 rounded-lg flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 fill-successGreen" />
                      {goal.streak}d streak
                    </span>
                    <button
                      onClick={() => handleDeleteGoal(goal._id)}
                      className="p-2 text-textMuted hover:text-errorRed hover:bg-red-500/10 rounded-xl transition-colors outline-none border border-transparent hover:border-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar and manual controls */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-xs font-mono">
                    <span className="text-textMuted">Today's Progress</span>
                    <span className="text-textPrimary font-semibold">
                      {todayProgress}/{goal.targetCount} {goal.unit} ({percent}%)
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex-1 h-3 bg-darkBg border border-slate-850 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primaryCyan to-secondaryViolet transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    {/* Control buttons */}
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        onClick={() => handleUpdateProgress(goal._id, goal.progress, -1)}
                        className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-750 text-textPrimary flex items-center justify-center font-bold text-base outline-none border border-slate-700/60"
                      >
                        -
                      </button>
                      <button
                        onClick={() => handleUpdateProgress(goal._id, goal.progress, 1)}
                        className="w-8 h-8 rounded-lg bg-primaryCyan text-darkBg hover:opacity-90 flex items-center justify-center font-bold text-base outline-none shadow-md shadow-primaryCyan/10"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                {/* Heatmap Row */}
                <div className="pt-4 border-t border-slate-850/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                  <span className="text-[10px] font-heading font-semibold text-textMuted uppercase tracking-wider">
                    LAST 30 DAYS GRID
                  </span>
                  <div className="max-w-full w-full md:w-auto">
                    {renderGoalCalendar(goal)}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="py-24 bg-darkCard border border-slate-800/60 rounded-2xl flex flex-col items-center justify-center text-center px-4">
          <Target className="w-12 h-12 text-textMuted mb-2" />
          <h2 className="text-lg font-heading font-medium text-textPrimary">No Goals Pinned</h2>
          <p className="text-xs text-textMuted max-w-sm mt-1 mb-6">
            Log progress incrementally. Keep daily commit targets, bug-squash bounds, and training goals.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-tr from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-xs shadow-md shadow-primaryCyan/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            ESTABLISH A TARGET
          </button>
        </div>
      )}

      {/* Create Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-darkCard border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5"
            >
              <h2 className="text-lg font-heading font-bold text-textPrimary">ESTABLISH NEW GOAL</h2>

              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Code for 2 hours"
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      Goal Type
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full py-2 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
                    >
                      {types.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      Unit
                    </label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="w-full py-2 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
                    >
                      {units.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Target Count per period
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={targetCount}
                    onChange={(e) => setTargetCount(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary"
                  />
                </div>

                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 text-textPrimary border border-slate-700/60 font-heading font-bold rounded-xl text-xs"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-primaryCyan to-secondaryViolet hover:opacity-90 font-heading font-bold rounded-xl text-xs text-darkBg"
                  >
                    INITIALIZE
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default Goals;
