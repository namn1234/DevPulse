import React, { useEffect, useState, useRef } from 'react';
import API from '../api/api.js';
import { motion } from 'framer-motion';
import html2canvas from 'html2canvas';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import {
  Share2,
  Calendar,
  Clock,
  Code,
  Flame,
  Bug,
  Smile,
  BarChart3,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';

const ranges = [
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: '3months', label: 'Last 3 Months' },
  { value: 'all', label: 'All Time' },
];

export const Insights = () => {
  const [range, setRange] = useState('month');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const reportRef = useRef();

  useEffect(() => {
    fetchInsights();
  }, [range]);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/stats/insights?range=${range}`);
      setData(res.data);
    } catch (err) {
      console.error('Failed to fetch insights:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!reportRef.current) return;
    
    toast.loading('Rendering report image...');
    try {
      const canvas = await html2canvas(reportRef.current, {
        useCORS: true,
        backgroundColor: '#0F1117',
        scale: 2, // scale up for higher quality text
      });

      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `devpulse-wrapped-${range}-${new Date().toISOString().split('T')[0]}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.dismiss();
      toast.success('DevWrapped Report downloaded as PNG!');
    } catch (err) {
      console.error('Failed to capture screen:', err);
      toast.dismiss();
      toast.error('Failed to generate report image');
    }
  };

  if (loading && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-darkBg text-textPrimary">
        <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-primaryCyan animate-spin" />
      </div>
    );
  }

  const productiveDays = data?.productiveDays || [];
  const productiveHours = data?.productiveHours || [];
  const topProject = data?.topProject || { name: 'None', hours: 0 };
  const topLanguage = data?.topLanguage || { name: 'None', hours: 0 };
  const moodCorrelation = data?.moodCorrelation || { before: 5, after: 5 };
  const focusScore = data?.focusScore || { average: 0, trend: [] };
  const longestStreak = data?.longestStreak || 0;
  const bugsRate = data?.bugsRate || { opened: 0, fixed: 0, rate: 0 };
  const totalHours = data?.totalHours || 0;

  // Render 24 hrs x 7 days productivity grid
  const renderHourlyHeatmap = () => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    const getIntensityClass = (hrsLogged) => {
      if (!hrsLogged || hrsLogged === 0) return 'bg-slate-800/30';
      if (hrsLogged < 0.5) return 'bg-primaryCyan/20';
      if (hrsLogged < 1.5) return 'bg-primaryCyan/45';
      if (hrsLogged < 3) return 'bg-primaryCyan/75';
      return 'bg-primaryCyan';
    };

    return (
      <div className="flex flex-col gap-1 overflow-x-auto pb-2 pr-1 font-mono text-[9px] text-textMuted select-none scrollbar-thin">
        {/* Hour Header */}
        <div className="flex gap-1.5 min-w-[500px]">
          <div className="w-14 shrink-0" />
          {hours.map((h) => (
            <div key={h} className="w-3 text-center shrink-0">
              {h}
            </div>
          ))}
        </div>

        {/* Days grid */}
        {days.map((day) => (
          <div key={day} className="flex gap-1.5 items-center min-w-[500px]">
            <div className="w-14 shrink-0 font-heading truncate text-left font-semibold">
              {day.slice(0, 3)}
            </div>
            {hours.map((hour) => {
              const match = productiveHours.find((h) => h.day === day && h.hour === hour);
              const hrsLogged = match ? match.hours : 0;
              return (
                <div
                  key={hour}
                  className={`w-3 h-3 rounded-[2px] shrink-0 relative group ${getIntensityClass(
                    hrsLogged
                  )}`}
                >
                  {/* Tooltip */}
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-[10px] text-textPrimary px-2 py-1 rounded shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap font-mono">
                    {day}, {hour}:00: {hrsLogged} hrs
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-black tracking-wide">DEVWRAPPED</h1>
          <p className="text-textMuted text-sm mt-0.5">Comprehensive developer-wrapped statistics generated at runtime.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Range dropdown */}
          <div className="relative flex-1 md:flex-none">
            <select
              value={range}
              onChange={(e) => setRange(e.target.value)}
              className="w-full md:w-48 appearance-none py-2 pl-4 pr-10 bg-darkCard border border-slate-850 focus:border-primaryCyan rounded-xl outline-none font-heading text-xs font-bold text-textPrimary"
            >
              {ranges.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted pointer-events-none" />
          </div>

          {/* Share as Image */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-tr from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-xs shadow-md shadow-primaryCyan/10 shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 stroke-[2.5]" />
            SHARE REPORT
          </button>
        </div>
      </div>

      {/* Main Wrapped Card Container */}
      <div
        ref={reportRef}
        className="border border-slate-850 bg-darkCard rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden space-y-8"
      >
        {/* Glow aesthetics */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-primaryCyan/5 blur-[120px] pointer-events-none" />

        {/* Branding header */}
        <div className="flex justify-between items-center border-b border-slate-850 pb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primaryCyan to-secondaryViolet flex items-center justify-center">
              <span className="text-darkBg font-heading font-black text-sm">DP</span>
            </div>
            <div>
              <span className="font-heading font-bold text-sm tracking-wide bg-gradient-to-r from-primaryCyan to-secondaryViolet bg-clip-text text-transparent">
                DEVPULSE WRAPPED
              </span>
              <p className="text-[10px] text-textMuted font-heading font-semibold uppercase tracking-wider mt-0.5">
                Range: {ranges.find((r) => r.value === range)?.label}
              </p>
            </div>
          </div>
          <span className="font-mono text-[9px] text-textMuted">SYSTEM TIME: {new Date().toLocaleDateString()}</span>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { label: 'Total Hours Coded', value: `${totalHours}h`, icon: Clock, color: 'text-primaryCyan' },
            { label: 'Longest Streak', value: `${longestStreak} days`, icon: Flame, color: 'text-successGreen' },
            { label: 'Most Used Stack', value: topLanguage.name, icon: Code, color: 'text-secondaryViolet' },
            { label: 'Bug Resolution', value: `${bugsRate.rate}%`, icon: Bug, color: 'text-errorRed' },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-darkBg/40 border border-slate-850/60 p-5 rounded-2xl space-y-2">
                <span className="text-[9px] font-heading font-bold text-textMuted uppercase tracking-wider block">
                  {stat.label}
                </span>
                <div className="flex items-baseline gap-2">
                  <div className="text-xl md:text-2xl font-mono font-bold text-textPrimary truncate" title={stat.value}>
                    {stat.value}
                  </div>
                  <Icon className={`w-4 h-4 shrink-0 ${stat.color}`} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Productive Days (Bar Chart) */}
          <div className="bg-darkBg/20 border border-slate-850 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-primaryCyan" />
              PRODUCTIVE DAYS OF THE WEEK
            </h3>
            <div className="h-52 w-full">
              {productiveDays.some((d) => d.hours > 0) ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={productiveDays} margin={{ left: -20, right: 5, top: 10, bottom: 5 }}>
                    <XAxis
                      dataKey="name"
                      stroke="#6B7A99"
                      style={{ fontSize: 9, fontFamily: 'Space Grotesk' }}
                      tickFormatter={(tick) => tick.slice(0, 3)}
                    />
                    <YAxis
                      stroke="#6B7A99"
                      style={{ fontSize: 9, fontFamily: 'JetBrains Mono' }}
                    />
                    <Tooltip
                      contentStyle={{ background: '#1A1D27', border: '1px solid #334155' }}
                      itemStyle={{ color: '#00D4FF', fontFamily: 'JetBrains Mono' }}
                    />
                    <Bar dataKey="hours" fill="#00D4FF" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-center">
                  <span className="text-xs font-heading text-textMuted uppercase">No sessions logged</span>
                </div>
              )}
            </div>
          </div>

          {/* Focus Score Line Chart */}
          <div className="bg-darkBg/20 border border-slate-850 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-secondaryViolet" />
              FOCUS SCORE AVERAGE: {focusScore.average}
            </h3>
            <div className="h-52 w-full">
              {focusScore.trend?.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={focusScore.trend} margin={{ left: -20, right: 5, top: 10, bottom: 5 }}>
                    <XAxis
                      dataKey="date"
                      stroke="#6B7A99"
                      style={{ fontSize: 9, fontFamily: 'JetBrains Mono' }}
                      tickFormatter={(tick) => tick.slice(5)}
                    />
                    <YAxis
                      stroke="#6B7A99"
                      domain={[0, 100]}
                      style={{ fontSize: 9, fontFamily: 'JetBrains Mono' }}
                    />
                    <Tooltip
                      contentStyle={{ background: '#1A1D27', border: '1px solid #334155' }}
                      itemStyle={{ color: '#7C3AED', fontFamily: 'JetBrains Mono' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-center">
                  <span className="text-xs font-heading text-textMuted uppercase">No Focus Scores compiled</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Productive Hour (24 hrs Heatmap Grid) */}
        <div className="bg-darkBg/20 border border-slate-850 rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primaryCyan" />
            PRODUCTIVE HOURS GRID (24HRS X 7DAYS)
          </h3>
          <div className="w-full">
            {productiveHours.length > 0 ? (
              renderHourlyHeatmap()
            ) : (
              <div className="py-12 text-center">
                <span className="text-xs font-heading text-textMuted uppercase">No hourly metrics available</span>
              </div>
            )}
          </div>
        </div>

        {/* Mood correlations & Bug breakdowns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Mood correlations */}
          <div className="bg-darkBg/40 border border-slate-850 p-5 rounded-2xl space-y-3 flex flex-col justify-between">
            <span className="text-[9px] font-heading font-bold text-textMuted uppercase tracking-wider block">
              MOOD CORRELATION
            </span>
            <div className="flex items-center justify-around py-2">
              <div className="text-center">
                <p className="text-2xl">😐</p>
                <p className="text-[10px] text-textMuted font-heading font-semibold uppercase mt-1">BEFORE</p>
                <p className="text-sm font-mono font-bold text-textPrimary mt-0.5">{moodCorrelation.before}/10</p>
              </div>
              <span className="text-textMuted text-lg">➔</span>
              <div className="text-center">
                <p className="text-2xl">😊</p>
                <p className="text-[10px] text-textMuted font-heading font-semibold uppercase mt-1">AFTER</p>
                <p className="text-sm font-mono font-bold text-primaryCyan mt-0.5">{moodCorrelation.after}/10</p>
              </div>
            </div>
            <p className="text-[10px] text-textMuted leading-relaxed text-center">
              {moodCorrelation.after > moodCorrelation.before
                ? 'Your mood improves after coding sessions (burnout risk: LOW).'
                : 'Your mood degrades or remains flat after coding (burnout risk: HIGH).'}
            </p>
          </div>

          {/* Top Project info */}
          <div className="bg-darkBg/40 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between space-y-3">
            <span className="text-[9px] font-heading font-bold text-textMuted uppercase tracking-wider block">
              MOST WORKED PROJECT
            </span>
            <div className="space-y-1">
              <div className="text-lg font-heading font-bold text-textPrimary truncate" title={topProject.name}>
                {topProject.name}
              </div>
              <div className="text-xl font-mono font-black text-primaryCyan">
                {topProject.hours} hrs
              </div>
            </div>
            <p className="text-[10px] text-textMuted leading-relaxed">
              This project consumed the majority of your logged focus cycles in the selected range.
            </p>
          </div>

          {/* Bug resolution rate */}
          <div className="bg-darkBg/40 border border-slate-850 p-5 rounded-2xl flex flex-col justify-between space-y-3">
            <span className="text-[9px] font-heading font-bold text-textMuted uppercase tracking-wider block">
              BUG RESOLUTION METRICS
            </span>
            <div className="space-y-1">
              <div className="text-lg font-heading font-bold text-textPrimary">
                {bugsRate.fixed} / {bugsRate.opened} Bugs Fixed
              </div>
              <div className="text-xl font-mono font-black text-errorRed">
                {bugsRate.rate}% resolution
              </div>
            </div>
            <p className="text-[10px] text-textMuted leading-relaxed">
              Considers bugs logged and resolved within the selected range across all active databases.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Insights;
