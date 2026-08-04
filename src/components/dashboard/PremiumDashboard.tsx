import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Award, Play, Video, FileText, Download, CheckCircle2, Bell, Users, Settings as SettingsIcon, MessageSquare, BookOpen, Clock, LogOut, Megaphone } from 'lucide-react';
import { CourseViewer } from './CourseViewer';
import { StudentSettings } from './StudentSettings';
import { CertificateView } from './CertificateView';
import { api } from '../../services/api';
import { LiveClass, Announcement, CommunityPost } from '../../types';
import ghostFxLogo from '../../assets/images/ghostfx_logo_1785809242356.jpg';

export const PremiumDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<'courses' | 'live' | 'certificate' | 'announcements' | 'community' | 'settings'>('courses');
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [newPostContent, setNewPostContent] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [clsRes, annRes, postRes] = await Promise.all([
          api.getLiveClasses(),
          api.getAnnouncements(),
          api.getAdminStats().then(() => api.getCourses()).catch(() => ({})), // prefetch
        ]);
        setLiveClasses(clsRes.classes || []);
        setAnnouncements(annRes.announcements || []);
      } catch (err) {
        console.error('Failed to load VIP dashboard state:', err);
      }
    };
    fetchData();
  }, []);

  const fetchCommunityPosts = async () => {
    try {
      const res = await fetch('/api/community/posts', {
        headers: { Authorization: `Bearer ${localStorage.getItem('ghostfx_token')}` }
      }).then(r => r.json());
      setPosts(res.posts || []);
    } catch (err) {
      console.error('Community fetch error:', err);
    }
  };

  useEffect(() => {
    if (activeTab === 'community') {
      fetchCommunityPosts();
    }
  }, [activeTab]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;
    try {
      await fetch('/api/community/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('ghostfx_token')}`
        },
        body: JSON.stringify({ content: newPostContent }),
      });
      setNewPostContent('');
      fetchCommunityPosts();
    } catch (err) {
      console.error('Post creation error:', err);
    }
  };

  const handleLikePost = async (id: string) => {
    try {
      await fetch(`/api/community/posts/${id}/like`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('ghostfx_token')}` }
      });
      fetchCommunityPosts();
    } catch (err) {
      console.error('Like error:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-white">
      
      {/* Top VIP Header */}
      <div className="bg-[#091109]/90 border border-[#25F431] rounded-3xl p-6 shadow-2xl flex flex-col gap-4 relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#25F431]/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Top Header Announcement & Sign Out Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#25F431]/20 pb-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#060906] border border-[#25F431] text-xs font-mono font-extrabold text-[#25F431] shadow-sm">
            <Megaphone className="w-3.5 h-3.5 animate-pulse text-[#25F431]" />
            <span>📢 <strong className="font-extrabold">Ghost FX Academy</strong> Live Masterclasses Start From August 25th!</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('settings')}
              className="px-3.5 py-1.5 rounded-xl bg-[#060906] border border-[#25F431]/40 hover:border-[#25F431] text-neutral-300 hover:text-white text-xs font-bold flex items-center gap-2 transition-all"
            >
              <SettingsIcon className="w-3.5 h-3.5 text-[#25F431]" /> Settings
            </button>
            <button
              onClick={logout}
              className="px-3.5 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-500/50 text-red-300 font-extrabold text-xs flex items-center gap-2 transition-all shadow-md shadow-red-950/50"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out / Logout
            </button>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-500 blur-md opacity-70"></div>
              <img
                src={ghostFxLogo}
                alt="Ghost FX Academy Logo"
                className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-amber-400/80 shadow-xl filter contrast-125 saturate-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#060906] border border-[#25F431] text-[11px] font-mono font-bold text-[#25F431] uppercase mb-2 shadow-sm shadow-[#25F431]/20">
                <Award className="w-4 h-4 text-[#25F431]" /> VIP UNLOCKED MEMBER — <strong className="font-extrabold text-amber-300">Ghost FX Academy</strong>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
                Welcome, <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-400 bg-clip-text text-transparent font-extrabold drop-shadow-[0_2px_10px_rgba(245,158,11,0.4)]">{user?.firstName}!</span>
              </h1>
              <p className="text-xs text-neutral-300 mt-1 max-w-xl">
                Your VIP Masterclass status is active. Live masterclasses start from <strong>August 25th</strong>. Access all video modules, downloadable PDFs, live trading room sessions, and certificates.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('certificate')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 flex items-center gap-2 shadow-lg shadow-[#25F431]/20"
            >
              <Award className="w-4 h-4" /> View Certificate
            </button>
          </div>
        </div>
      </div>

      {/* VIP Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#25F431]/20 pb-3">
        {[
          { id: 'courses', label: 'Video Masterclasses', icon: BookOpen },
          { id: 'live', label: 'Zoom Live Room', icon: Video },
          { id: 'certificate', label: 'Completion Certificate', icon: Award },
          { id: 'announcements', label: 'VIP Alerts & Updates', icon: Bell },
          { id: 'community', label: 'Trader Community', icon: Users },
          { id: 'settings', label: 'Settings', icon: SettingsIcon },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-[#25F431] text-black shadow-lg shadow-[#25F431]/30 scale-105'
                : 'bg-[#091109]/80 text-neutral-300 hover:text-white border border-[#25F431]/30 backdrop-blur-md'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: COURSES */}
      {activeTab === 'courses' && (
        <CourseViewer />
      )}

      {/* TAB CONTENT: ZOOM LIVE ROOM */}
      {activeTab === 'live' && (
        <div className="space-y-6">
          <div className="bg-[#091109]/85 border border-[#25F431]/40 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
              <Video className="w-5 h-5 text-[#25F431]" /> VIP Live Zoom Trading Room
            </h2>
            <p className="text-xs text-neutral-300">
              Join our senior analysts live on Zoom during London Open and New York Open for real-time market execution and Q&A.
            </p>

            <div className="space-y-4 pt-2">
              {liveClasses.map((lc) => (
                <div key={lc.id} className="bg-[#060906] border border-[#25F431]/30 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono text-[#25F431] uppercase font-bold bg-[#091109] px-2 py-0.5 rounded border border-[#25F431]/30">
                      {lc.topic}
                    </span>
                    <h3 className="text-base font-bold text-white font-serif">{lc.title}</h3>
                    <div className="flex items-center gap-4 text-xs text-neutral-300 font-mono">
                      <span>Instructor: {lc.instructor}</span>
                      <span>•</span>
                      <span>{new Date(lc.startTime).toLocaleString()}</span>
                    </div>
                  </div>

                  <a
                    href={lc.zoomUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 flex items-center gap-2 shadow-lg shadow-[#25F431]/20 shrink-0"
                  >
                    <Video className="w-4 h-4" /> Join Zoom Class
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: CERTIFICATE */}
      {activeTab === 'certificate' && (
        <CertificateView />
      )}

      {/* TAB CONTENT: ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
          <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#25F431]" /> VIP Announcements & Market Analysis
          </h2>

          <div className="space-y-4 pt-2">
            {announcements.map((ann) => (
              <div key={ann.id} className="bg-[#060906] p-4 rounded-2xl border border-[#25F431]/20 text-xs space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-white font-serif">{ann.title}</h3>
                  <span className="text-[10px] font-mono text-[#25F431] uppercase bg-[#091109] px-2 py-0.5 rounded border border-[#25F431]/30">
                    {ann.category}
                  </span>
                </div>
                <p className="text-neutral-300 leading-relaxed">{ann.content}</p>
                <div className="text-[10px] text-neutral-400 font-mono pt-1">
                  Posted by {ann.author} • {new Date(ann.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: COMMUNITY PREVIEW */}
      {activeTab === 'community' && (
        <div className="space-y-6">
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#25F431]" /> Ghost FX VIP Trader Community
            </h2>
            <p className="text-xs text-neutral-300">
              Connect with fellow funded traders, share trade breakdowns, and ask questions.
            </p>

            {/* Post Creator */}
            <form onSubmit={handleCreatePost} className="bg-[#060906] p-4 rounded-2xl border border-[#25F431]/30 space-y-3">
              <textarea
                rows={3}
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                placeholder="Share your trade setup or question with the community..."
                className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#25F431]"
              />
              <div className="text-right">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#25F431] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
                >
                  Post To Community Feed
                </button>
              </div>
            </form>

            {/* Posts Feed */}
            <div className="space-y-4 pt-2">
              {posts.map((post) => (
                <div key={post.id} className="bg-[#060906] p-4 rounded-2xl border border-[#25F431]/20 text-xs space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#25F431]">{post.authorName}</span>
                    <span className="text-[10px] text-neutral-400 font-mono">
                      {new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-neutral-300 leading-relaxed">{post.content}</p>
                  <div className="flex items-center gap-4 pt-2 text-[11px] text-neutral-400">
                    <button
                      onClick={() => handleLikePost(post.id)}
                      className="hover:text-[#25F431] flex items-center gap-1 font-mono"
                    >
                      👍 {post.likesCount} Likes
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SETTINGS */}
      {activeTab === 'settings' && (
        <StudentSettings />
      )}

    </div>
  );
};
