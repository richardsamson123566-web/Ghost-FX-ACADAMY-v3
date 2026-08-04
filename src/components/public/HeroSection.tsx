import React from 'react';
import { ChevronRight, Award, TrendingUp, DollarSign, Users, Play, CheckCircle } from 'lucide-react';
import { CountdownTimer } from '../common/CountdownTimer';
import ghostFxLogo from '../../assets/images/ghostfx_logo_1785809242356.jpg';

interface HeroSectionProps {
  onOpenAuth: (view: 'login' | 'register') => void;
  onNavigate: (view: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenAuth, onNavigate }) => {
  return (
    <div className="relative min-h-[85vh] text-white overflow-hidden pt-10 pb-20">
      
      {/* Background Subtle Gradient Spheres */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-gradient-to-b from-emerald-500/10 via-amber-500/5 to-transparent blur-3xl -z-10 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Badges */}
        <div className="flex flex-col items-center justify-center gap-3 mb-8 text-center">
          <div className="inline-flex items-center space-x-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/40 shadow-lg shadow-emerald-950/20 text-xs font-semibold text-emerald-400 tracking-wider uppercase font-mono">
            <Award className="w-4 h-4 text-amber-400" />
            <span>INSTITUTIONAL SMC MASTERCLASS • <strong className="font-extrabold text-white">GHOST FX PRO</strong></span>
          </div>
          
          <div className="px-5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-mono font-bold text-amber-300 tracking-wider uppercase flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping inline-block"></span>
            ⚡ ENROLLMENT OPEN TODAY — 20 GRADUATES SO FAR
          </div>
        </div>

        {/* Main Hero Header with Logo Showcase */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          
          <div className="flex justify-center mb-6">
            <div className="relative group">
              <div className="absolute -inset-2 rounded-3xl bg-gradient-to-r from-amber-400 via-yellow-400 to-emerald-500 blur-lg opacity-70 group-hover:opacity-100 transition duration-500 animate-pulse"></div>
              <img
                src={ghostFxLogo}
                alt="Ghost FX Academy Official Emblem"
                className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-2 border-amber-400/80 shadow-2xl shadow-amber-500/30 transform group-hover:scale-105 transition-transform filter contrast-125 saturate-110"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-serif leading-[1.15] text-white">
            <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-400 bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(245,158,11,0.4)]">
              GHOST FX ACADEMY.
            </span> <br />
            <span className="bg-gradient-to-r from-emerald-200 via-emerald-300 to-teal-400 bg-clip-text text-transparent drop-shadow-[0_4px_20px_rgba(37,244,49,0.3)]">
              Trade Like Central Banks.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Master Smart Money Concepts, Order Blocks, and Liquidity Sweeps. Designed for serious traders aiming for $500 – $1,000 funded prop accounts.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onOpenAuth('register')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-sm hover:brightness-110 shadow-xl shadow-emerald-950/60 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-0.5"
            >
              Enroll Today (₦45,000) <ChevronRight className="w-5 h-5 text-amber-300" />
            </button>

            <button
              onClick={() => onNavigate('courses')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900/90 border border-slate-700/80 text-slate-200 font-semibold text-sm hover:bg-slate-800 hover:border-emerald-500/50 flex items-center justify-center gap-2.5 transition-all"
            >
              <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" /> View Masterclass Modules
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-slate-400 font-medium pt-2">
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-400" /> Instant Student Portal</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-400" /> OPay Bank Transfer</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-400" /> 20 Academy Graduates</span>
          </div>
        </div>

        {/* Countdown Timer Component */}
        <CountdownTimer label="GHOST FX VIP MASTERCLASS ENROLLMENT CLOSES IN:" />

        {/* Feature Floating Stats Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-12">
          {[
            { icon: Users, title: '20', subtitle: 'Academy Graduates So Far', highlight: 'Real Student Cohort' },
            { icon: Award, title: '$500 – $1,000', subtitle: 'Target Funded Accounts', highlight: 'Verified Strategy' },
            { icon: TrendingUp, title: '95%', subtitle: 'Average Pass Rate', highlight: 'Institutional Entries' },
            { icon: DollarSign, title: '₦45,000', subtitle: 'Single VIP Registration Fee', highlight: 'OPay Manual Transfer' },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-[#121A2D]/90 border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-5 backdrop-blur-md shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <stat.icon className="w-6 h-6 text-emerald-400 mb-2" />
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">{stat.title}</div>
              <div className="text-xs font-semibold text-slate-300 mt-0.5">{stat.subtitle}</div>
              <div className="text-[10px] text-amber-400 uppercase font-mono mt-2 tracking-wider font-bold bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 inline-block">{stat.highlight}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

