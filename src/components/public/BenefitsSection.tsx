import React from 'react';
import { Target, Zap, Shield, Eye, BarChart3, Radio, Layers, FileText, CheckCircle2 } from 'lucide-react';

export const BenefitsSection: React.FC = () => {
  const benefits = [
    {
      icon: Target,
      title: 'Smart Money Concepts (SMC)',
      description: 'Decode how central banks and liquidity providers manipulate price before initiating major market expansions.',
      tag: 'Order Flow Science',
    },
    {
      icon: Layers,
      title: 'Valid Order Block Identification',
      description: 'Filter out false supply and demand zones. Focus solely on institutional order blocks that hold with high probability.',
      tag: 'Precision Entries',
    },
    {
      icon: Zap,
      title: 'Liquidity Engineering & Sweeps',
      description: 'Trade alongside market makers during Asian session range sweeps and London/NY Killzone expansions.',
      tag: 'Session Dynamics',
    },
    {
      icon: Shield,
      title: 'Risk Architecture & Sizing Engine',
      description: 'Protect your capital with algorithmic position sizing. Never risk more than 0.5% - 1% per setup.',
      tag: 'Capital Protection',
    },
    {
      icon: Radio,
      title: 'Live Trading Room & Zoom Sessions',
      description: 'Join lead mentors live during London & New York market open for real-time trade execution and analysis.',
      tag: 'Live Execution',
    },
    {
      icon: FileText,
      title: 'Prop Firm Challenge Blueprint',
      description: 'Specific rules designed to systematically pass FTMO, Funding Pips, and MyForexFunds without breaching drawdown limits.',
      tag: 'Funded Trader Path',
    },
  ];

  return (
    <section className="py-20 text-white border-t border-neutral-900/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-[#25F431] uppercase tracking-[0.2em] font-mono block mb-2">
            WHY CHOOSE GHOST FX ACADEMY
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Designed for Traders Who Demand <br />
            <span className="bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] bg-clip-text text-transparent">
              Institutional Precision
            </span>
          </h2>
          <p className="mt-4 text-neutral-300 text-sm sm:text-base leading-relaxed">
            Eliminate indicators, messy trendlines, and emotional guesswork. Learn the exact algorithmic mechanics governing forex, commodities, and indices.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {benefits.map((benefit, idx) => (
            <div
              key={idx}
              className="bg-[#091109]/85 border border-[#25F431]/25 hover:border-[#25F431]/70 rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 group relative overflow-hidden backdrop-blur-md shadow-xl shadow-black/40"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#25F431]/5 rounded-bl-full pointer-events-none group-hover:bg-[#25F431]/15 transition-all" />
              
              <div className="w-12 h-12 rounded-xl bg-[#060906] border border-[#25F431]/40 flex items-center justify-center text-[#25F431] mb-5 group-hover:scale-110 transition-transform shadow-lg shadow-[#25F431]/15">
                <benefit.icon className="w-6 h-6" />
              </div>

              <span className="inline-block text-[10px] font-mono font-bold text-[#25F431] uppercase tracking-wider bg-[#060906] px-2.5 py-1 rounded border border-[#25F431]/30 mb-3">
                {benefit.tag}
              </span>

              <h3 className="text-lg font-bold text-white mb-2 font-serif group-hover:text-[#25F431] transition-colors">
                {benefit.title}
              </h3>

              <p className="text-xs text-neutral-300 leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
