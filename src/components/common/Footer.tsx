import React from 'react';
import { CheckCircle2, Globe, Mail, Phone } from 'lucide-react';
import ghostFxLogo from '../../assets/images/ghostfx_logo_1785809242356.jpg';

interface FooterProps {
  onNavigate: (view: string) => void;
  onOpenModal: (modal: 'terms' | 'privacy' | 'about') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenModal }) => {
  return (
    <footer className="bg-[#040604]/95 border-t border-[#25F431]/20 text-neutral-400 pt-16 pb-12 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-neutral-900">
          
          {/* Brand Col */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-3">
              <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-br from-[#25F431] via-[#24EE31] to-[#23ED30] shadow-md shadow-[#25F431]/20 overflow-hidden">
                <img
                  src={ghostFxLogo}
                  alt="Ghost FX Academy Logo"
                  className="w-full h-full object-cover rounded-full"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <span className="text-xl font-extrabold text-white font-serif tracking-wider uppercase">Ghost FX</span>
                <span className="block text-[10px] tracking-[0.25em] text-[#25F431] uppercase font-mono font-bold">Academy</span>
              </div>
            </div>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Premier institutional trading academy empowering retail traders with Smart Money Concepts, Order Flow dynamics, and funded account mastery.
            </p>
            <div className="flex items-center space-x-2 text-xs text-[#25F431]">
              <CheckCircle2 className="w-4 h-4 text-[#25F431]" />
              <span className="font-medium">Verified Institutional Curriculum</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 font-mono text-[#25F431]">
              Academy Portal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onNavigate('courses')} className="hover:text-[#25F431] transition-colors">
                  Course Curriculum
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('results')} className="hover:text-[#25F431] transition-colors">
                  Student Trading Proof
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('pricing')} className="hover:text-[#25F431] transition-colors">
                  VIP Membership Pricing
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faq')} className="hover:text-[#25F431] transition-colors">
                  Frequently Asked Questions
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-[#25F431] transition-colors">
                  Student Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Legal & Company */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 font-mono text-[#25F431]">
              Institutional Policies
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => onOpenModal('about')} className="hover:text-[#25F431] transition-colors">
                  About Ghost FX Academy
                </button>
              </li>
              <li>
                <button onClick={() => onOpenModal('terms')} className="hover:text-[#25F431] transition-colors">
                  Terms & Conditions
                </button>
              </li>
              <li>
                <button onClick={() => onOpenModal('privacy')} className="hover:text-[#25F431] transition-colors">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-[#25F431] transition-colors">
                  Contact Support Desk
                </button>
              </li>
            </ul>
          </div>

          {/* Institutional Contact */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider mb-4 font-mono text-[#25F431]">
              Global Headquarters
            </h4>
            <div className="space-y-3 text-xs">
              <div className="flex items-start space-x-2">
                <Globe className="w-4 h-4 text-[#25F431] mt-0.5 shrink-0" />
                <span>Financial District, London EC2V 6DN, UK</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-[#25F431] shrink-0" />
                <span>support@ghostfxacademy.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-[#25F431] shrink-0" />
                <span>+1 (800) 555-GHOST</span>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <span className="p-1.5 rounded bg-neutral-900 border border-[#25F431]/20 text-[10px] text-neutral-300 font-mono">
                  SSL 256-BIT ENCRYPTED
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Disclaimer & Copyright */}
        <div className="mt-8 pt-8 text-[11px] text-neutral-500 space-y-4 text-center md:text-left">
          <p className="leading-relaxed">
            <strong className="text-neutral-400">Risk Disclosure:</strong> Trading foreign exchange, futures, and leveraged commodities involves substantial risk of loss and is not suitable for all investors. Past performance of student trade logs or prop firm achievements is not indicative of future results. Ghost FX Academy is an educational institution providing market analysis methodologies and trading software templates.
          </p>
          <div className="flex flex-col md:flex-row items-center justify-between text-neutral-500 border-t border-neutral-900/60 pt-4">
            <p>© {new Date().getFullYear()} Ghost FX Academy Ltd. All Rights Reserved.</p>
            <p className="text-[10px] text-[#25F431]/80 font-mono mt-2 md:mt-0">
              CYBER MATRIX GHOST FX PLATFORM v3.2
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

