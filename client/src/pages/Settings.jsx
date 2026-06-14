import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';
import { motion } from 'framer-motion';
import {
  User,
  MapPin,
  Code,
  Image as ImageIcon,
  Save,
  ShieldAlert,
} from 'lucide-react';
import GithubIcon from '../components/GithubIcon.jsx';
import toast from 'react-hot-toast';

const timezones = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Asia/Tokyo',
  'Asia/Kolkata',
  'Asia/Dubai',
  'Australia/Sydney',
];

export const Settings = () => {
  const { user, updateProfile } = useContext(AuthContext);

  // Profile forms states
  const [name, setName] = useState(user?.name || '');
  const [username, setUsername] = useState(user?.username || '');
  const [githubUsername, setGithubUsername] = useState(user?.githubUsername || '');
  const [timezone, setTimezone] = useState(user?.timezone || 'UTC');
  const [techStackInput, setTechStackInput] = useState(user?.techStack?.join(', ') || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit: keep base64 below 1MB to prevent heavy DB documents
    if (file.size > 1024 * 1024) {
      toast.error('Avatar image must be smaller than 1MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatar(reader.result); // Reader result is a base64 encoded data URI
      toast.success('Avatar image parsed. Click Save Changes to commit.');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) {
      toast.error('Name and Username are required fields');
      return;
    }

    const techStack = techStackInput
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    try {
      const payload = {
        name: name.trim(),
        username: username.trim(),
        githubUsername: githubUsername.trim(),
        timezone,
        techStack,
        avatar,
      };

      const success = await updateProfile(payload);
      if (success) {
        toast.success('System parameters updated successfully');
      }
    } catch (err) {
      toast.error('Failed to save profile changes');
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-textPrimary p-6 md:p-8 space-y-8 select-none">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-heading font-black tracking-wide">SYSTEM SETTINGS</h1>
        <p className="text-textMuted text-sm mt-0.5">Configure developer profiles, link repositories, and customize parameters.</p>
      </div>

      <div className="max-w-2xl bg-darkCard border border-slate-800/60 rounded-2xl p-6 md:p-8 glow-card">
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Avatar Upload */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-850">
            <div className="relative">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Avatar"
                  className="w-20 h-20 rounded-full object-cover border-2 border-primaryCyan"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-slate-800 flex items-center justify-center border-2 border-slate-700 text-primaryCyan font-heading text-2xl font-bold uppercase">
                  {user?.name?.[0] || 'U'}
                </div>
              )}
              <label
                htmlFor="avatar-file"
                className="absolute bottom-0 right-0 p-1.5 bg-slate-900 border border-slate-700 rounded-full text-textMuted hover:text-primaryCyan cursor-pointer transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
              </label>
              <input
                id="avatar-file"
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </div>
            <div className="text-center sm:text-left space-y-1">
              <h3 className="font-heading font-bold text-sm text-textPrimary">Avatar Profile Image</h3>
              <p className="text-[10px] text-textMuted leading-relaxed">
                Supports standard formats (.png, .jpg). Auto-converts to Base64 (max size 1MB).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-1">
              <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                className="w-full px-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
              />
            </div>

            {/* Username */}
            <div className="space-y-1">
              <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="adalovelace"
                className="w-full px-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
              />
            </div>

            {/* GitHub Username */}
            <div className="space-y-1">
              <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                <GithubIcon className="w-3.5 h-3.5" /> GitHub Username
              </label>
              <input
                type="text"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                placeholder="adalovelace"
                className="w-full px-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
              />
            </div>

            {/* Timezone */}
            <div className="space-y-1">
              <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Timezone
              </label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full py-2.5 px-3 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none font-heading text-xs text-textPrimary capitalize"
              >
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tech Stack */}
          <div className="space-y-1">
            <label className="text-[10px] font-heading font-bold text-textMuted uppercase tracking-wider flex items-center gap-1.5">
              <Code className="w-3.5 h-3.5" /> Tech Stack Tags (comma separated)
            </label>
            <input
              type="text"
              value={techStackInput}
              onChange={(e) => setTechStackInput(e.target.value)}
              placeholder="React, Node.js, Python, MongoDB, Docker"
              className="w-full px-4 py-2.5 bg-darkBg border border-slate-800 focus:border-primaryCyan focus:ring-1 focus:ring-primaryCyan rounded-xl outline-none text-xs font-mono text-textPrimary placeholder:text-textMuted/50"
            />
          </div>

          {/* Warning notes */}
          <div className="p-4 bg-slate-800/20 border border-slate-800/40 rounded-xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-warningYellow shrink-0 mt-0.5" />
            <div className="text-[10px] text-textMuted leading-relaxed">
              <p className="font-heading font-bold text-textPrimary uppercase">Developer Note</p>
              <p className="mt-0.5">
                Altering username or GitHub references will force-recalculate metric queries and clear cached telemetry graphs on save.
              </p>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-primaryCyan to-secondaryViolet hover:opacity-90 active:scale-[0.98] transition-all text-darkBg font-heading font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-primaryCyan/10"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            SAVE PROFILE CHANGES
          </button>
        </form>
      </div>
    </div>
  );
};
export default Settings;
