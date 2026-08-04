import React from 'react';
import { Check, Shield, Award, Zap, HelpCircle, ArrowRight } from 'lucide-react';

interface PricingSectionProps {
  onOpenAuth: (view: 'login' | 'register') => void;
  onNavigate: (view: string) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onOpenAuth, onNavigate }) => {
  return (
    <section className="py-20 text-white border-t border-neutral-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-[#25F431] uppercase tracking-[0.2em] font-mono block mb-2">
            MEMBERSHIP ENROLLMENT
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Transparent Pricing. <br />
            <span className="bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] bg-clip-text text-transparent">
              Lifetime Institutional Access.
            </span>
          </h2>
          <p className="mt-4 text-neutral-300 text-sm sm:text-base leading-relaxed">
            Start for free today with <strong className="font-extrabold text-white">Ghost FX Academy</strong>. Official live classes start from <strong className="text-[#25F431] font-extrabold">August 25th</strong>. Upgrade anytime via manual bank transfer (<strong className="text-[#25F431]">42,000 Naira</strong>) to unlock full VIP video masterclasses, downloadable PDFs, and live Zoom class access.
          </p>
        </div>

        {/* Pricing Cards Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          
          {/* Free Tier */}
          <div className="bg-[#091109]/90 border border-neutral-800 rounded-3xl p-8 flex flex-col justify-between shadow-xl backdrop-blur-md">
            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider bg-neutral-900 px-3 py-1 rounded border border-neutral-800">
                  Free Student Tier
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-white font-serif">Limited Student Portal</h3>
              <p className="text-xs text-neutral-400 mt-1">Perfect for getting started and exploring free resources.</p>

              <div className="my-6">
                <span className="text-4xl font-extrabold font-mono text-white">₦0</span>
                <span className="text-xs text-neutral-400 font-medium ml-2">Forever Free</span>
              </div>

              <ul className="space-y-3 text-xs text-neutral-300">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> Free Student Dashboard Access</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> Lesson 1.1 Video Preview</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> Basic Market Overview & Analysis</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> Announcement & Live Class Alerts</li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> Manual Payment Upload Portal</li>
                <li className="flex items-center gap-2 text-neutral-600"><Check className="w-4 h-4 text-neutral-700" /> Full Video Curriculum (Locked)</li>
                <li className="flex items-center gap-2 text-neutral-600"><Check className="w-4 h-4 text-neutral-700" /> Live Zoom Trading Room (Locked)</li>
              </ul>
            </div>

            <button
              onClick={() => onOpenAuth('register')}
              className="mt-8 w-full py-3.5 rounded-xl bg-neutral-900 border border-neutral-700 hover:border-[#25F431] text-white font-bold text-sm transition-all"
            >
              Create Free Account Now
            </button>
          </div>

          {/* VIP Tier */}
          <div className="bg-[#0b160b]/90 border-2 border-[#25F431] rounded-3xl p-8 flex flex-col justify-between shadow-2xl shadow-[#25F431]/20 relative overflow-hidden backdrop-blur-md">
            
            <div className="absolute top-0 right-0 bg-[#25F431] text-black text-[10px] font-extrabold font-mono uppercase px-4 py-1.5 rounded-bl-xl tracking-wider">
              MOST POPULAR
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-mono font-bold text-[#25F431] uppercase tracking-wider bg-[#060906] px-3 py-1 rounded border border-[#25F431]/40">
                  VIP Live Class Pass
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-white font-serif">Ghost FX VIP Class</h3>
              <p className="text-xs text-neutral-300 mt-1">Full live class enrollment & mentorship cohort starting August 25th.</p>

              <div className="my-6">
                <span className="text-4xl font-extrabold font-mono text-[#25F431]">₦42,000</span>
                <span className="text-xs text-neutral-400 font-medium ml-2">42,000 Naira Registration Fee</span>
              </div>

              <ul className="space-y-3 text-xs text-neutral-200">
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>August 25th Live Class Access</strong></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>All 4 Live Modules & Class Recordings</strong></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>Downloadable SMC PDFs & Calculators</strong></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>Live Zoom Trading Room Access</strong></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>Prop Firm Challenge Blueprint</strong></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>1-on-1 Mentor Support Desk</strong></li>
                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#25F431]" /> <strong>Official Certificate of Completion</strong></li>
              </ul>
            </div>

            <button
              onClick={() => onOpenAuth('register')}
              className="mt-8 w-full py-3.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-sm hover:brightness-110 shadow-xl shadow-[#25F431]/30 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
            >
              Enroll & Pay 42,000 Naira <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Lifetime Course Notice Banner */}
        <div className="mt-12 bg-[#091109]/90 border border-[#25F431]/40 rounded-3xl p-6 sm:p-8 max-w-4xl mx-auto shadow-2xl backdrop-blur-md text-center space-y-3">
          <div className="inline-block px-3 py-1 rounded-full bg-[#25F431]/10 border border-[#25F431]/40 text-xs font-mono font-bold text-[#25F431] uppercase">
            ⏳ LIFETIME COURSE NOTICE
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-serif text-white">
            Lifetime Self-Paced Masterclass Course — <span className="text-[#25F431]">COMING SOON</span>
          </h3>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto leading-relaxed">
            Please note: There is no lifetime self-paced course package available yet — it is currently in development and <strong>coming soon</strong>! The current <strong>42,000 Naira</strong> enrollment grants you full access to the upcoming <strong>August 25th VIP Live Class Cohort</strong> and all live session resources.
          </p>
        </div>

      </div>
    </section>
  );
};
