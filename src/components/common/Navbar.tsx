import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock, Bell, User, LogOut, Menu, X, ChevronRight, Award, DollarSign, Shield } from 'lucide-react';
import ghostFxLogo from '../../assets/images/ghostfx_logo_1785809242356.jpg';

interface NavbarProps {
  onOpenAuth: (view: 'login' | 'register') => void;
  onNavigate: (view: string) => void;
  activeView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onNavigate, activeView }) => {
  const { user, isAuthenticated, isVip, isAdmin, logout, unreadCount, notifications, markNotificationRead } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'courses', label: 'Courses' },
    { id: 'results', label: 'Results & Proof' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#0A0E1A]/85 backdrop-blur-md border-b border-slate-800/80 shadow-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div 
            onClick={() => handleLinkClick('home')} 
            className="flex items-center space-x-3.5 cursor-pointer group"
          >
            <div className="relative w-11 h-11 rounded-xl p-[2px] bg-gradient-to-br from-amber-300 via-yellow-400 to-emerald-500 shadow-xl shadow-amber-500/20 group-hover:scale-105 transition-all overflow-hidden ring-2 ring-amber-400/40">
              <img
                src={ghostFxLogo}
                alt="Ghost FX Academy Logo"
                className="w-full h-full object-cover rounded-[10px] filter contrast-125 saturate-110"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight font-serif uppercase bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-400 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(245,158,11,0.3)]">
                GHOST FX <span className="text-amber-300 text-[11px] font-mono font-bold tracking-widest ml-1 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-400/50 shadow-sm">ACADEMY</span>
              </span>
              <span className="block text-[10px] tracking-[0.25em] text-emerald-300 uppercase font-mono font-extrabold shadow-emerald-500/50">
                INSTITUTIONAL SMC TRADING
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`text-xs uppercase tracking-wider font-semibold transition-all ${
                  activeView === link.id ? 'text-emerald-400 font-bold border-b-2 border-emerald-400 pb-1' : 'text-slate-300 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Actions / User Profile */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <div className="flex items-center space-x-3">
                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    onClick={() => setNotifOpen(!notifOpen)}
                    className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:border-emerald-500/50 transition-colors relative"
                    aria-label="Notifications"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 text-slate-950 text-[9px] font-extrabold rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {notifOpen && (
                    <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#0E1526] border border-slate-700/80 rounded-2xl shadow-2xl p-4 text-left z-50">
                      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                          <Bell className="w-4 h-4 text-emerald-400" /> Notifications
                        </h4>
                        <span className="text-[11px] text-emerald-400 font-mono font-semibold">{unreadCount} Unread</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto mt-2 space-y-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-slate-500 py-4 text-center">No notifications yet.</p>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markNotificationRead(notif.id)}
                              className={`p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                                notif.read
                                  ? 'bg-slate-900/40 border-slate-800 text-slate-400'
                                  : 'bg-[#121A2D] border-emerald-500/40 text-white font-medium'
                              }`}
                            >
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-emerald-400">{notif.title}</span>
                                <span className="text-[10px] text-slate-500 font-mono">
                                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-slate-300 leading-relaxed">{notif.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Nav Button */}
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-xs hover:brightness-110 shadow-lg shadow-emerald-950/50 flex items-center gap-2 transition-all"
                >
                  {isVip ? (
                    <>
                      <Award className="w-4 h-4 text-amber-300" /> Executive VIP Portal
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Student Portal
                    </>
                  )}
                </button>

                {/* Admin Link if Admin */}
                {isAdmin ? (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-300 font-extrabold text-xs hover:bg-amber-500/30 transition-all flex items-center gap-1.5 shadow-sm shadow-amber-500/20"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" /> Admin Console
                  </button>
                ) : (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/60 text-slate-400 hover:text-amber-300 hover:border-amber-400/40 text-[11px] font-mono transition-colors"
                    title="Access Admin Console"
                  >
                    Admin Portal
                  </button>
                )}

                {/* User Avatar Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-3 w-60 bg-[#0E1526] border border-slate-700/80 rounded-2xl shadow-2xl p-2.5 z-50 text-left">
                      <div className="px-3 py-2 border-b border-slate-800">
                        <p className="text-xs font-bold text-white">{user?.firstName} {user?.lastName}</p>
                        <p className="text-[11px] text-slate-400 truncate font-mono">{user?.email}</p>
                        <span className={`inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-md font-mono uppercase font-bold ${
                          isVip ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {isVip ? 'Executive VIP Member' : 'Free Student'}
                        </span>
                      </div>

                      <button
                        onClick={() => { onNavigate('dashboard'); setUserMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white rounded-xl transition-colors flex items-center gap-2 mt-1"
                      >
                        <User className="w-4 h-4 text-emerald-400" /> Dashboard & Settings
                      </button>

                      {!isVip && (
                        <button
                          onClick={() => { onNavigate('payment'); setUserMenuOpen(false); }}
                          className="w-full text-left px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-colors flex items-center gap-2 font-semibold"
                        >
                          <DollarSign className="w-4 h-4 text-amber-400" /> Unlock Executive VIP Access
                        </button>
                      )}

                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); onNavigate('home'); }}
                        className="w-full text-left px-3 py-2 text-xs text-rose-400 hover:bg-rose-950/40 rounded-xl transition-colors flex items-center gap-2 border-t border-slate-800 mt-1"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>

                {/* Direct Visible Logout Button on All Pages */}
                <button
                  onClick={() => { logout(); onNavigate('home'); }}
                  className="px-3.5 py-2 rounded-xl bg-red-950/70 hover:bg-red-900 border border-red-500/40 hover:border-red-400 text-red-300 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-sm"
                  title="Sign Out / Logout"
                >
                  <LogOut className="w-3.5 h-3.5 text-red-400" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors uppercase tracking-wider"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-xs hover:brightness-110 shadow-lg shadow-emerald-950/50 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  Join Academy <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center space-x-2">
            {isAuthenticated && (
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-2.5 py-1.5 rounded bg-[#25F431] text-black font-bold text-xs"
                >
                  Portal
                </button>
                <button
                  onClick={() => { logout(); onNavigate('home'); }}
                  className="px-2.5 py-1.5 rounded bg-red-950 border border-red-500/50 text-red-300 font-extrabold text-xs flex items-center gap-1 shadow-sm"
                  title="Sign Out / Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-neutral-900 text-neutral-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#060906] border-b border-[#25F431]/20 px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleLinkClick(link.id)}
              className={`block w-full text-left px-3 py-2 rounded-lg text-base font-medium ${
                activeView === link.id ? 'bg-[#25F431]/20 text-[#25F431]' : 'text-neutral-300 hover:bg-neutral-900'
              }`}
            >
              {link.label}
            </button>
          ))}

          {!isAuthenticated ? (
            <div className="pt-4 border-t border-neutral-800 flex flex-col space-y-2">
              <button
                onClick={() => { onOpenAuth('login'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 rounded-lg bg-neutral-900 text-white font-semibold text-sm border border-neutral-800"
              >
                Sign In
              </button>
              <button
                onClick={() => { onOpenAuth('register'); setMobileMenuOpen(false); }}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#25F431] to-[#23ED30] text-black font-bold text-sm"
              >
                Join Academy Free
              </button>
            </div>
          ) : (
            <div className="pt-4 border-t border-neutral-800 space-y-2">
              <button
                onClick={() => { onNavigate('dashboard'); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 text-sm text-[#25F431] font-bold"
              >
                Go to Student Dashboard
              </button>
              {isAdmin && (
                <button
                  onClick={() => { onNavigate('admin'); setMobileMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 text-sm text-red-400 font-bold"
                >
                  Admin Panel
                </button>
              )}
              <button
                onClick={() => { logout(); setMobileMenuOpen(false); onNavigate('home'); }}
                className="w-full text-left px-3 py-2 text-sm text-neutral-400"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

