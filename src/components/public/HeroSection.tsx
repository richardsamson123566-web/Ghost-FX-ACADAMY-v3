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
    <div className="relative min-h-[90vh] text-white overflow-hidden pt-8 pb-16">
      
      {/* Background Subtle Matrix Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#25F431]/15 via-[#060906]/85 to-[#060906] pointer-events-none" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#25F431]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Green Badge */}
        <div className="flex flex-col items-center justify-center gap-2 mb-6">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[#0a100a]/90 border border-[#25F431]/40 shadow-lg shadow-[#25F431]/15 text-xs font-semibold text-[#25F431] tracking-wide uppercase font-mono">
            <Award className="w-4 h-4 text-[#25F431]" />
            <span>#1 INSTITUTIONAL FOREX & SMC <strong className="font-extrabold text-[#25F431]">GHOST FX ACADEMY</strong></span>
          </div>
          <div className="px-4 py-1 rounded-full bg-[#25F431]/20 border border-[#25F431]/50 text-xs font-mono font-extrabold text-[#25F431] tracking-wider uppercase animate-pulse">
            📢 CLASSES START FROM AUGUST 25TH
          </div>
        </div>

        {/* Main Hero Header with Logo Showcase */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          
          <div className="flex justify-center mb-4">
            <div className="relative group">
              <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#25F431] to-[#24EE31] blur-md opacity-75 group-hover:opacity-100 transition duration-500"></div>
              <img
                src={ghostFxLogo}
                alt="Ghost FX Academy Emblem"
                className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-2 border-[#25F431] shadow-2xl shadow-[#25F431]/40 transform group-hover:scale-105 transition-transform"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-serif leading-tight">
            Stop Trading Like Retail. <br />
            <span className="bg-gradient-to-r from-white via-[#b8fca8] via-[#24EE31] to-[#25F431] bg-clip-text text-transparent">
              Trade Like The Central Banks.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-neutral-300 max-w-2xl mx-auto font-light leading-relaxed">
            Master Smart Money Concepts, Liquidity Sweeps, and Order Block Engineering. Get funded with $50k - $300k prop firm accounts with our institutional blueprint.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onOpenAuth('register')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-base hover:brightness-110 shadow-2xl shadow-[#25F431]/30 flex items-center justify-center gap-3 transition-all transform hover:-translate-y-1"
            >
              Start Free Student Portal <ChevronRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => onNavigate('courses')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#0d140d]/80 border border-[#25F431]/40 text-white font-semibold text-base hover:bg-neutral-900 hover:border-[#25F431] flex items-center justify-center gap-2 transition-all"
            >
              <Play className="w-4 h-4 text-[#25F431] fill-[#25F431]" /> Preview Course Curriculum
            </button>
          </div>

          <div className="flex items-center justify-center gap-6 text-xs text-neutral-300 font-medium pt-2">
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-[#25F431]" /> Instant Free Access</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-[#25F431]" /> No Credit Card Required</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-[#25F431]" /> Manual Bank Option</span>
          </div>
        </div>

        {/* Countdown Timer Component */}
        <CountdownTimer label="GHOST FX VIP MASTERCLASS COHORT CLOSES IN:" />

        {/* Feature Floating Stats Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-12">
          {[
            { icon: Users, title: '4,800+', subtitle: 'Active Academy Students', highlight: 'Global Community' },
            { icon: DollarSign, title: '$18.4M+', subtitle: 'Total Student Prop Funding', highlight: 'Verified FTMO / MFF' },
            { icon: TrendingUp, title: '88.4%', subtitle: 'Average Pass Rate', highlight: 'Phase 1 & Phase 2' },
            { icon: Award, title: '1:4+', subtitle: 'Avg Risk-to-Reward Ratio', highlight: 'Institutional Entries' },
          ].map((stat, idx) => (
            <div
              key={idx}
              className="bg-[#091109]/80 border border-[#25F431]/20 hover:border-[#25F431]/60 rounded-2xl p-5 backdrop-blur-md shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <stat.icon className="w-6 h-6 text-[#25F431] mb-2" />
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">{stat.title}</div>
              <div className="text-xs font-semibold text-neutral-300 mt-0.5">{stat.subtitle}</div>
              <div className="text-[10px] text-[#25F431] uppercase font-mono mt-2 tracking-wider font-bold">{stat.highlight}</div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};

