import React from 'react';
import { Award, CheckCircle2, TrendingUp, Star, ShieldCheck } from 'lucide-react';

export const ResultsSection: React.FC = () => {
  const results = [
    {
      studentName: 'Chinedu Okafor',
      country: 'Lagos State, Nigeria',
      fundedAmount: '$1,000 USD',
      propFirm: 'FTMO Challenge',
      pnl: '+ $142 (14.2%)',
      testimonial: 'Ghost FX completely changed my trading journey. Learning London session liquidity sweeps allowed me to pass my $1,000 account challenge in under 12 trading days!',
      verifiedDate: 'Aug 2026',
      avatar: 'CO',
    },
    {
      studentName: 'Adebayo Adeyemi',
      country: 'Oyo State (Ibadan), Nigeria',
      fundedAmount: '$500 USD',
      propFirm: 'Funding Pips',
      pnl: '+ $88 (17.6%)',
      testimonial: 'Module 2 on Order Blocks and Fair Value Gaps gave me absolute confidence. My risk is capped at 0.5% per trade and my win rate jumped from 35% to 68% on my $500 account.',
      verifiedDate: 'Jul 2026',
      avatar: 'AA',
    },
    {
      studentName: 'Emeka Nwosu',
      country: 'Abuja (FCT), Nigeria',
      fundedAmount: '$1,000 USD',
      propFirm: 'Surge Trader',
      pnl: '+ $165 (16.5%)',
      testimonial: 'The live Zoom trading room alone is worth 10x the enrollment fee. Watching lead mentors execute live XAU/USD order block entries in real time is incredible.',
      verifiedDate: 'Aug 2026',
      avatar: 'EN',
    },
    {
      studentName: 'Fatima Ibrahim',
      country: 'Kano State, Nigeria',
      fundedAmount: '$500 USD',
      propFirm: 'MyForexFunds',
      pnl: '+ $76 (15.2%)',
      testimonial: 'As a beginner from Kano, the step-by-step structure helped me overcome emotional trading. I uploaded my OPay bank receipt and got verified within 20 minutes!',
      verifiedDate: 'Aug 2026',
      avatar: 'FI',
    },
  ];

  return (
    <section className="py-20 text-white border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-[0.2em] font-mono block mb-2">
            VERIFIED TRADING PROOF & RESULTS
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Our Students Secure Real <br />
            <span className="bg-gradient-to-r from-amber-200 via-emerald-300 to-emerald-400 bg-clip-text text-transparent">
              Funded Prop Accounts
            </span>
          </h2>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Real certificates. Real funded payouts. Real institutional precision.
          </p>
        </div>

        {/* Results Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {results.map((res, idx) => (
            <div
              key={idx}
              className="bg-[#121A2D]/90 border border-slate-800/80 hover:border-emerald-500/40 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                {/* Top Bar */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shadow-md">
                      {res.avatar}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                        {res.studentName}
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      </h4>
                      <span className="text-[11px] text-slate-400">{res.country}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/20">
                      {res.propFirm}
                    </span>
                    <div className="text-[10px] text-slate-500 font-mono mt-1">Verified {res.verifiedDate}</div>
                  </div>
                </div>

                {/* Stat Highlights */}
                <div className="grid grid-cols-2 gap-4 my-4 bg-slate-900/80 rounded-xl p-3.5 border border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold block">Funded Account</span>
                    <div className="text-lg font-extrabold font-mono text-white">{res.fundedAmount}</div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono font-semibold block">Verified P&L</span>
                    <div className="text-lg font-extrabold font-mono text-emerald-400">{res.pnl}</div>
                  </div>
                </div>

                {/* Testimonial */}
                <p className="text-xs text-slate-300 leading-relaxed italic mb-4">
                  "{res.testimonial}"
                </p>
              </div>

              {/* Rating Stars */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs mt-2">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                  <span className="ml-1.5 text-slate-300 text-[11px] font-medium">5.0 Star Verified Student</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Ghost FX Alum
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
