import React, { useState } from 'react';
import { Award, CheckCircle2, TrendingUp, DollarSign, Star, ShieldCheck, ChevronRight } from 'lucide-react';

export const ResultsSection: React.FC = () => {
  const [selectedProof, setSelectedProof] = useState<number | null>(null);

  const results = [
    {
      studentName: 'Marcus V.',
      country: 'United Kingdom',
      fundedAmount: '$200,000 USD',
      propFirm: 'FTMO Challenge',
      pnl: '+ $16,420 (8.2%)',
      testimonial: 'Ghost FX completely changed my trading journey. Learning London session liquidity sweeps allowed me to pass FTMO Phase 1 and 2 in under 12 trading days!',
      verifiedDate: 'Aug 2026',
      avatar: 'MV',
    },
    {
      studentName: 'Sarah L.',
      country: 'Canada',
      fundedAmount: '$100,000 USD',
      propFirm: 'Funding Pips',
      pnl: '+ $9,850 (9.8%)',
      testimonial: 'Module 2 on Order Blocks and Fair Value Gaps gave me absolute confidence. My risk is capped at 0.5% per trade and my win rate jumped from 35% to 68%.',
      verifiedDate: 'Jul 2026',
      avatar: 'SL',
    },
    {
      studentName: 'David K.',
      country: 'Singapore',
      fundedAmount: '$300,000 USD',
      propFirm: 'Surge Trader VIP',
      pnl: '+ $28,100 (9.3%)',
      testimonial: 'The live Zoom trading room alone is worth 10x the enrollment fee. Watching lead mentors execute live XAU/USD order block entries in real time is incredible.',
      verifiedDate: 'Aug 2026',
      avatar: 'DK',
    },
    {
      studentName: 'Amina M.',
      country: 'UAE',
      fundedAmount: '$50,000 USD',
      propFirm: 'MyForexFunds',
      pnl: '+ $4,600 (9.2%)',
      testimonial: 'As a beginner, the step-by-step structure helped me overcome emotional trading. I uploaded my bank receipt and got verified within 30 minutes!',
      verifiedDate: 'Aug 2026',
      avatar: 'AM',
    },
  ];

  return (
    <section className="py-20 text-white border-t border-neutral-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-[#25F431] uppercase tracking-[0.2em] font-mono block mb-2">
            VERIFIED TRADING PROOF & RESULTS
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Our Students Secure Real <br />
            <span className="bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] bg-clip-text text-transparent">
              Funded Prop Accounts
            </span>
          </h2>
          <p className="mt-4 text-neutral-300 text-sm sm:text-base leading-relaxed">
            Real certificates. Real funded payouts. Real institutional precision.
          </p>
        </div>

        {/* Results Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {results.map((res, idx) => (
            <div
              key={idx}
              className="bg-[#091109]/85 border border-[#25F431]/30 hover:border-[#25F431] rounded-2xl p-6 shadow-2xl shadow-black/50 backdrop-blur-md relative transition-all duration-300 hover:-translate-y-1"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-[#25F431]/20">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#25F431] to-[#23ED30] text-black font-extrabold text-xs flex items-center justify-center shadow-md shadow-[#25F431]/20">
                    {res.avatar}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      {res.studentName}
                      <ShieldCheck className="w-4 h-4 text-[#25F431]" />
                    </h4>
                    <span className="text-[11px] text-neutral-400">{res.country}</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-[#25F431] bg-[#060906] px-3 py-1 rounded border border-[#25F431]/30">
                    {res.propFirm}
                  </span>
                  <div className="text-[10px] text-neutral-400 mt-1">Verified {res.verifiedDate}</div>
                </div>
              </div>

              {/* Stat Highlights */}
              <div className="grid grid-cols-2 gap-4 my-4 bg-[#060906] rounded-xl p-3 border border-[#25F431]/20">
                <div>
                  <span className="text-[10px] text-neutral-400 uppercase font-mono block">Funded Account</span>
                  <span className="text-lg font-bold text-white font-mono">{res.fundedAmount}</span>
                </div>
                <div>
                  <span className="text-[10px] text-neutral-400 uppercase font-mono block">Recorded Profit</span>
                  <span className="text-lg font-bold text-[#25F431] font-mono">{res.pnl}</span>
                </div>
              </div>

              {/* Testimonial Quote */}
              <p className="text-xs text-neutral-300 italic leading-relaxed">
                "{res.testimonial}"
              </p>

              {/* Rating Stars */}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#25F431]/20 text-xs">
                <div className="flex items-center text-[#25F431]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-[#25F431]" />
                  ))}
                  <span className="ml-1.5 text-neutral-300 text-[11px] font-medium">5.0 Star Verified Student</span>
                </div>
                <span className="text-[10px] text-[#25F431] font-mono font-bold uppercase tracking-wider">
                  Ghost FX VIP Alum
                </span>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
