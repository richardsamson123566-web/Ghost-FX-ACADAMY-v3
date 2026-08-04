import React from 'react';
import { Award, Shield, CheckCircle2, Download, Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const CertificateView: React.FC = () => {
  const { user } = useAuth();
  const dateStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 text-white py-4">
      <div className="flex justify-between items-center bg-[#091109]/90 border border-[#25F431]/40 p-4 rounded-2xl backdrop-blur-md">
        <div>
          <h3 className="text-base font-bold font-serif text-white">Official Certificate of Completion</h3>
          <p className="text-xs text-neutral-300">Granted to verified Ghost FX VIP Masterclass Graduates</p>
        </div>
        <button
          onClick={handlePrint}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs flex items-center gap-2 hover:brightness-110 shadow-lg shadow-[#25F431]/20"
        >
          <Printer className="w-4 h-4" /> Print / Save Certificate PDF
        </button>
      </div>

      {/* Certificate Frame */}
      <div className="bg-[#060906] border-4 border-[#25F431] p-8 sm:p-12 rounded-3xl shadow-2xl relative overflow-hidden text-center space-y-6 print:border-2 print:p-6">
        
        {/* Background Watermark Crest */}
        <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
          <Shield className="w-[400px] h-[400px] text-[#25F431]" />
        </div>

        {/* Certificate Header */}
        <div className="space-y-2 relative z-10">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#25F431] via-[#24EE31] to-[#23ED30] p-[2px] mx-auto mb-2 shadow-xl shadow-[#25F431]/30">
            <div className="w-full h-full bg-[#060906] rounded-full flex items-center justify-center">
              <Award className="w-8 h-8 text-[#25F431]" />
            </div>
          </div>
          <span className="text-xs font-mono text-[#25F431] font-bold uppercase tracking-[0.3em] block">
            GHOST FX ACADEMY GLOBAL
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-serif text-white uppercase tracking-wider">
            Certificate of Completion
          </h1>
          <p className="text-xs text-neutral-300 italic font-serif">This certifies that</p>
        </div>

        {/* Student Name */}
        <div className="py-2 border-b-2 border-[#25F431]/50 max-w-lg mx-auto relative z-10">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#25F431] font-serif tracking-wide">
            {user?.firstName} {user?.lastName}
          </h2>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl mx-auto leading-relaxed relative z-10">
          has successfully completed the comprehensive <strong className="text-white">Ghost FX Institutional SMC & Order Flow Masterclass</strong> curriculum, demonstrating institutional proficiency in market structure shifts, order block engineering, and risk architecture.
        </p>

        {/* Signatures & Seal Footer */}
        <div className="grid grid-cols-2 gap-8 pt-8 border-t border-[#25F431]/20 max-w-xl mx-auto text-xs relative z-10">
          <div>
            <div className="font-serif italic text-[#25F431] text-base font-bold pb-1 border-b border-[#25F431]/30">
              Ghost FX Founder
            </div>
            <span className="text-[10px] text-neutral-400 font-mono uppercase block mt-1">Lead Institutional Mentor</span>
          </div>
          <div>
            <div className="font-mono text-white text-xs font-bold pb-1 border-b border-[#25F431]/30">
              {dateStr}
            </div>
            <span className="text-[10px] text-neutral-400 font-mono uppercase block mt-1">Date of Issuance</span>
          </div>
        </div>

        <div className="text-[10px] font-mono text-neutral-400 pt-2 relative z-10">
          VERIFICATION ID: GHOST-FX-CERT-{user?.id?.toUpperCase() || 'GRADUATE'}
        </div>

      </div>
    </div>
  );
};
