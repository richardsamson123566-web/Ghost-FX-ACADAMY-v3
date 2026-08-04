import React from 'react';
import { CheckCircle2, Globe, Mail, Phone } from 'lucide-react';
import ghostFxLogo from '../../assets/images/ghostfx_logo_1785809242356.jpg';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenModal: (modal: 'terms' | 'privacy' | 'about') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenModal }) => {
  return (
    <footer className="bg-[#080C16] border-t border-slate-800/80 text-slate-400 pt-16 pb-12 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800/80">
          
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl p-[2px] bg-gradient-to-br from-amber-300 to-emerald-400 shadow-md shadow-amber-500/20 overflow-hidden ring-1 ring-amber-400/50">
                <img
                  src={ghostFxLogo}
                  alt="Ghost FX Academy Logo"
                  className="w-full h-full object-cover rounded-[10px] filter contrast-125 saturate-110"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-400 font-serif tracking-tight uppercase">GHOST FX</span>
                <span className="block text-[10px] tracking-[0.25em] text-emerald-300 uppercase font-mono font-bold">Institutional Academy</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Premier institutional trading academy empowering retail traders with Smart Money Concepts, Order Flow dynamics, and funded account mastery.
            </p>
            <div className="flex items-center space-x-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold">Verified Institutional Curriculum</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4 font-mono text-amber-300">
              Academy Portal
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-emerald-400 transition-colors">
                  Course Curriculum
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('results')} className="hover:text-emerald-400 transition-colors">
                  Student Trading Proof
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('pricing')} className="hover:text-emerald-400 transition-colors">
                  VIP Membership Pricing
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-emerald-400 transition-colors">
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-emerald-400 transition-colors">
                  Student Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-amber-300 text-amber-400/90 font-mono font-bold transition-colors flex items-center gap-1">
                  <span>🔑</span> Master Admin Console
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Company */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4 font-mono text-amber-300">
              Institutional Policies
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button onClick={() => onOpenModal('about')} className="hover:text-emerald-400 transition-colors">
                  About Ghost FX Academy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenModal('terms')} className="hover:text-emerald-400 transition-colors">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => onOpenModal('privacy')} className="hover:text-emerald-400 transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-emerald-400 transition-colors">
                  Contact Support Desk
                </button>
              </li>
            </ul>
          </div>

          {/* Institutional Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4 font-mono text-amber-300">
              Global Headquarters
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-2.5">
                <Globe className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span>Financial District, London EC2V 6DN, UK</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>support@ghostfxacademy.com</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+1 (800) 555-GHOST</span>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono">
                  SSL 256-BIT ENCRYPTED
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Disclaimer & Copyright */}
        <div className="mt-8 pt-8 text-[11px] text-slate-500 space-y-4 text-center md:text-left">
          <p className="leading-relaxed">
            <strong className="text-slate-400">Risk Disclosure:</strong> Trading foreign exchange, futures, and leveraged commodities involves substantial risk of loss and is not suitable for all investors. Past performance of student trade logs or prop firm achievements is not indicative of future results. Ghost FX Academy is an educational institution providing market analysis methodologies and trading software templates.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-between text-slate-500 border-t border-slate-900 pt-4">
            <p>© {new Date().getFullYear()} Ghost FX Academy Ltd. All Rights Reserved.</p>
            <p className="text-[10px] text-emerald-400/80 font-mono mt-2 md:mt-0">
              GHOST FX PRO EXECUTIVE PLATFORM v4.0
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

