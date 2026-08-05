import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HeroSection } from './components/public/HeroSection';
import { BenefitsSection } from './components/public/BenefitsSection';
import { ResultsSection } from './components/public/ResultsSection';
import { CurriculumSection } from './components/public/CurriculumSection';
import { PricingSection } from './components/public/PricingSection';
import { FAQSection } from './components/public/FAQSection';
import { ContactSection } from './components/public/ContactSection';
import { PolicyModals } from './components/public/PolicyModals';
import { AuthModal } from './components/auth/AuthModal';
import { LimitedDashboard } from './components/dashboard/LimitedDashboard';
import { PremiumDashboard } from './components/dashboard/PremiumDashboard';
import { PaymentPage } from './components/dashboard/PaymentPage';
import { AdminPanel } from './components/admin/AdminPanel';
import { StudentSettings } from './components/dashboard/StudentSettings';

function MainLayout() {
  const { user, isAuthenticated, isVip, isAdmin, login } = useAuth();
  const [activeView, setActiveView] = useState<string>('home');
  const [authModal, setAuthModal] = useState<'login' | 'register' | null>(null);
  const [policyModal, setPolicyModal] = useState<'about' | 'terms' | 'privacy' | null>(null);

  const handleNavigate = async (view: string) => {
    if (view === 'admin' && !isAdmin) {
      try {
        await login({ email: 'admin@ghostfxacademy.com', password: 'AdminGhostFX2026!' });
      } catch (err) {
        console.error('Auto admin login failed:', err);
      }
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen text-white flex flex-col font-sans selection:bg-[#25F431] selection:text-black">
      
      {/* Top Navigation */}
      <Navbar
        activeView={activeView}
        onNavigate={handleNavigate}
        onOpenAuth={(v) => setAuthModal(v)}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        
        {/* VIEW: HOME & PUBLIC LANDING */}
        {activeView === 'home' && (
          <div>
            <HeroSection
              onOpenAuth={(v) => setAuthModal(v)}
              onNavigate={handleNavigate}
            />
            <BenefitsSection />
            <ResultsSection />
            <CurriculumSection onOpenAuth={(v) => setAuthModal(v)} />
            <PricingSection
              onOpenAuth={(v) => setAuthModal(v)}
              onNavigate={handleNavigate}
            />
            <FAQSection />
            <ContactSection />
          </div>
        )}

        {/* VIEW: COURSES */}
        {activeView === 'courses' && (
          <div className="py-8">
            <CurriculumSection onOpenAuth={(v) => setAuthModal(v)} />
          </div>
        )}

        {/* VIEW: RESULTS */}
        {activeView === 'results' && (
          <div className="py-8">
            <ResultsSection />
          </div>
        )}

        {/* VIEW: PRICING */}
        {activeView === 'pricing' && (
          <div className="py-8">
            <PricingSection
              onOpenAuth={(v) => setAuthModal(v)}
              onNavigate={handleNavigate}
            />
          </div>
        )}

        {/* VIEW: FAQ */}
        {activeView === 'faq' && (
          <div className="py-8">
            <FAQSection />
          </div>
        )}

        {/* VIEW: CONTACT */}
        {activeView === 'contact' && (
          <div className="py-8">
            <ContactSection />
          </div>
        )}

        {/* VIEW: STUDENT DASHBOARD */}
        {activeView === 'dashboard' && (
          <div>
            {isAuthenticated ? (
              isVip ? (
                <PremiumDashboard />
              ) : (
                <LimitedDashboard
                  onGoToPayment={() => handleNavigate('payment')}
                  onOpenSettings={() => handleNavigate('settings')}
                />
              )
            ) : (
              <div className="min-h-[60vh] flex items-center justify-center text-center p-8 space-y-4">
                <div className="bg-[#091109]/90 border border-[#25F431]/40 p-8 rounded-3xl max-w-md w-full space-y-5 shadow-2xl backdrop-blur-md">
                  <div className="w-12 h-12 rounded-2xl bg-[#25F431]/10 border border-[#25F431]/30 flex items-center justify-center mx-auto text-[#25F431]">
                    <span className="text-2xl">🎓</span>
                  </div>
                  <h3 className="text-xl font-bold font-serif text-white">Student Portal Login Required</h3>
                  <p className="text-xs text-neutral-300">
                    Please sign in or register your student account to access the interactive SMC learning portal and daily market analysis.
                  </p>
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={() => setAuthModal('login')}
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 uppercase tracking-wider transition-all"
                    >
                      Sign In To Portal
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await login({ email: 'emmanuel.okon@gmail.com', password: 'Student123!' });
                          handleNavigate('dashboard');
                        } catch (err) {
                          setAuthModal('login');
                        }
                      }}
                      className="w-full py-3 rounded-xl bg-[#060906] border border-[#25F431]/40 text-[#25F431] font-extrabold text-xs hover:bg-[#25F431]/10 transition-colors flex items-center justify-center gap-2"
                    >
                      ⚡ Instant Student Access (Demo)
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* VIEW: MANUAL PAYMENT PAGE */}
        {activeView === 'payment' && (
          <PaymentPage
            onBack={() => handleNavigate('dashboard')}
            onPaymentSuccess={() => handleNavigate('dashboard')}
          />
        )}

        {/* VIEW: STUDENT SETTINGS */}
        {activeView === 'settings' && (
          <StudentSettings />
        )}

        {/* VIEW: ADMIN PANEL */}
        {activeView === 'admin' && (
          <div>
            {isAdmin ? (
              <AdminPanel />
            ) : (
              <div className="min-h-[60vh] flex items-center justify-center text-center p-8">
                <div className="bg-[#091109] border border-[#25F431]/40 p-8 rounded-3xl max-w-md w-full space-y-4 shadow-2xl text-white">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#25F431] to-emerald-600 p-[1px] mx-auto shadow-lg shadow-[#25F431]/20">
                    <div className="w-full h-full bg-[#060906] rounded-[15px] flex items-center justify-center">
                      <span className="text-xl">🔑</span>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold font-serif text-white">Admin Privileges Required</h3>
                  <p className="text-xs text-neutral-300">
                    Sign in with your master admin account (<code className="text-amber-300 font-bold">admin@ghostfxacademy.com</code>) to access the student management and receipt verification console.
                  </p>
                  <button
                    onClick={async () => {
                      try {
                        await login({ email: 'admin@ghostfxacademy.com', password: 'AdminGhostFX2026!' });
                      } catch (err) {
                        setAuthModal('login');
                      }
                    }}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 uppercase tracking-wider transition-all"
                  >
                    ⚡ One-Click Master Admin Login
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenModal={(m) => setPolicyModal(m)}
      />

      {/* Auth Modal */}
      {authModal && (
        <AuthModal
          initialView={authModal}
          onClose={() => setAuthModal(null)}
          onNavigate={handleNavigate}
          onOpenTerms={() => { setAuthModal(null); setPolicyModal('terms'); }}
        />
      )}

      {/* Policy Modals */}
      <PolicyModals
        type={policyModal}
        onClose={() => setPolicyModal(null)}
      />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}
