import React, { useState } from 'react';
import { BookOpen, Lock, Play, FileText, CheckCircle2, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';

interface CurriculumSectionProps {
  onOpenAuth: (view: 'login' | 'register') => void;
}

export const CurriculumSection: React.FC<CurriculumSectionProps> = ({ onOpenAuth }) => {
  const [openModule, setOpenModule] = useState<number | null>(0);
  const [activePreviewVideo, setActivePreviewVideo] = useState<string | null>(null);

  const modules = [
    {
      title: 'Module 1: Foundations of Institutional Order Flow',
      description: 'Understanding market structure shifts, CHOCH vs BOS, and how market makers engineer retail stop losses.',
      lessonsCount: 3,
      duration: '1h 03m',
      lessons: [
        { id: '1.1', title: 'Why Retail Traders Fail & How Institutions Control Price', duration: '18:45', freePreview: true, videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4' },
        { id: '1.2', title: 'Mapping High-Timeframe Market Structure & Trend Shifts', duration: '24:10', freePreview: false },
        { id: '1.3', title: 'Premium vs Discount Pricing Arrays', duration: '21:00', freePreview: false },
      ]
    },
    {
      title: 'Module 2: Liquidity Engineering & Order Blocks',
      description: 'Identifying valid order blocks, breaker blocks, fair value gaps (FVG), and liquidity voids.',
      lessonsCount: 3,
      duration: '1h 27m',
      lessons: [
        { id: '2.1', title: 'Identifying Valid Order Blocks & Breaker Blocks', duration: '31:20', freePreview: false },
        { id: '2.2', title: 'Fair Value Gaps (FVG) & Imbalance Inefficiencies', duration: '26:45', freePreview: false },
        { id: '2.3', title: 'Asian Range Sweeps & Session Liquidity Timing', duration: '29:15', freePreview: false },
      ]
    },
    {
      title: 'Module 3: Precision Entry Models & Risk Architecture',
      description: 'Lowering risk with 1m/5m entry blueprints, position size algorithms, and trailing stops.',
      lessonsCount: 3,
      duration: '1h 18m',
      lessons: [
        { id: '3.1', title: 'The 1-Minute & 5-Minute Entry Model Blueprint', duration: '35:50', freePreview: false },
        { id: '3.2', title: 'Position Sizing & Drawdown Control Algorithm', duration: '22:30', freePreview: false },
        { id: '3.3', title: 'Managing Partial Profits & Trailing Stops', duration: '20:15', freePreview: false },
      ]
    },
    {
      title: 'Module 4: Funded Account Mastery & Psychology',
      description: 'Rules for passing FTMO, Surge, MFF challenges and maintaining $500 - $1,000 funded status.',
      lessonsCount: 3,
      duration: '1h 31m',
      lessons: [
        { id: '4.1', title: 'Prop Firm Challenge Rules & Survival Strategy', duration: '28:10', freePreview: false },
        { id: '4.2', title: 'Mastering Trading Psychology & Eliminating FOMO', duration: '25:40', freePreview: false },
        { id: '4.3', title: 'Ghost FX Capstone Trading Plan Finalization', duration: '38:00', freePreview: false },
      ]
    },
  ];

  return (
    <section className="py-20 text-white border-t border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-amber-400 uppercase tracking-[0.2em] font-mono block mb-2">
            INSTITUTIONAL CURRICULUM
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Master Every Stage of <br />
            <span className="bg-gradient-to-r from-amber-200 via-emerald-300 to-emerald-400 bg-clip-text text-transparent">
              Institutional Order Flow
            </span>
          </h2>
          <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
            <strong className="font-semibold text-white">Ghost FX Academy</strong> official live classes start <strong className="text-amber-300 font-bold">August 25th</strong>. Includes 4 Comprehensive Modules, 12 Video Masterclasses, Downloadable PDFs, and Live Class Archives.
          </p>
        </div>

        {/* Video Preview Modal */}
        {activePreviewVideo && (
          <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[#0E1526] border border-slate-700 rounded-2xl max-w-3xl w-full p-5 relative shadow-2xl">
              <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-emerald-400 font-mono uppercase">
                  FREE PREVIEW LESSON 1.1
                </span>
                <button
                  onClick={() => setActivePreviewVideo(null)}
                  className="text-slate-400 hover:text-white text-xs font-bold px-2.5 py-1 bg-slate-800 rounded-lg"
                >
                  Close ✕
                </button>
              </div>
              <div className="aspect-video bg-black rounded-xl overflow-hidden border border-slate-800">
                <video
                  src={activePreviewVideo}
                  controls
                  autoPlay
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Unlock the rest of Module 1, 2, 3, and 4 by registering your free student account or upgrading to VIP status.
              </p>
            </div>
          </div>
        )}

        {/* Module Accordions */}
        <div className="max-w-4xl mx-auto space-y-4">
          {modules.map((mod, idx) => {
            const isOpen = openModule === idx;
            return (
              <div
                key={idx}
                className="bg-[#121A2D]/90 border border-slate-800/80 rounded-2xl overflow-hidden transition-colors backdrop-blur-md shadow-xl"
              >
                <button
                  onClick={() => setOpenModule(isOpen ? null : idx)}
                  className="w-full text-left p-6 flex items-center justify-between hover:bg-slate-800/50 transition-colors"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-amber-400 font-bold uppercase tracking-wider block">
                      Module {idx + 1}
                    </span>
                    <h3 className="text-lg font-bold text-white font-serif">{mod.title}</h3>
                    <p className="text-xs text-slate-300">{mod.description}</p>
                  </div>

                  <div className="flex items-center space-x-4 shrink-0">
                    <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                      {mod.lessonsCount} Lessons • {mod.duration}
                    </span>
                    <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-emerald-400">
                      {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-2 border-t border-slate-800 bg-slate-900/60 space-y-3">
                    {mod.lessons.map((lesson) => (
                      <div
                        key={lesson.id}
                        className="flex items-center justify-between p-3.5 rounded-xl bg-[#0E1526] border border-slate-800 text-xs hover:border-emerald-500/40 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          {lesson.freePreview ? (
                            <button
                              onClick={() => setActivePreviewVideo(lesson.videoUrl || '')}
                              className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/40 transition-colors"
                            >
                              <Play className="w-4 h-4 fill-emerald-400" />
                            </button>
                          ) : (
                            <div className="p-2 rounded-lg bg-slate-800 text-slate-500">
                              <Lock className="w-4 h-4" />
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-white block">{lesson.title}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{lesson.duration}</span>
                          </div>
                        </div>

                        <div>
                          {lesson.freePreview ? (
                            <button
                              onClick={() => setActivePreviewVideo(lesson.videoUrl || '')}
                              className="px-3 py-1 rounded-md bg-emerald-500 text-slate-950 font-bold text-[11px] hover:brightness-110"
                            >
                              Free Preview
                            </button>
                          ) : (
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-1 rounded-md border border-slate-700">
                              VIP Required
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Enrollment Banner */}
        <div className="mt-12 text-center bg-[#121A2D]/90 border border-emerald-500/30 rounded-3xl p-8 max-w-4xl mx-auto shadow-2xl backdrop-blur-md space-y-3">
          <h3 className="text-xl font-bold text-white font-serif">
            Ready to Unlock the Full Institutional Video Series?
          </h3>
          <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
            Register your free account today to access the student portal. Complete manual bank transfer (45,000 Naira) verification to unlock access to the upcoming August 25th live masterclass cohort.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onOpenAuth('register')}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 text-white font-bold text-sm hover:brightness-110 shadow-xl shadow-emerald-950/50"
            >
              Register Student Portal Free
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
