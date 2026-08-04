import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, Clock, FileText, Download, Bell, AlertCircle, CheckCircle2, DollarSign, LifeBuoy, Settings, ArrowRight, Video, Megaphone, LogOut } from 'lucide-react';
import { CountdownTimer } from '../common/CountdownTimer';
import { api } from '../../services/api';
import { Announcement, LiveClass } from '../../types';
import ghostFxLogo from '../../assets/images/ghostfx_logo_1785809242356.jpg';

interface LimitedDashboardProps {
  onGoToPayment: () => void;
  onOpenSettings: () => void;
}

export const LimitedDashboard: React.FC<LimitedDashboardProps> = ({ onGoToPayment, onOpenSettings }) => {
  const { user, paymentStatus, refreshUser, logout } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportMsg, setSupportMsg] = useState('');
  const [supportSent, setSupportSent] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [annRes, classRes] = await Promise.all([
          api.getAnnouncements(),
          api.getLiveClasses(),
        ]);
        setAnnouncements(annRes.announcements || []);
        setLiveClasses(classRes.classes || []);
      } catch (err) {
        console.error('Failed to load portal data:', err);
      }
    };
    fetchData();
  }, []);

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject || !supportMsg) return;
    try {
      await api.submitSupportTicket({ subject: supportSubject, message: supportMsg });
      setSupportSent(true);
      setSupportSubject('');
      setSupportMsg('');
    } catch (err) {
      console.error('Support ticket submission failed:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-white">
      
      {/* Top Welcome Banner */}
      <div className="bg-[#091109]/90 border border-[#25F431]/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden backdrop-blur-md space-y-6">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#25F431]/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Top Announcement & Logout Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25F431]/20 pb-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#060906] border border-[#25F431]/50 text-xs font-mono font-extrabold text-[#25F431] shadow-sm">
            <Megaphone className="w-3.5 h-3.5 animate-pulse text-[#25F431]" />
            <span>📢 <strong className="font-extrabold">Ghost FX Academy</strong> Classes Start From August 25th!</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenSettings}
              className="px-3.5 py-1.5 rounded-xl bg-[#060906] border border-[#25F431]/30 hover:border-[#25F431] text-neutral-300 hover:text-white text-xs font-bold flex items-center gap-2 transition-all"
            >
              <Settings className="w-3.5 h-3.5 text-[#25F431]" /> Account Settings
            </button>
            <button
              onClick={logout}
              className="px-3.5 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-300 font-extrabold text-xs flex items-center gap-2 transition-all shadow-md shadow-red-950/50"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out / Logout
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-500 blur-md opacity-60"></div>
              <img
                src={ghostFxLogo}
                alt="Ghost FX Academy Logo"
                className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400/80 shadow-xl filter contrast-125 saturate-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#060906] border border-[#25F431]/40 text-[11px] font-mono font-semibold text-[#25F431] uppercase mb-2">
                <Shield className="w-3.5 h-3.5 text-[#25F431]" /> FREE STUDENT PORTAL — <strong className="font-extrabold text-amber-300">Ghost FX Academy</strong>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
                Welcome, <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-400 bg-clip-text text-transparent font-extrabold drop-shadow-[0_2px_10px_rgba(245,158,11,0.4)]">{user?.firstName}! 👋</span>
              </h1>
              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-xl">
                Your free student account is active. Official live masterclasses start from <strong>August 25th</strong>.
              </p>
            </div>
          </div>

          {/* Payment Status Action Pill */}
          <div className="bg-[#060906] border border-[#25F431]/30 rounded-2xl p-4 text-center space-y-2 min-w-[240px]">
            <span className="text-[10px] font-mono text-neutral-400 uppercase block">VIP Enrollment Status</span>
            {paymentStatus === 'pending_approval' ? (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-400 bg-amber-950/40 py-1.5 px-3 rounded-lg border border-amber-500/30">
                <Clock className="w-4 h-4 animate-spin" /> Pending Admin Approval
              </div>
            ) : paymentStatus === 'rejected' ? (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-red-400 bg-red-950/40 py-1.5 px-3 rounded-lg border border-red-500/30">
                <AlertCircle className="w-4 h-4" /> Payment Rejected
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-xs font-bold text-neutral-300 bg-neutral-900 py-1.5 px-3 rounded-lg border border-neutral-800">
                <Lock className="w-4 h-4 text-neutral-500" /> Free Tier (Unpaid)
              </div>
            )}

            <button
              onClick={onGoToPayment}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center justify-center gap-2 transition-all"
            >
              <Shield className="w-4 h-4" />
              {paymentStatus === 'pending_approval' ? 'View Payment Details' : 'Unlock VIP Masterclass'}
            </button>
          </div>
        </div>
      </div>

      {/* Countdown Timer to Next Live Session */}
      <CountdownTimer
        targetDate={liveClasses[0]?.startTime}
        label="COUNTDOWN TO NEXT LIVE TRADING ROOM SESSION:"
      />

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Free Resources & Live Classes */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Free Trading Resources Section */}
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h3 className="text-lg font-bold font-serif text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#25F431]" /> Free Trading Resources
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              <div className="bg-[#060906] border border-[#25F431]/20 rounded-2xl p-4 flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#25F431] uppercase block font-bold">FREE PDF GUIDE</span>
                  <h4 className="text-xs font-bold text-white mt-1">SMC Institutional Primer</h4>
                  <p className="text-[11px] text-neutral-300 mt-1">Basic rules for mapping market structure and liquidity pools.</p>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); alert('Downloading SMC Institutional Primer PDF...'); }}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[#25F431] font-bold mt-3 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Free PDF
                  </a>
                </div>
              </div>

              <div className="bg-[#060906] border border-[#25F431]/20 rounded-2xl p-4 flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono text-[#25F431] uppercase block font-bold">EXCEL CALCULATOR</span>
                  <h4 className="text-xs font-bold text-white mt-1">Lot Size & Drawdown Tool</h4>
                  <p className="text-[11px] text-neutral-300 mt-1">Automated position size calculator for prop firm challenges.</p>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); alert('Downloading Lot Size Calculator...'); }}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[#25F431] font-bold mt-3 hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Calculator
                  </a>
                </div>
              </div>

            </div>
          </div>

          {/* Locked Premium Lessons Preview Banner */}
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 relative overflow-hidden backdrop-blur-md">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold font-serif text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-neutral-500" /> Premium VIP Modules (Locked)
              </h3>
              <span className="text-xs text-[#25F431] font-mono font-bold uppercase bg-[#060906] px-3 py-1 rounded border border-[#25F431]/30">
                12 Video Masterclasses
              </span>
            </div>

            <p className="text-xs text-neutral-300">
              Upgrade your account to access all 4 complete modules, high-definition video masterclasses, downloadable strategy checklists, and zoom trading room links.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 opacity-60 pointer-events-none">
              <div className="bg-[#060906] p-3 rounded-xl border border-neutral-800 text-xs">
                <span className="font-bold text-white block">Module 1: Order Flow Foundations</span>
                <span className="text-[10px] text-neutral-500">3 Video Lessons • Locked</span>
              </div>
              <div className="bg-[#060906] p-3 rounded-xl border border-neutral-800 text-xs">
                <span className="font-bold text-white block">Module 2: Order Blocks & FVGs</span>
                <span className="text-[10px] text-neutral-500">3 Video Lessons • Locked</span>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={onGoToPayment}
                className="px-6 py-2.5 rounded-xl bg-[#060906] border border-[#25F431]/50 text-[#25F431] font-bold text-xs hover:bg-[#25F431]/10 transition-colors"
              >
                Upload Payment Receipt To Unlock
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Announcements & Support Ticket */}
        <div className="space-y-6">
          
          {/* Announcements Widget */}
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2 uppercase tracking-wider text-[#25F431]">
              <Megaphone className="w-4 h-4 text-[#25F431]" /> Announcements
            </h3>

            <div className="space-y-3">
              {announcements.map((ann) => (
                <div key={ann.id} className="bg-[#060906] p-3 rounded-xl border border-[#25F431]/20 text-xs space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-white">{ann.title}</span>
                    <span className="text-[9px] font-mono text-[#25F431] uppercase bg-[#091109] px-1.5 py-0.5 rounded border border-[#25F431]/30">
                      {ann.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-300 leading-relaxed">{ann.content}</p>
                  <span className="text-[9px] text-neutral-500 font-mono block pt-1">
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Student Support Ticket Form */}
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h3 className="text-sm font-bold font-serif text-white flex items-center gap-2 uppercase tracking-wider text-[#25F431]">
              <LifeBuoy className="w-4 h-4 text-[#25F431]" /> Student Support Desk
            </h3>

            {supportSent ? (
              <div className="p-3 bg-[#25F431]/10 border border-[#25F431]/40 rounded-xl text-white text-xs text-center space-y-1">
                <CheckCircle2 className="w-6 h-6 mx-auto text-[#25F431]" />
                <p className="font-bold">Ticket Submitted!</p>
                <p className="text-[10px] text-neutral-300">A mentor will reply shortly.</p>
                <button
                  onClick={() => setSupportSent(false)}
                  className="text-[10px] text-[#25F431] underline mt-2"
                >
                  New Question
                </button>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="space-y-3">
                <input
                  type="text"
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder="Subject (e.g. Bank Payment Question)"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
                <textarea
                  rows={3}
                  value={supportMsg}
                  onChange={(e) => setSupportMsg(e.target.value)}
                  placeholder="Type your question..."
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#060906] border border-[#25F431]/40 hover:border-[#25F431] text-[#25F431] font-bold text-xs transition-colors"
                >
                  Submit Question
                </button>
              </form>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
