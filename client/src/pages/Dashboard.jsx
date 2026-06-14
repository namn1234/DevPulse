import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import API from '../api/api.js';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Timer,
  FolderGit2,
  Bug,
  Flame,
  ArrowUpRight,
  Plus,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const COLORS = ['#00D4FF', '#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#3B82F6'];

export const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await API.get('/stats/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-darkBg text-textPrimary">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-slate-800 border-t-primaryCyan animate-spin" />
          <span className="font-heading font-medium text-sm text-textMuted">BOOTING COMMAND CENTER...</span>
        </div>
      </div>
    );
  }

  const stats = data?.stats || { weeklyHours: 0, activeProjects: 0, bugsSquashed: 0, streak: 0 };
  const recentSessions = data?.recentSessions || [];
  const goals = data?.goals || [];
  const languages = data?.languages || [];
  const focusTrend = data?.focusTrend || [];
  const heatmap = data?.heatmap || [];
  const standup = data?.todayStandup;

  // Build GitHub contribution graph style heatmap (last 16 weeks)
  const renderHeatmap = () => {
    // Generate dates for last 16 weeks (112 days)
    const dates = [];
    const now = new Date();
    for (let i = 111; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const match = heatmap.find((h) => h.date === dateStr);
      dates.push({
        date: dateStr,
        count: match ? match.count : 0,
        dayOfWeek: d.getDay(),
      });
    }

    // Group into weeks (arrays of 7 days, starting from Sunday/Monday)
    const weeks = [];
    let currentWeek = [];
    dates.forEach((day, index) => {
      currentWeek.push(day);
      if (currentWeek.length === 7 || index === dates.length - 1) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    // Helper for contribution color intensity
    const getColorClass = (hours) => {
      if (hours === 0) return 'bg-slate-800/40 border border-slate-900';
      if (hours < 1) return 'bg-primaryCyan/20 border border-primaryCyan/10';
      if (hours < 3) return 'bg-primaryCyan/40 border border-primaryCyan/20';
      if (hours < 5) return 'bg-primaryCyan/70 border border-primaryCyan/30';
      return 'bg-primaryCyan border border-primaryCyan/40';
    };

    return (
      <div className="flex gap-1 overflow-x-auto pb-2 pr-2 select-none scrollbar-thin">
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-1 shrink-0">
            {week.map((day, dIdx) => (
              <div
                key={dIdx}
                className={`w-3 h-3 rounded-[2px] transition-all duration-300 hover:scale-125 cursor-pointer relative group ${getColorClass(
                  day.count
                )}`}
              >
                {/* Tooltip */}
                <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-[10px] text-textPrimary px-2 py-1 rounded shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 whitespace-nowrap font-mono">
                  {day.date}: {day.count} hrs
                </div>
              </div>
            ))}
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
          <h1 className="text-3xl font-heading font-black tracking-wide">COMMAND CENTER</h1>
          <p className="text-textMuted text-sm mt-0.5">Welcome back, {user?.name}. Tracking your dev life.</p>
        </div>
        <Link
          to="/sessions"
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-tr from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-sm shadow-md shadow-primaryCyan/10"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          NEW SESSION
        </Link>
      </div>

      {/* Top Row Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Weekly Coding Hours', value: `${stats.weeklyHours}h`, icon: Timer, color: 'text-primaryCyan' },
          { label: 'Active Projects', value: stats.activeProjects, icon: FolderGit2, color: 'text-secondaryViolet' },
          { label: 'Bugs Squashed', value: stats.bugsSquashed, icon: Bug, color: 'text-errorRed' },
          { label: 'Current Streak', value: `${stats.streak} days`, icon: Flame, color: 'text-successGreen' },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 glow-card-hover flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs font-heading font-semibold text-textMuted uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className="text-3xl font-mono font-bold">{stat.value}</div>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-slate-800/40 flex items-center justify-center ${stat.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Middle Row Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Heatmap Graph */}
        <div className="lg:col-span-2 bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary">
              WEEKLY ACTIVITY HEATMAP
            </h2>
            <span className="text-xs font-heading text-textMuted">LAST 16 WEEKS</span>
          </div>
          <div className="flex-1 flex items-center justify-center py-4">
            {renderHeatmap()}
          </div>
          <div className="flex justify-between items-center mt-4 text-[10px] text-textMuted font-heading font-semibold">
            <span>Less</span>
            <div className="flex gap-1">
              <span className="w-2.5 h-2.5 rounded-[1px] bg-slate-800/40" />
              <span className="w-2.5 h-2.5 rounded-[1px] bg-primaryCyan/20" />
              <span className="w-2.5 h-2.5 rounded-[1px] bg-primaryCyan/40" />
              <span className="w-2.5 h-2.5 rounded-[1px] bg-primaryCyan/70" />
              <span className="w-2.5 h-2.5 rounded-[1px] bg-primaryCyan" />
            </div>
            <span>More</span>
          </div>
        </div>

        {/* Language breakdown Donut */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col">
          <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary mb-6">
            LANGUAGES LOGGED
          </h2>
          <div className="flex-1 min-h-[200px]">
            {languages.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={languages}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {languages.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1A1D27', border: '1px solid #334155' }}
                    labelStyle={{ color: '#6B7A99', fontFamily: 'JetBrains Mono' }}
                    itemStyle={{ color: '#E6EDF3', fontFamily: 'JetBrains Mono' }}
                    formatter={(value) => [`${value} hrs`, 'Logged']}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-xs font-heading font-medium text-textMuted uppercase tracking-wide">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <HelpCircle className="w-8 h-8 text-textMuted mb-2" />
                <p className="text-xs font-heading text-textMuted uppercase">No languages logged yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Focus Score Line Chart */}
        <div className="lg:col-span-3 bg-darkCard border border-slate-800/60 rounded-2xl p-6">
          <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary mb-6">
            DAILY FOCUS SCORE TREND
          </h2>
          <div className="h-64 w-full">
            {focusTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={focusTrend} margin={{ left: -10, right: 10, top: 10, bottom: 5 }}>
                  <XAxis
                    dataKey="date"
                    stroke="#6B7A99"
                    style={{ fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(tick) => tick.slice(5)}
                  />
                  <YAxis
                    stroke="#6B7A99"
                    domain={[0, 100]}
                    style={{ fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip
                    contentStyle={{ background: '#1A1D27', border: '1px solid #334155' }}
                    itemStyle={{ color: '#00D4FF', fontFamily: 'JetBrains Mono' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#00D4FF"
                    strokeWidth={2.5}
                    dot={{ stroke: '#00D4FF', strokeWidth: 1, r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <HelpCircle className="w-8 h-8 text-textMuted mb-2" />
                <p className="text-xs font-heading text-textMuted uppercase">No focus trend logged yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Standup */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary mb-4">
              TODAY'S STANDUP
            </h2>
            {standup ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-xs font-heading font-semibold text-primaryCyan uppercase tracking-wider mb-1">
                    Yesterday
                  </h3>
                  <p className="text-sm font-mono text-textPrimary leading-relaxed bg-darkBg/60 border border-slate-800/60 p-3 rounded-xl">
                    {standup.yesterday}
                  </p>
                </div>
                <div>
                  <h3 className="text-xs font-heading font-semibold text-secondaryViolet uppercase tracking-wider mb-1">
                    Today
                  </h3>
                  <p className="text-sm font-mono text-textPrimary leading-relaxed bg-darkBg/60 border border-slate-800/60 p-3 rounded-xl">
                    {standup.today}
                  </p>
                </div>
                {standup.blockers && (
                  <div>
                    <h3 className="text-xs font-heading font-semibold text-errorRed uppercase tracking-wider mb-1">
                      Blockers
                    </h3>
                    <p className="text-sm font-mono text-errorRed/90 leading-relaxed bg-errorRed/5 border border-errorRed/10 p-3 rounded-xl">
                      {standup.blockers}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-8 h-8 text-warningYellow mb-2" />
                <p className="text-sm font-heading font-medium text-textPrimary">No Standup Logged Today</p>
                <p className="text-xs text-textMuted max-w-xs mt-1">
                  Keep your team and yourself updated. Log your daily achievements.
                </p>
              </div>
            )}
          </div>
          {!standup && (
            <Link
              to="/standups"
              className="mt-6 w-full py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-primaryCyan active:scale-[0.98] transition-all text-textPrimary font-heading font-bold rounded-xl text-xs text-center border border-slate-700/60"
            >
              LOG TODAY'S STANDUP
            </Link>
          )}
        </div>

        {/* Active Goals widget */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary mb-4">
              ACTIVE GOALS
            </h2>
            {goals.length > 0 ? (
              <div className="space-y-4.5">
                {goals.map((goal) => {
                  const percent = Math.min(100, Math.round((goal.todayProgress / goal.targetCount) * 100));
                  return (
                    <div key={goal._id} className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-heading">
                        <span className="font-semibold text-textPrimary truncate max-w-[150px]">{goal.title}</span>
                        <span className="text-textMuted font-mono">
                          {goal.todayProgress}/{goal.targetCount} {goal.unit}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-darkBg border border-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primaryCyan to-secondaryViolet transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-textMuted font-heading font-semibold">
                        <span className="capitalize">{goal.type} goal</span>
                        <span className="text-successGreen flex items-center gap-1">
                          <Flame className="w-3 h-3 fill-successGreen" /> {goal.streak}d streak
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <Target className="w-8 h-8 text-textMuted mb-2" />
                <p className="text-sm font-heading font-medium text-textPrimary">No Active Goals</p>
                <p className="text-xs text-textMuted mt-1">Set targets for daily coding, bug fixes, and learning.</p>
              </div>
            )}
          </div>
          <Link
            to="/goals"
            className="mt-6 w-full py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-primaryCyan active:scale-[0.98] transition-all text-textPrimary font-heading font-bold rounded-xl text-xs text-center border border-slate-700/60"
          >
            MANAGE GOALS
          </Link>
        </div>

        {/* Recent Sessions list */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-heading font-semibold tracking-wide text-textPrimary mb-4">
              RECENT SESSIONS
            </h2>
            {recentSessions.length > 0 ? (
              <div className="divide-y divide-slate-800/60">
                {recentSessions.map((session) => (
                  <div key={session._id} className="py-3 flex items-center justify-between text-xs">
                    <div className="min-w-0">
                      <p className="font-heading font-bold text-textPrimary truncate">
                        {session.projectId?.name || 'No Project'}
                      </p>
                      <p className="text-[10px] text-textMuted font-mono">
                        {session.language} • {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-semibold text-primaryCyan bg-primaryCyan/5 border border-primaryCyan/10 px-2.5 py-1 rounded-lg">
                        {session.durationMinutes}m
                      </span>
                      <span className="text-base select-none">{session.mood_after?.emoji || session.mood_before?.emoji}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <Timer className="w-8 h-8 text-textMuted mb-2" />
                <p className="text-sm font-heading font-medium text-textPrimary">No sessions logged yet</p>
                <p className="text-xs text-textMuted mt-1">Head to the Focus Room to begin coding sessions.</p>
              </div>
            )}
          </div>
          <Link
            to="/sessions"
            className="mt-6 w-full py-2.5 bg-slate-800 hover:bg-slate-700 hover:text-primaryCyan active:scale-[0.98] transition-all text-textPrimary font-heading font-bold rounded-xl text-xs text-center border border-slate-700/60"
          >
            VIEW HISTORY
          </Link>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
