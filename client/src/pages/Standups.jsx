import React, { useEffect, useState } from 'react';
import API from '../api/api.js';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  Calendar,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  Trash,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Standups = () => {
  const [standups, setStandups] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form input states
  const [yesterday, setYesterday] = useState('');
  const [today, setToday] = useState('');
  const [blockers, setBlockers] = useState('');
  const [submittedToday, setSubmittedToday] = useState(false);
  const [todayStandupId, setTodayStandupId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Filters state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Weekly Summary
  const [weeklySummary, setWeeklySummary] = useState('');

  useEffect(() => {
    fetchStandups();
  }, []);

  const fetchStandups = async () => {
    setLoading(true);
    try {
      const res = await API.get('/standups');
      setStandups(res.data);
      
      // Check if user submitted a standup today
      const todayStr = new Date().toISOString().split('T')[0];
      const match = res.data.find((s) => s.date === todayStr);

      if (match) {
        setYesterday(match.yesterday);
        setToday(match.today);
        setBlockers(match.blockers || '');
        setSubmittedToday(true);
        setTodayStandupId(match._id);
      } else {
        setSubmittedToday(false);
        setTodayStandupId(null);
        setYesterday('');
        setToday('');
        setBlockers('');
      }

      // Compute weekly summary if there are standups
      generateWeeklySummary(res.data);
    } catch (err) {
      console.error('Failed to fetch standups:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateWeeklySummary = (list) => {
    // Take the last 7 days of standups
    const last7 = list.slice(0, 7);
    if (last7.length === 0) {
      setWeeklySummary('No standups logged in the last 7 days.');
      return;
    }

    let summaryText = `### 📅 WEEKLY STANDUP SUMMARY\n\n`;
    summaryText += `*Compiled from ${last7.length} logs in the past week:*\n\n`;

    last7.forEach((s) => {
      summaryText += `#### 🗓️ Date: ${s.date}\n`;
      summaryText += `* **Completed**: ${s.yesterday}\n`;
      summaryText += `* **Working On**: ${s.today}\n`;
      if (s.blockers) {
        summaryText += `* **Blockers**: ${s.blockers}\n`;
      }
      summaryText += `\n`;
    });

    setWeeklySummary(summaryText);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!yesterday.trim() || !today.trim()) return;

    try {
      if (submittedToday && isEditing) {
        // Edit existing standup
        const res = await API.patch(`/standups/${todayStandupId}`, {
          yesterday: yesterday.trim(),
          today: today.trim(),
          blockers: blockers.trim(),
        });
        setIsEditing(false);
        toast.success('Standup updated successfully');
      } else {
        // Create new standup
        const res = await API.post('/standups', {
          yesterday: yesterday.trim(),
          today: today.trim(),
          blockers: blockers.trim(),
        });
        setSubmittedToday(true);
        setTodayStandupId(res.data._id);
        toast.success('Standup submitted successfully');
      }
      fetchStandups();
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit standup';
      toast.error(message);
    }
  };

  const handleExportMarkdown = () => {
    // Apply filters first
    const filtered = standups.filter((s) => {
      if (startDate && s.date < startDate) return false;
      if (endDate && s.date > endDate) return false;
      return true;
    });

    if (filtered.length === 0) {
      toast.error('No logs match filters for export');
      return;
    }

    let markdown = `# DEVPULSE STANDUPS REPORT\n\n`;
    markdown += `Generated on: ${new Date().toLocaleDateString()}\n\n`;

    filtered.forEach((s) => {
      markdown += `## 🗓️ Date: ${s.date}\n`;
      markdown += `* **Yesterday (Done)**: ${s.yesterday}\n`;
      markdown += `* **Today (Goal)**: ${s.today}\n`;
      if (s.blockers) {
        markdown += `* **Blockers**: ${s.blockers}\n`;
      }
      markdown += `\n---\n\n`;
    });

    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `devpulse-standups-${new Date().toISOString().split('T')[0]}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Markdown report downloaded!');
  };

  const filteredStandups = standups.filter((s) => {
    if (startDate && s.date < startDate) return false;
    if (endDate && s.date > endDate) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-black tracking-wide">DAILY STANDUPS</h1>
        <p className="text-textMuted text-sm mt-0.5">Log achievements, current priorities, and blockers. Export summaries.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
        {/* Standup logger form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 glow-card">
            <h2 className="text-lg font-heading font-bold text-textPrimary mb-4">
              {submittedToday && !isEditing ? "TODAY'S SUBMISSION COMPLETED" : 'LOG DAILY STANDUP'}
            </h2>

            {submittedToday && !isEditing ? (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-successGreen shrink-0" />
                  <div className="text-xs">
                    <p className="font-heading font-bold text-textPrimary">Standup submitted for today.</p>
                    <p className="text-textMuted mt-0.5">Enforcement limit: one standup per day (editable until midnight).</p>
                  </div>
                </div>

                <div className="space-y-4 pt-2">
                  <div>
                    <h3 className="text-xs font-heading font-semibold text-primaryCyan uppercase tracking-wider mb-1">
                      Yesterday
                    </h3>
                    <p className="text-sm font-mono text-textPrimary leading-relaxed bg-darkBg/60 border border-slate-800/60 p-3 rounded-xl">
                      {yesterday}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-xs font-heading font-semibold text-secondaryViolet uppercase tracking-wider mb-1">
                      Today
                    </h3>
                    <p className="text-sm font-mono text-textPrimary leading-relaxed bg-darkBg/60 border border-slate-800/60 p-3 rounded-xl">
                      {today}
                    </p>
                  </div>
                  {blockers && (
                    <div>
                      <h3 className="text-xs font-heading font-semibold text-errorRed uppercase tracking-wider mb-1">
                        Blockers
                      </h3>
                      <p className="text-sm font-mono text-errorRed/90 leading-relaxed bg-errorRed/5 border border-errorRed/10 p-3 rounded-xl">
                        {blockers}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="mt-6 w-full py-2.5 bg-slate-800 hover:bg-slate-750 active:scale-[0.98] transition-all text-textPrimary font-heading font-bold rounded-xl text-xs text-center border border-slate-700/60 outline-none"
                >
                  EDIT STANDUP LOG
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    What did you work on yesterday?
                  </label>
                  <textarea
                    required
                    value={yesterday}
                    onChange={(e) => setYesterday(e.target.value)}
                    placeholder="Built User models, configured auth middlewares, wrote rate limiters..."
                    rows={2}
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50 resize-none leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    What are you focusing on today?
                  </label>
                  <textarea
                    required
                    value={today}
                    onChange={(e) => setToday(e.target.value)}
                    placeholder="Designing collapsible Sidebars, wiring dashboard components..."
                    rows={2}
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50 resize-none leading-relaxed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Any Blockers? (Optional)
                  </label>
                  <textarea
                    value={blockers}
                    onChange={(e) => setBlockers(e.target.value)}
                    placeholder="GitHub REST API rate limiting unauthenticated requests..."
                    rows={2}
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50 resize-none leading-relaxed"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-2.5 bg-slate-850 hover:bg-slate-800 text-textPrimary border border-slate-700/60 font-heading font-bold rounded-xl text-xs outline-none"
                    >
                      CANCEL
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-gradient-to-r from-primaryCyan to-secondaryViolet hover:opacity-90 font-heading font-bold rounded-xl text-xs text-darkBg outline-none"
                  >
                    {isEditing ? 'SAVE CHANGES' : 'TRANSMIT LOG'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Weekly Auto-summary */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between min-h-[350px]">
          <div className="space-y-4">
            <h2 className="text-lg font-heading font-semibold text-textPrimary flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primaryCyan" />
              AUTO-SUMMARY
            </h2>
            <div className="p-4 bg-darkBg/60 border border-slate-850 rounded-xl font-mono text-[10px] text-textPrimary leading-relaxed whitespace-pre-wrap h-56 overflow-y-auto pr-1">
              {weeklySummary}
            </div>
          </div>
          <span className="text-[9px] text-textMuted font-heading font-semibold uppercase tracking-wider text-center block mt-3">
            Recalculates weekly standups dynamically
          </span>
        </div>
      </div>

      {/* Standups History */}
      <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-lg font-heading font-semibold text-textPrimary flex items-center gap-2">
            <FileText className="w-5 h-5 text-textMuted" />
            STANDUP ARCHIVES
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Filters */}
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-darkBg border border-slate-800 rounded-lg text-[10px] font-mono p-1.5 outline-none text-textMuted"
              />
              <span className="text-xs text-textMuted font-heading font-bold">➔</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-darkBg border border-slate-800 rounded-lg text-[10px] font-mono p-1.5 outline-none text-textMuted"
              />
            </div>

            {/* Export Markdown */}
            <button
              onClick={handleExportMarkdown}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-xs font-heading font-bold rounded-xl border border-slate-700/60 outline-none transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              EXPORT AS MD
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-8 flex justify-center">
            <div className="w-8 h-8 rounded-full border-2 border-slate-800 border-t-primaryCyan animate-spin" />
          </div>
        ) : filteredStandups.length > 0 ? (
          <div className="space-y-4">
            {filteredStandups.map((s) => (
              <div
                key={s._id}
                className="p-5 bg-darkBg/30 border border-slate-850 rounded-xl space-y-3 font-mono text-xs hover:border-slate-800 transition-colors"
              >
                <div className="flex justify-between items-center text-xs font-heading border-b border-slate-850 pb-2 mb-2">
                  <span className="font-black text-primaryCyan flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-textMuted" /> {s.date}
                  </span>
                  {s.date === new Date().toISOString().split('T')[0] && (
                    <span className="text-[9px] font-bold text-successGreen bg-successGreen/5 border border-successGreen/10 px-2 py-0.5 rounded-full">
                      Today
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider mb-1">
                      Completed Tasks
                    </h4>
                    <p className="text-textPrimary leading-relaxed">{s.yesterday}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider mb-1">
                      Today's Priorities
                    </h4>
                    <p className="text-textPrimary leading-relaxed">{s.today}</p>
                  </div>
                </div>

                {s.blockers && (
                  <div className="pt-2 border-t border-slate-850/60">
                    <h4 className="text-[10px] font-heading font-bold text-errorRed uppercase tracking-wider mb-1">
                      Blockers Encountered
                    </h4>
                    <p className="text-errorRed/90 leading-relaxed">{s.blockers}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <AlertCircle className="w-8 h-8 text-textMuted mb-2" />
            <p className="text-sm font-heading font-medium text-textPrimary">No Standup Logs Found</p>
            <p className="text-xs text-textMuted">Widen the date range or log a standup today.</p>
          </div>
        )}
      </div>
    </div>
  );
};
export default Standups;
