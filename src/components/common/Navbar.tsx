import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock, Bell, User, LogOut, Menu, X, ChevronRight, Award, DollarSign } from 'lucide-react';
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
    <nav className="sticky top-0 z-50 bg-[#060906]/90 backdrop-blur-md border-b border-[#25F431]/25 transition-all duration-300 shadow-lg shadow-[#25F431]/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <div 
            onClick={() => handleLinkClick('home')} 
            className="flex items-center space-x-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-br from-[#25F431] via-[#24EE31] to-[#23ED30] shadow-md shadow-[#25F431]/30 group-hover:scale-105 transition-transform overflow-hidden">
              <img
                src={ghostFxLogo}
                alt="Ghost FX Academy Logo"
                className="w-full h-full object-cover rounded-full"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-white via-neutral-200 to-[#25F431] bg-clip-text text-transparent uppercase font-serif">
                Ghost FX
              </span>
              <span className="block text-[10px] tracking-[0.25em] text-[#25F431] uppercase font-mono font-bold">
                Academy
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`text-sm font-medium transition-colors hover:text-[#25F431] ${
                  activeView === link.id ? 'text-[#25F431] font-bold border-b-2 border-[#25F431] pb-1' : 'text-neutral-300'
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
                    className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white hover:border-[#25F431]/50 transition-colors relative"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#25F431] text-black text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notification Dropdown */}
                  {notifOpen && (
                    <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[#0c130c] border border-[#25F431]/30 rounded-xl shadow-2xl p-4 text-left z-50">
                      <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          <Bell className="w-4 h-4 text-[#25F431]" /> Notifications
                        </h4>
                        <span className="text-xs text-[#25F431]">{unreadCount} Unread</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto mt-2 space-y-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-neutral-500 py-4 text-center">No notifications yet.</p>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markNotificationRead(notif.id)}
                              className={`p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                                notif.read
                                  ? 'bg-neutral-900/50 border-neutral-800 text-neutral-400'
                                  : 'bg-[#060906] border-[#25F431]/40 text-white font-medium'
                              }`}
                            >
                              <div className="flex justify-between items-start mb-1">
                                <span className="font-semibold text-[#25F431]">{notif.title}</span>
                                <span className="text-[10px] text-neutral-500">
                                  {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-neutral-300 line-clamp-2">{notif.message}</p>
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
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-sm hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center gap-2 transition-all"
                >
                  {isVip ? (
                    <>
                      <Award className="w-4 h-4" /> VIP Portal
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Student Portal
                    </>
                  )}
                </button>

                {/* Admin Link if Admin */}
                {isAdmin && (
                  <button
                    onClick={() => onNavigate('admin')}
                    className="px-3 py-2 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 font-medium text-xs hover:bg-red-900/60 transition-colors"
                  >
                    Admin Panel
                  </button>
                )}

                {/* User Avatar Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center space-x-2 p-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-[#25F431]/40 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#25F431] to-[#23ED30] text-black font-bold text-xs flex items-center justify-center">
                      {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-3 w-56 bg-[#0c130c] border border-[#25F431]/30 rounded-xl shadow-2xl p-2 z-50 text-left">
                      <div className="px-3 py-2 border-b border-neutral-800">
                        <p className="text-xs font-bold text-white">{user?.firstName} {user?.lastName}</p>
                        <p className="text-[11px] text-neutral-400 truncate">{user?.email}</p>
                        <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded font-mono uppercase ${
                          isVip ? 'bg-[#25F431]/20 text-[#25F431] border border-[#25F431]/40' : 'bg-neutral-800 text-neutral-300'
                        }`}>
                          {isVip ? 'VIP Member' : 'Free Member'}
                        </span>
                      </div>

                      <button
                        onClick={() => { onNavigate('dashboard'); setUserMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-xs text-neutral-300 hover:bg-neutral-800 hover:text-white rounded-lg transition-colors flex items-center gap-2 mt-1"
                      >
                        <User className="w-4 h-4 text-[#25F431]" /> Dashboard & Settings
                      </button>

                      {!isVip && (
                        <button
                          onClick={() => { onNavigate('payment'); setUserMenuOpen(false); }}
                          className="w-full text-left px-3 py-2 text-xs text-[#25F431] hover:bg-[#25F431]/10 rounded-lg transition-colors flex items-center gap-2"
                        >
                          <DollarSign className="w-4 h-4" /> Unlock VIP Access
                        </button>
                      )}

                      <button
                        onClick={() => { logout(); setUserMenuOpen(false); onNavigate('home'); }}
                        className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-red-950/40 rounded-lg transition-colors flex items-center gap-2 border-t border-neutral-800 mt-1"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-2 text-sm font-semibold text-neutral-300 hover:text-[#25F431] transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-sm hover:brightness-110 shadow-lg shadow-[#25F431]/25 flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  Join Academy Free <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center space-x-3">
            {isAuthenticated && (
              <button
                onClick={() => onNavigate('dashboard')}
                className="px-3 py-1.5 rounded bg-[#25F431] text-black font-bold text-xs"
              >
                Portal
              </button>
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

