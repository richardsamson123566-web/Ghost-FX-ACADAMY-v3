import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, Lock, Bell, Shield, Download, Trash2, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { api } from '../../services/api';

export const StudentSettings: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications' | 'privacy' | 'data'>('profile');

  // Profile Form
  const [displayName, setDisplayName] = useState(user?.settings?.displayName || `${user?.firstName} ${user?.lastName}`);
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || 'United States');

  // Security Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  // Notifications Form
  const [emailNotifs, setEmailNotifs] = useState(user?.settings?.emailNotifications ?? true);
  const [liveClassAlerts, setLiveClassAlerts] = useState(user?.settings?.liveClassAlerts ?? true);
  const [marketUpdates, setMarketUpdates] = useState(user?.settings?.marketUpdates ?? true);

  // Privacy Form
  const [profileVis, setProfileVis] = useState<'public' | 'students_only' | 'private'>(user?.settings?.profileVisibility || 'public');
  const [whoMessage, setWhoMessage] = useState<'everyone' | 'mentors_only' | 'nobody'>(user?.settings?.whoCanMessageMe || 'everyone');

  // Status message
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');

    try {
      await api.updateSettings({
        displayName,
        phone,
        country,
        emailNotifications: emailNotifs,
        liveClassAlerts,
        marketUpdates,
        profileVisibility: profileVis,
        whoCanMessageMe: whoMessage,
      });
      await refreshUser();
      setMsg('Profile settings updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Failed to update settings.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setError('');

    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }

    setSaving(true);
    try {
      await api.updatePassword({ currentPassword, newPassword });
      setMsg('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setError(err.message || 'Password update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    try {
      const data = await api.exportStudentData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ghostfx_data_${user?.id}.json`;
      a.click();
    } catch (err) {
      console.error('Data export failed:', err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-white py-4">
      
      {/* Top Banner */}
      <div className="bg-[#091109]/90 border border-[#25F431]/40 rounded-3xl p-6 shadow-xl flex items-center justify-between backdrop-blur-md">
        <div>
          <h2 className="text-xl font-bold font-serif text-white">Student Account Settings</h2>
          <p className="text-xs text-neutral-300">Manage your profile, password, notification preferences, and privacy controls.</p>
        </div>
      </div>

      {msg && (
        <div className="p-3 bg-[#25F431]/10 border border-[#25F431]/50 rounded-xl text-white text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#25F431]" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#25F431]/20 pb-2">
        {[
          { id: 'profile', label: 'Profile Details', icon: User },
          { id: 'security', label: 'Password & Security', icon: Lock },
          { id: 'notifications', label: 'Notifications', icon: Bell },
          { id: 'privacy', label: 'Privacy & Social', icon: Shield },
          { id: 'data', label: 'Data & Account', icon: Download },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-colors ${
              activeTab === tab.id
                ? 'bg-[#25F431] text-black shadow-lg shadow-[#25F431]/20'
                : 'bg-[#091109]/80 text-neutral-300 hover:text-white border border-[#25F431]/30 backdrop-blur-md'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* PROFILE TAB */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 space-y-4 shadow-xl backdrop-blur-md">
          <h3 className="text-sm font-bold font-serif text-[#25F431] uppercase">Personal Information</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Email Address (Read Only)</label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full bg-[#060906]/50 border border-[#25F431]/20 rounded-xl px-4 py-2.5 text-xs text-neutral-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 flex items-center gap-2 shadow-lg shadow-[#25F431]/20"
          >
            <Save className="w-4 h-4" /> Save Profile Details
          </button>
        </form>
      )}

      {/* SECURITY TAB */}
      {activeTab === 'security' && (
        <form onSubmit={handlePasswordChange} className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 space-y-4 shadow-xl backdrop-blur-md">
          <h3 className="text-sm font-bold font-serif text-[#25F431] uppercase">Change Password</h3>

          <div>
            <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Current Password</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Confirm New Password</label>
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 flex items-center gap-2 shadow-lg shadow-[#25F431]/20"
          >
            <Lock className="w-4 h-4" /> Update Password
          </button>
        </form>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === 'notifications' && (
        <form onSubmit={handleSaveProfile} className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 space-y-4 shadow-xl backdrop-blur-md">
          <h3 className="text-sm font-bold font-serif text-[#25F431] uppercase">Notification Preferences</h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center space-x-3 p-3 bg-[#060906] rounded-xl border border-[#25F431]/20 cursor-pointer">
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={(e) => setEmailNotifs(e.target.checked)}
                className="rounded accent-[#25F431]"
              />
              <div>
                <span className="font-bold text-white block">Email Notifications</span>
                <span className="text-[11px] text-neutral-300">Receive payment status and receipt approval confirmations.</span>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-3 bg-[#060906] rounded-xl border border-[#25F431]/20 cursor-pointer">
              <input
                type="checkbox"
                checked={liveClassAlerts}
                onChange={(e) => setLiveClassAlerts(e.target.checked)}
                className="rounded accent-[#25F431]"
              />
              <div>
                <span className="font-bold text-white block">Live Zoom Class Reminders</span>
                <span className="text-[11px] text-neutral-300">Get notified 15 minutes before London/NY trading room sessions.</span>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-3 bg-[#060906] rounded-xl border border-[#25F431]/20 cursor-pointer">
              <input
                type="checkbox"
                checked={marketUpdates}
                onChange={(e) => setMarketUpdates(e.target.checked)}
                className="rounded accent-[#25F431]"
              />
              <div>
                <span className="font-bold text-white block">Weekly Market Analysis Alerts</span>
                <span className="text-[11px] text-neutral-300">Receive weekly institutional order flow breakdowns.</span>
              </div>
            </label>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
          >
            Save Notification Settings
          </button>
        </form>
      )}

      {/* PRIVACY TAB */}
      {activeTab === 'privacy' && (
        <form onSubmit={handleSaveProfile} className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 space-y-4 shadow-xl backdrop-blur-md">
          <h3 className="text-sm font-bold font-serif text-[#25F431] uppercase">Privacy & Social Preferences</h3>

          <div>
            <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Profile Visibility</label>
            <select
              value={profileVis}
              onChange={(e) => setProfileVis(e.target.value as any)}
              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
            >
              <option value="public">Public (Visible to All)</option>
              <option value="students_only">Verified Students Only</option>
              <option value="private">Private (Hidden)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Who Can Message Me</label>
            <select
              value={whoMessage}
              onChange={(e) => setWhoMessage(e.target.value as any)}
              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
            >
              <option value="everyone">Everyone</option>
              <option value="mentors_only">Mentors Only</option>
              <option value="nobody">Nobody</option>
            </select>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
          >
            Save Privacy Controls
          </button>
        </form>
      )}

      {/* DATA & ACCOUNT TAB */}
      {activeTab === 'data' && (
        <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 space-y-6 shadow-xl backdrop-blur-md">
          <div className="space-y-2">
            <h3 className="text-sm font-bold font-serif text-[#25F431] uppercase">Export Personal Data</h3>
            <p className="text-xs text-neutral-300">Download a complete JSON record of your profile, payment receipts, and notifications.</p>
            <button
              onClick={handleExportData}
              className="px-4 py-2 rounded-xl bg-[#060906] border border-[#25F431]/40 text-white font-bold text-xs flex items-center gap-2 hover:border-[#25F431]"
            >
              <Download className="w-4 h-4 text-[#25F431]" /> Export Data File (.json)
            </button>
          </div>

          <div className="pt-4 border-t border-neutral-800 space-y-2">
            <h3 className="text-sm font-bold font-serif text-red-400 uppercase">Danger Zone</h3>
            <p className="text-xs text-neutral-300">Permanently log out or request account removal.</p>
            <button
              onClick={logout}
              className="px-4 py-2 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 font-bold text-xs flex items-center gap-2 hover:bg-red-900/60"
            >
              <Trash2 className="w-4 h-4" /> Sign Out & Clear Local Token
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
