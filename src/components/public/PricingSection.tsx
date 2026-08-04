import React from 'react';
import { Check, Shield, Award, Zap, HelpCircle, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  onOpenAuth: (view: 'login' | 'register') => void;
  onNavigate: (view: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenAuth, onNavigate }) => {
  return (
    <section className="py-20 text-white border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-[0.2em] font-mono block mb-2">
            ACADEMY MEMBERSHIP & REGISTRATION
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Transparent Investment. <br />
            <span className="bg-gradient-to-r from-amber-200 via-emerald-300 to-emerald-400 bg-clip-text text-transparent">
              Lifetime Institutional Masterclass.
            </span>
          </h2>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            Enroll with <strong className="font-semibold text-white">Ghost FX Academy</strong> today. Official live classes start <strong className="text-amber-300 font-bold">August 25th</strong>. Upgrade anytime via manual bank transfer (<strong className="text-emerald-400">45,000 Naira</strong>) to unlock full VIP video masterclasses, downloadable PDFs, and live Zoom class access.
          </p>
        </div>

        {/* Pricing Cards Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          {/* Free Tier */}
          <div className="bg-[#121A2D]/90 border border-slate-800/80 rounded-3xl p-8 flex flex-col justify-between shadow-xl backdrop-blur-md">
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider bg-slate-900 px-3 py-1 rounded-md border border-slate-800">
                  Free Student Tier
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-white font-serif">Limited Student Portal</h3>
              <p className="text-xs text-slate-400 mt-1">Perfect for getting started and exploring free resources.</p>

              <div className="my-6">
                <span className="text-4xl font-extrabold font-mono text-white">₦0</span>
                <span className="text-xs text-slate-400 font-medium ml-2">Forever Free Access</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-300">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Free Student Dashboard Access</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Lesson 1.1 Video Preview</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Basic Market Overview & Analysis</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Announcement & Live Class Alerts</li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-emerald-400 shrink-0" /> Manual Payment Upload Portal</li>
                <li className="flex items-center gap-2.5 text-slate-600"><Check className="w-4 h-4 text-slate-700 shrink-0" /> Full Video Curriculum (Locked)</li>
                <li className="flex items-center gap-2.5 text-slate-600"><Check className="w-4 h-4 text-slate-700 shrink-0" /> Live Zoom Trading Room (Locked)</li>
              </ul>
            </div>

            <button
              onClick={() => onOpenAuth('register')}
              className="mt-8 w-full py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-emerald-500/50 text-white font-semibold text-sm transition-all"
            >
              Create Free Account Now
            </button>
          </div>

          {/* VIP Tier */}
          <div className="bg-[#141F36]/90 border-2 border-emerald-500/60 rounded-3xl p-8 flex flex-col justify-between shadow-2xl shadow-emerald-950/40 relative overflow-hidden backdrop-blur-md">
            
            <div className="absolute top-0 right-0 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[10px] font-extrabold font-mono uppercase px-4 py-1.5 rounded-bl-xl tracking-wider">
              ADMITTING STUDENTS TODAY
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/30">
                  VIP Executive Cohort
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-white font-serif">Ghost FX VIP Masterclass</h3>
              <p className="text-xs text-slate-300 mt-1">Full live class enrollment & mentorship cohort starting August 25th.</p>

              <div className="my-6">
                <span className="text-4xl font-extrabold font-mono text-emerald-400">₦45,000</span>
                <span className="text-xs text-slate-400 font-medium ml-2">45,000 Naira Registration Fee</span>
              </div>

              <ul className="space-y-3 text-xs text-slate-200">
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>August 25th Live Class Access</strong></li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>All 4 Masterclass Modules & Recordings</strong></li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>Downloadable SMC PDFs & Risk Calculators</strong></li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>Live Zoom Trading Room Access</strong></li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>$500 – $1,000 Prop Challenge Blueprint</strong></li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>OPay Manual Transfer Option (Instant Verify)</strong></li>
                <li className="flex items-center gap-2.5"><Check className="w-4 h-4 text-amber-400 shrink-0" /> <strong>Official Certificate of Completion</strong></li>
              </ul>
            </div>

            <button
              onClick={() => onOpenAuth('register')}
              className="mt-8 w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-sm hover:brightness-110 shadow-xl shadow-emerald-950/60 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              Enroll & Pay 45,000 Naira <ArrowRight className="w-4 h-4 text-amber-300" />
            </button>
          </div>

        </div>

        {/* Lifetime Course Notice Banner */}
        <div className="mt-12 bg-[#121A2D]/90 border border-amber-500/30 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto shadow-2xl backdrop-blur-md text-center space-y-3">
          <div className="inline-block px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs font-mono font-bold text-amber-300 uppercase">
            ⏳ ENROLLMENT ADMISSION NOTICE
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-serif text-white">
            Admitting Students Today — <span className="text-emerald-400">20 Graduates So Far</span>
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            The <strong>45,000 Naira</strong> registration fee grants you full lifetime access to the <strong>Ghost FX VIP Masterclass & August 25th Live Class Cohort</strong>. Join our active community of graduates across Nigeria today!
          </p>
        </div>

      </div>
    </section>
  );
};
