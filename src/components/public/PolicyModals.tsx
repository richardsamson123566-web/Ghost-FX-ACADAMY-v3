import React from 'react';
import { X, Shield, CheckCircle2 } from 'lucide-react';

interface PolicyModalProps {
  type: 'about' | 'terms' | 'privacy' | null;
  onClose: () => void;
}

export const PolicyModals: React.FC<PolicyModalProps> = ({ type, onClose }) => {
  if (!type) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121216] border border-[#d4af37]/40 rounded-2xl max-w-2xl w-full p-6 sm:p-8 relative shadow-2xl text-white my-8 max-h-[85vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-neutral-800 mb-6 sticky top-0 bg-[#121216] z-10 pt-1">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-[#ffd700]" />
            <h3 className="text-lg font-bold font-serif uppercase tracking-wider text-white">
              {type === 'about' && 'About Ghost FX Academy'}
              {type === 'terms' && 'Terms & Conditions of Enrollment'}
              {type === 'privacy' && 'Privacy Policy & Data Security'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* About Modal */}
        {type === 'about' && (
          <div className="space-y-4 text-xs text-neutral-300 leading-relaxed">
            <p>
              <strong className="text-white">Ghost FX Academy</strong> is an elite global trading institution dedicated to transitioning retail traders into disciplined, institutional order-flow specialists.
            </p>
            <p>
              Founded by former central bank analysts and quantitative trading mentors, our curriculum bypasses lagged indicators and retail traps, teaching pure Smart Money Concepts (SMC), Liquidity Engineering, Order Block Validation, and Algorithmic Risk Management.
            </p>
            <h4 className="text-sm font-bold text-[#ffd700] pt-2">Our Core Pillars:</h4>
            <ul className="space-y-2">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#ffd700]" /> Precision Market Structure Analysis</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#ffd700]" /> $50k - $300k Prop Firm Challenge Passing Rules</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#ffd700]" /> Live Zoom Execution & London/NY Session Analysis</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#ffd700]" /> Manual Bank Verification & Direct Student Support Desk</li>
            </ul>
          </div>
        )}

        {/* Terms Modal */}
        {type === 'terms' && (
          <div className="space-y-4 text-xs text-neutral-300 leading-relaxed">
            <p>
              By registering an account with Ghost FX Academy or uploading a manual bank payment receipt, you agree to the following terms:
            </p>
            <h4 className="text-xs font-bold text-[#ffd700] uppercase font-mono">1. Educational Purpose Only</h4>
            <p>All materials, video lessons, PDFs, and live class discussions are provided exclusively for educational and informational purposes. Ghost FX Academy is not a financial advisor or registered broker.</p>
            
            <h4 className="text-xs font-bold text-[#ffd700] uppercase font-mono">2. Manual Payment & Verification</h4>
            <p>Enrollment in VIP Masterclass requires manual bank transfer verification. Students must upload a clear, legible receipt (PNG, JPG, or PDF). Falsified or tampered receipts will lead to immediate account termination without refund.</p>

            <h4 className="text-xs font-bold text-[#ffd700] uppercase font-mono">3. Intellectual Property</h4>
            <p>Course videos, strategy templates, and proprietary PDF guides remain the sole intellectual property of Ghost FX Academy. Redistribution or unauthorized recording is strictly prohibited.</p>
          </div>
        )}

        {/* Privacy Modal */}
        {type === 'privacy' && (
          <div className="space-y-4 text-xs text-neutral-300 leading-relaxed">
            <p>
              Your privacy and security are paramount at Ghost FX Academy.
            </p>
            <h4 className="text-xs font-bold text-[#ffd700] uppercase font-mono">1. Information Collection</h4>
            <p>We collect First Name, Last Name, Email, Phone Number, Country, and uploaded payment receipts strictly for account administration and payment verification.</p>

            <h4 className="text-xs font-bold text-[#ffd700] uppercase font-mono">2. Data Encryption</h4>
            <p>All credentials and sensitive files are transmitted over 256-bit SSL encrypted channels. Passwords are securely hashed using bcrypt.</p>

            <h4 className="text-xs font-bold text-[#ffd700] uppercase font-mono">3. Data Export & Deletion</h4>
            <p>Students retain full control over their data and may export a copy of their record or request account deletion anytime directly inside Student Settings.</p>
          </div>
        )}

        <div className="mt-8 pt-4 border-t border-neutral-800 text-right">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg bg-[#d4af37] text-black font-bold text-xs hover:brightness-110"
          >
            I Understand & Close
          </button>
        </div>

      </div>
    </div>
  );
};
