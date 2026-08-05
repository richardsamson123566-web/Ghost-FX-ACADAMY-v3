import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Lock, Mail, User, Phone, Globe, Eye, EyeOff, CheckCircle2, ArrowRight, X } from 'lucide-react';

interface AuthModalProps {
  initialView: 'login' | 'register';
  onClose: () => void;
  onNavigate: (view: string) => void;
  onOpenTerms: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialView, onClose, onNavigate, onOpenTerms }) => {
  const { login, register } = useAuth();
  const [view, setView] = useState<'login' | 'register' | 'forgot'>(initialView);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  // Register state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Common state
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!loginEmail || !loginPassword) {
      setError('Please provide your email address and password.');
      return;
    }

    setLoading(true);
    try {
      await login({ email: loginEmail, password: loginPassword });
      onClose();
      onNavigate('dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firstName || !lastName || !regEmail || !regPassword) {
      setError('First Name, Last Name, Email, and Password are required.');
      return;
    }

    if (regPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!agreeTerms) {
      setError('You must agree to the Terms & Conditions.');
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName,
        lastName,
        email: regEmail,
        phone,
        country,
        password: regPassword,
        confirmPassword,
        agreeToTerms: agreeTerms,
      });
      onClose();
      // Redirect student to Student Dashboard
      onNavigate('dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail) {
      setError('Please enter your email address.');
      return;
    }
    setForgotMsg('Password reset instructions sent! Check your inbox.');
    setError('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#091109] border border-[#25F431]/40 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl shadow-black/80 text-white my-8 max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-[#060906] border border-[#25F431]/30 text-neutral-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#25F431] via-[#24EE31] to-[#23ED30] p-[1px] mx-auto mb-3 shadow-lg shadow-[#25F431]/20">
            <div className="w-full h-full bg-[#060906] rounded-[15px] flex items-center justify-center">
              <Shield className="w-6 h-6 text-[#25F431]" />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold font-serif text-white uppercase tracking-wider">
            {view === 'login' && 'Student Login'}
            {view === 'register' && 'Free Student Registration'}
            {view === 'forgot' && 'Reset Password'}
          </h2>
          <p className="text-xs text-neutral-300 mt-1">
            {view === 'login' && 'Enter your credentials to access your portal.'}
            {view === 'register' && 'Create your free account today. No credit card required.'}
            {view === 'forgot' && 'Enter your registered email to receive reset instructions.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {forgotMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#25F431]" />
            <span>{forgotMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {view === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-mono text-neutral-300 uppercase">Password</label>
                <button
                  type="button"
                  onClick={() => setView('forgot')}
                  className="text-[11px] text-[#25F431] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-3 text-neutral-400 hover:text-white"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded accent-[#25F431]"
              />
              <label htmlFor="rememberMe" className="text-xs text-neutral-300">Remember me on this device</label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-sm hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In To Portal'} <ArrowRight className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={async () => {
                  setLoading(true);
                  setError('');
                  try {
                    await login({ email: 'emmanuel.okon@gmail.com', password: 'Student123!' });
                    onClose();
                    onNavigate('dashboard');
                  } catch (err: any) {
                    setError(err.message || 'Demo student login failed.');
                  } finally {
                    setLoading(false);
                  }
                }}
                className="py-2.5 px-2 rounded-xl bg-[#060906] border border-[#25F431]/40 text-[#25F431] text-[11px] font-bold hover:bg-[#25F431]/10 transition-colors flex items-center justify-center gap-1"
              >
                ⚡ Instant Student Access
              </button>
              <button
                type="button"
                onClick={async () => {
                  setLoading(true);
                  setError('');
                  try {
                    await login({ email: 'admin@ghostfxacademy.com', password: 'AdminGhostFX2026!' });
                    onClose();
                    onNavigate('admin');
                  } catch (err: any) {
                    setError(err.message || 'Master Admin login failed.');
                  } finally {
                    setLoading(false);
                  }
                }}
                className="py-2.5 px-2 rounded-xl bg-amber-950/40 border border-amber-500/50 text-amber-300 text-[11px] font-bold hover:bg-amber-900/50 transition-colors flex items-center justify-center gap-1"
              >
                🔑 Master Admin Login
              </button>
            </div>

            <div className="text-center pt-2 text-xs text-neutral-400">
              Don't have an account yet?{' '}
              <button
                type="button"
                onClick={() => { setView('register'); setError(''); }}
                className="text-[#25F431] font-bold hover:underline"
              >
                Register Free Today
              </button>
            </div>
          </form>
        )}

        {/* REGISTER FORM */}
        {view === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">First Name *</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Chinedu"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">Last Name *</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Okafor"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">Email Address *</label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 801 234 5678"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">Country / State</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Nigeria (Lagos, Abuja...)"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">Password *</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-neutral-300 uppercase mb-1">Confirm Password *</label>
                <input
                  type={showPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-1">
              <input
                type="checkbox"
                id="agreeTerms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="rounded accent-[#25F431]"
                required
              />
              <label htmlFor="agreeTerms" className="text-[11px] text-neutral-300">
                I agree to the{' '}
                <button type="button" onClick={onOpenTerms} className="text-[#25F431] underline">
                  Terms & Conditions
                </button>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50 mt-2"
            >
              {loading ? 'Creating Student Account...' : 'Complete Free Registration'} <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center pt-2 text-xs text-neutral-400">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => { setView('login'); setError(''); }}
                className="text-[#25F431] font-bold hover:underline"
              >
                Sign In
              </button>
            </div>
          </form>
        )}

        {/* FORGOT PASSWORD FORM */}
        {view === 'forgot' && (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#25F431] text-black font-extrabold text-xs hover:brightness-110"
            >
              Send Password Reset Link
            </button>

            <button
              type="button"
              onClick={() => setView('login')}
              className="w-full text-center text-xs text-neutral-400 hover:text-white"
            >
              Back to Login
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
