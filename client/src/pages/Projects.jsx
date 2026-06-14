import React, { useEffect, useState } from 'react';
import API from '../api/api.js';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderGit2,
  Plus,
  ArrowUpRight,
  ExternalLink,
  Code,
  Tag,
  Clock,
  Bug,
  ListTodo,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [techStackInput, setTechStackInput] = useState('');
  const [status, setStatus] = useState('active');
  const [repoUrl, setRepoUrl] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await API.get('/projects');
      setProjects(res.data);
    } catch (err) {
      console.error('Failed to fetch projects:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;

    try {
      const techStack = techStackInput
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);

      await API.post('/projects', {
        name,
        description,
        techStack,
        status,
        repoUrl,
      });

      setShowModal(false);
      setName('');
      setDescription('');
      setTechStackInput('');
      setRepoUrl('');
      fetchProjects();
      toast.success('Project created successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create project';
      toast.error(message);
    }
  };

  const getStatusColor = (s) => {
    switch (s) {
      case 'planning':
        return 'bg-slate-800 text-textMuted border border-slate-700';
      case 'active':
        return 'bg-cyan-500/10 text-primaryCyan border border-primaryCyan/20';
      case 'paused':
        return 'bg-amber-500/10 text-warningYellow border border-warningYellow/20';
      case 'shipped':
        return 'bg-emerald-500/10 text-successGreen border border-successGreen/20';
      default:
        return 'bg-slate-850';
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-heading font-black tracking-wide">PROJECTS PORTFOLIO</h1>
          <p className="text-textMuted text-sm mt-0.5">Track developer-centric projects, bug databases, and milestones.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-tr from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-sm shadow-md shadow-primaryCyan/10"
        >
          <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
          NEW PROJECT
        </button>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-10 h-10 rounded-full border-4 border-slate-800 border-t-primaryCyan animate-spin" />
        </div>
      ) : projects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj, idx) => (
            <motion.div
              key={proj._id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="bg-darkCard border border-slate-800/60 rounded-2xl p-6 glow-card-hover flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                {/* Title & Status */}
                <div className="flex justify-between items-start gap-4">
                  <h2 className="text-lg font-heading font-bold text-textPrimary line-clamp-1">
                    {proj.name}
                  </h2>
                  <span className={`text-[9px] font-heading font-bold px-2 py-0.5 rounded-full capitalize shrink-0 ${getStatusColor(proj.status)}`}>
                    {proj.status}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-textMuted leading-relaxed line-clamp-2 h-8">
                  {proj.description || 'No description provided.'}
                </p>

                {/* Tech Stack tags */}
                {proj.techStack && proj.techStack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {proj.techStack.map((tech) => (
                      <span key={tech} className="text-[10px] font-mono bg-darkBg text-textMuted border border-slate-800 px-2 py-0.5 rounded-md">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom stats and link */}
              <div className="pt-4 border-t border-slate-850 flex items-center justify-between">
                <div className="flex gap-4 text-xs font-mono text-textMuted">
                  <div className="flex items-center gap-1.5" title="Logged hours">
                    <Clock className="w-4 h-4 text-primaryCyan" />
                    <span className="text-textPrimary font-semibold">{proj.totalHours || 0}h</span>
                  </div>
                  <div className="flex items-center gap-1.5" title="Open bugs">
                    <Bug className="w-4 h-4 text-errorRed" />
                    <span className="text-textPrimary font-semibold">
                      {proj.bugs?.filter((b) => b.status === 'open').length || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5" title="Completed milestones">
                    <ListTodo className="w-4 h-4 text-successGreen" />
                    <span className="text-textPrimary font-semibold">
                      {proj.milestones?.filter((m) => m.completed).length || 0}/
                      {proj.milestones?.length || 0}
                    </span>
                  </div>
                </div>

                <Link
                  to={`/projects/${proj._id}`}
                  className="p-2 bg-slate-850 hover:bg-slate-800 text-primaryCyan hover:text-textPrimary rounded-xl transition-all border border-slate-800 hover:scale-105 active:scale-95"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-24 bg-darkCard border border-slate-800/60 rounded-2xl flex flex-col items-center justify-center text-center px-4">
          <FolderGit2 className="w-12 h-12 text-textMuted mb-2" />
          <h2 className="text-lg font-heading font-medium text-textPrimary">No Projects Set Up</h2>
          <p className="text-xs text-textMuted max-w-sm mt-1 mb-6">
            Begin tracking coding session analytics, milestone check-offs, and bug databases.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 px-4.5 py-2.5 bg-gradient-to-tr from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-xs shadow-md shadow-primaryCyan/10"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            CREATE YOUR FIRST PROJECT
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
              <h2 className="text-lg font-heading font-bold text-textPrimary">INITIALIZE NEW PROJECT</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Project Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="DevPulse OS"
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="A personal developer productivity and stats OS..."
                    rows={3}
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50 resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    type="text"
                    value={techStackInput}
                    onChange={(e) => setTechStackInput(e.target.value)}
                    placeholder="React, Express, MongoDB, Tailwind"
                    className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      Initial Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full py-2 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
                    >
                      {['planning', 'active', 'paused', 'shipped'].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider">
                      GitHub Repo URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="w-full px-4 py-2 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
                    />
                  </div>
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
export default Projects;
