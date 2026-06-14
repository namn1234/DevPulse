import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../api/api.js';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  Bug as BugIcon,
  ListTodo,
  ExternalLink,
  Plus,
  Trash,
  CheckCircle,
  Circle,
  Save,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import toast from 'react-hot-toast';

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['planning', 'active', 'paused', 'shipped'];
const PIE_COLORS = ['#EF4444', '#10B981']; // Open vs Fixed colors

export const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Milestone input state
  const [milestoneInput, setMilestoneInput] = useState('');

  // Bug input state
  const [bugTitle, setBugTitle] = useState('');
  const [bugSeverity, setBugSeverity] = useState('medium');

  // Edit notes state
  const [notes, setNotes] = useState('');
  const [isEditingNotes, setIsEditingNotes] = useState(false);

  // Edit metadata state
  const [status, setStatus] = useState('active');
  const [repoUrl, setRepoUrl] = useState('');

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  const fetchProjectDetails = async () => {
    try {
      const res = await API.get(`/projects/${id}`);
      setProject(res.data.project);
      setStats(res.data.stats);
      setNotes(res.data.project.description || '');
      setStatus(res.data.project.status);
      setRepoUrl(res.data.project.repoUrl || '');
    } catch (err) {
      console.error('Failed to fetch project details:', err);
      toast.error('Project not found');
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMetadata = async () => {
    try {
      const res = await API.patch(`/projects/${id}`, { status, repoUrl });
      setProject(res.data);
      toast.success('Metadata updated successfully');
    } catch (err) {
      toast.error('Failed to update metadata');
    }
  };

  const handleSaveNotes = async () => {
    try {
      const res = await API.patch(`/projects/${id}`, { description: notes });
      setProject(res.data);
      setIsEditingNotes(false);
      toast.success('Notes saved successfully');
    } catch (err) {
      toast.error('Failed to save notes');
    }
  };

  // Milestone checkoffs
  const handleToggleMilestone = async (mId) => {
    const updatedMilestones = project.milestones.map((m) =>
      m._id === mId ? { ...m, completed: !m.completed } : m
    );

    try {
      const res = await API.patch(`/projects/${id}`, { milestones: updatedMilestones });
      setProject(res.data);
      toast.success('Milestone updated');
    } catch (err) {
      toast.error('Failed to update milestone');
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!milestoneInput.trim()) return;

    const newMilestone = { title: milestoneInput.trim(), completed: false };
    const updatedMilestones = [...project.milestones, newMilestone];

    try {
      const res = await API.patch(`/projects/${id}`, { milestones: updatedMilestones });
      setProject(res.data);
      setMilestoneInput('');
      toast.success('Milestone added');
    } catch (err) {
      toast.error('Failed to add milestone');
    }
  };

  const handleDeleteMilestone = async (mId) => {
    const updatedMilestones = project.milestones.filter((m) => m._id !== mId);

    try {
      const res = await API.patch(`/projects/${id}`, { milestones: updatedMilestones });
      setProject(res.data);
      toast.success('Milestone removed');
    } catch (err) {
      toast.error('Failed to remove milestone');
    }
  };

  // Bug logging
  const handleAddBug = async (e) => {
    e.preventDefault();
    if (!bugTitle.trim()) return;

    try {
      const res = await API.post(`/projects/${id}/bugs`, {
        title: bugTitle.trim(),
        severity: bugSeverity,
      });
      setProject(res.data);
      // Recalculate statistics
      const updatedOpen = res.data.bugs.filter(b => b.status === 'open').length;
      const updatedTotal = res.data.bugs.length;
      setStats({
        ...stats,
        bugs: {
          total: updatedTotal,
          open: updatedOpen,
          fixed: updatedTotal - updatedOpen,
        },
      });

      setBugTitle('');
      toast.success('Bug logged in database');
    } catch (err) {
      toast.error('Failed to log bug');
    }
  };

  const handleToggleBug = async (bugId, currentStatus) => {
    const nextStatus = currentStatus === 'open' ? 'fixed' : 'open';

    try {
      const res = await API.patch(`/projects/${id}/bugs/${bugId}`, { status: nextStatus });
      setProject(res.data);
      
      const updatedOpen = res.data.bugs.filter(b => b.status === 'open').length;
      const updatedTotal = res.data.bugs.length;
      setStats({
        ...stats,
        bugs: {
          total: updatedTotal,
          open: updatedOpen,
          fixed: updatedTotal - updatedOpen,
        },
      });

      toast.success(`Bug marked as ${nextStatus}`);
    } catch (err) {
      toast.error('Failed to toggle bug');
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('WARNING: Are you sure you want to delete this project? This cannot be undone.')) {
      return;
    }

    try {
      await API.delete(`/projects/${id}`);
      toast.success('Project deleted');
      navigate('/projects');
    } catch (err) {
      toast.error('Failed to delete project');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-darkBg text-textPrimary">
        <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-primaryCyan animate-spin" />
      </div>
    );
  }

  const openBugs = project.bugs?.filter((b) => b.status === 'open') || [];
  const fixedBugs = project.bugs?.filter((b) => b.status === 'fixed') || [];

  const pieData = stats?.bugs?.total > 0
    ? [
        { name: 'Open', value: stats.bugs.open },
        { name: 'Fixed', value: stats.bugs.fixed },
      ].filter(d => d.value > 0)
    : [];

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Back & Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Link
            to="/projects"
            className="p-2 bg-slate-850 hover:bg-slate-800 text-textMuted hover:text-textPrimary rounded-xl transition-all border border-slate-800"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-heading font-black tracking-wide uppercase">
              {project.name}
            </h1>
            <p className="text-textMuted text-xs font-mono mt-0.5">ID: {project._id}</p>
          </div>
        </div>
        <button
          onClick={handleDeleteProject}
          className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-errorRed border border-errorRed/20 font-heading font-bold rounded-xl text-xs transition-colors outline-none"
        >
          DELETE PROJECT
        </button>
      </div>

      {/* Mini stats cards & configurations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Hours Logged Card */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-heading font-semibold text-textMuted uppercase tracking-wider">
              TOTAL CODING TIME
            </span>
            <div className="text-3xl font-mono font-bold text-primaryCyan">
              {project.totalHours || 0} hrs
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primaryCyan/10 flex items-center justify-center text-primaryCyan">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        {/* Project Status Configuration Card */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
              PROJECT STATUS
            </span>
            <div className="flex gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1 py-1.5 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <button
                onClick={handleUpdateMetadata}
                className="px-3 bg-slate-800 hover:bg-slate-750 text-xs font-heading font-bold rounded-xl border border-slate-700/60"
              >
                SAVE
              </button>
            </div>
          </div>
        </div>

        {/* Repository URL Configuration Card */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider flex items-center justify-between">
              REPOSITORY URL
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primaryCyan hover:text-textPrimary transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </span>
            <div className="flex gap-2">
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="flex-1 px-3 py-1.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
              />
              <button
                onClick={handleUpdateMetadata}
                className="px-3 bg-slate-800 hover:bg-slate-750 text-xs font-heading font-bold rounded-xl border border-slate-700/60"
              >
                SAVE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Hours Logged per week (Bar chart) */}
        <div className="lg:col-span-2 bg-darkCard border border-slate-800/60 rounded-2xl p-6">
          <h2 className="text-sm font-heading font-semibold text-textMuted uppercase tracking-wider mb-6">
            WEEKLY HOURS LOGGED (LAST 4 WEEKS)
          </h2>
          <div className="h-56 w-full">
            {stats?.hoursPerWeek?.some((w) => w.hours > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.hoursPerWeek} margin={{ left: -15, right: 10, top: 10, bottom: 5 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#6B7A99"
                    style={{ fontSize: 9, fontFamily: 'Space Grotesk' }}
                  />
                  <YAxis
                    stroke="#6B7A99"
                    style={{ fontSize: 9, fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip
                    contentStyle={{ background: '#1A1D27', border: '1px solid #334155' }}
                    labelStyle={{ color: '#6B7A99', fontFamily: 'Space Grotesk' }}
                    itemStyle={{ color: '#00D4FF', fontFamily: 'JetBrains Mono' }}
                  />
                  <Bar dataKey="hours" fill="#00D4FF" radius={[4, 4, 0, 0]} barSize={35} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-center">
                <span className="text-xs font-heading text-textMuted uppercase">No session hours recorded recently</span>
              </div>
            )}
          </div>
        </div>

        {/* Bug Breakdown Donut */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 flex flex-col justify-between">
          <h2 className="text-sm font-heading font-semibold text-textMuted uppercase tracking-wider mb-4">
            BUG LOG STATS
          </h2>
          <div className="flex-1 min-h-[160px] flex items-center justify-center">
            {stats?.bugs?.total > 0 ? (
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={60}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.name === 'Open' ? PIE_COLORS[0] : PIE_COLORS[1]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1A1D27', border: '1px solid #334155' }}
                    itemStyle={{ color: '#E6EDF3', fontFamily: 'JetBrains Mono' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center">
                <span className="text-xs font-heading text-textMuted uppercase">No bugs logged in project</span>
              </div>
            )}
          </div>
          <div className="flex justify-around items-center pt-2 font-mono text-[10px] text-textMuted">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-errorRed" />
              <span>{stats?.bugs?.open || 0} Open</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-successGreen" />
              <span>{stats?.bugs?.fixed || 0} Fixed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones & Bug log widget */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Milestone checklist */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-6 flex flex-col justify-between min-h-[350px]">
          <div className="space-y-4">
            <h2 className="text-lg font-heading font-semibold text-textPrimary flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-primaryCyan" />
              PROJECT MILESTONES
            </h2>

            {/* Add milestone */}
            <form onSubmit={handleAddMilestone} className="flex gap-2">
              <input
                type="text"
                required
                value={milestoneInput}
                onChange={(e) => setMilestoneInput(e.target.value)}
                placeholder="Database structure setup..."
                className="flex-1 px-3 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
              />
              <button
                type="submit"
                className="px-3 bg-primaryCyan text-darkBg font-heading font-bold text-xs rounded-xl flex items-center justify-center gap-1 hover:opacity-90 active:scale-95 transition-all"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                ADD
              </button>
            </form>

            {/* List */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {project.milestones?.length > 0 ? (
                project.milestones.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between p-2.5 bg-darkBg/50 border border-slate-850 rounded-xl hover:border-slate-800 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleMilestone(m._id)}
                      className="flex items-center gap-3 text-xs font-mono text-left min-w-0"
                    >
                      {m.completed ? (
                        <CheckCircle className="w-4.5 h-4.5 text-successGreen shrink-0 fill-successGreen/5" />
                      ) : (
                        <Circle className="w-4.5 h-4.5 text-textMuted shrink-0" />
                      )}
                      <span className={`truncate leading-relaxed ${m.completed ? 'line-through text-textMuted' : 'text-textPrimary'}`}>
                        {m.title}
                      </span>
                    </button>
                    <button
                      onClick={() => handleDeleteMilestone(m._id)}
                      className="p-1 text-textMuted hover:text-errorRed transition-colors shrink-0 outline-none"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-textMuted font-heading uppercase text-center py-6">
                  No milestones defined yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bug database log */}
        <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-6 flex flex-col justify-between min-h-[350px]">
          <div className="space-y-4">
            <h2 className="text-lg font-heading font-semibold text-textPrimary flex items-center gap-2">
              <BugIcon className="w-5 h-5 text-errorRed" />
              BUG TRACKER LOG
            </h2>

            {/* Log bug form */}
            <form onSubmit={handleAddBug} className="flex gap-2">
              <input
                type="text"
                required
                value={bugTitle}
                onChange={(e) => setBugTitle(e.target.value)}
                placeholder="Token validation fails on refresh..."
                className="flex-1 px-3 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
              />
              <select
                value={bugSeverity}
                onChange={(e) => setBugSeverity(e.target.value)}
                className="w-24 py-2 px-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
              >
                {SEVERITIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="px-3 bg-errorRed/10 hover:bg-errorRed/20 text-errorRed border border-errorRed/20 font-heading font-bold text-xs rounded-xl flex items-center justify-center gap-1 transition-all active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                LOG
              </button>
            </form>

            {/* List */}
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {project.bugs?.length > 0 ? (
                [...project.bugs].reverse().map((b) => (
                  <div
                    key={b._id}
                    className="flex items-center justify-between p-2.5 bg-darkBg/50 border border-slate-850 rounded-xl hover:border-slate-800 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleToggleBug(b._id, b.status)}
                        className="shrink-0 outline-none"
                      >
                        {b.status === 'fixed' ? (
                          <CheckCircle className="w-4.5 h-4.5 text-successGreen fill-successGreen/5" />
                        ) : (
                          <Circle className="w-4.5 h-4.5 text-errorRed" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p className={`text-xs font-mono truncate leading-normal ${b.status === 'fixed' ? 'line-through text-textMuted' : 'text-textPrimary'}`}>
                          {b.title}
                        </p>
                        <p className="text-[9px] text-textMuted font-heading font-semibold uppercase tracking-wider mt-0.5">
                          Logged: {new Date(b.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className={`text-[9px] font-heading font-black px-2 py-0.5 rounded-full capitalize shrink-0 ${
                      b.severity === 'critical'
                        ? 'bg-red-500/20 text-errorRed border border-red-500/30'
                        : b.severity === 'high'
                        ? 'bg-amber-500/15 text-warningYellow border border-amber-500/20'
                        : b.severity === 'medium'
                        ? 'bg-purple-500/10 text-secondaryViolet border border-purple-500/20'
                        : 'bg-slate-800 text-textMuted'
                    }`}>
                      {b.severity}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-textMuted font-heading uppercase text-center py-6">
                  Zero bugs logged (nice work!).
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Project description / Notes */}
      <div className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-heading font-semibold text-textPrimary">PROJECT NOTES</h2>
          <button
            onClick={() => {
              if (isEditingNotes) {
                handleSaveNotes();
              } else {
                setIsEditingNotes(true);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-750 text-xs font-heading font-bold rounded-xl border border-slate-700/60 transition-colors outline-none"
          >
            {isEditingNotes ? (
              <>
                <Save className="w-3.5 h-3.5" />
                SAVE NOTES
              </>
            ) : (
              'EDIT NOTES'
            )}
          </button>
        </div>

        {isEditingNotes ? (
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={6}
            className="w-full p-4 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50 resize-none leading-relaxed"
          />
        ) : (
          <div className="p-4 bg-darkBg/40 border border-slate-850 rounded-xl leading-relaxed text-xs font-mono text-textPrimary whitespace-pre-wrap">
            {project.description || 'Add notes, implementation details, references, and descriptions here.'}
          </div>
        )}
      </div>
    </div>
  );
};
export default ProjectDetail;
