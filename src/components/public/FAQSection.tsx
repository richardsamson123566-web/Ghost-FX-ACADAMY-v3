import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';

export const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'How do I register and start learning?',
      answer: 'Registration is 100% free! Simply click "Join Academy Free" on our homepage, fill out your basic details (First Name, Last Name, Email, Country, Password), and you will be automatically logged into your Student Dashboard.',
    },
    {
      question: 'How does the Manual Bank Payment work?',
      answer: 'After creating your free student account, navigate to the Payment section on your dashboard. You will see our official OPay bank details (Account Name: Isreal Emmanuel, Account Number: 8087423429). Once you make the 42,000 Naira bank transfer, upload your transfer receipt on the page. Our admin team will verify it and upgrade your account to full VIP status!',
    },
    {
      question: 'How fast is my payment receipt approved?',
      answer: 'Our admin verification team operates around the clock. Most payment receipts are verified and approved within 15 to 45 minutes of upload. Once approved, you will receive an instant dashboard notification and full VIP live class access will be unlocked.',
    },
    {
      question: 'Can Ghost FX Academy help me pass prop firm challenges?',
      answer: 'Yes! Our curriculum is specifically dedicated to passing $50,000 to $300,000 prop firm challenges (such as FTMO, Funding Pips, and Surge Trader). You will learn drawdown algorithms and position sizing rules designed to pass Phase 1 and 2 safely.',
    },
    {
      question: 'What format are the lessons provided in?',
      answer: 'Our VIP membership includes high-definition video masterclasses, downloadable PDF cheat sheets, position size calculators, assignment logs, and weekly live Zoom trading sessions with lead mentors starting August 25th.',
    },
    {
      question: 'Is this a one-time fee or a monthly subscription?',
      answer: 'The Ghost FX VIP Live Class Cohort fee is 42,000 Naira. There are no recurring monthly charges or hidden subscription fees.',
    }
  ];

  return (
    <section className="py-20 text-white border-t border-neutral-900/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-[#25F431] uppercase tracking-[0.2em] font-mono block mb-2">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight">
            Everything You Need To Know
          </h2>
          <p className="mt-4 text-neutral-300 text-sm leading-relaxed">
            Have questions about registration, manual payment, or course access? We have answers.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-[#091109]/85 border border-[#25F431]/25 rounded-2xl overflow-hidden transition-all duration-200 hover:border-[#25F431]/60 backdrop-blur-md shadow-xl"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full text-left p-6 flex items-center justify-between gap-4 font-serif font-bold text-base text-white hover:text-[#25F431] transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-[#25F431] shrink-0" />
                    {faq.question}
                  </span>
                  <div className="p-1.5 rounded-lg bg-[#060906] border border-[#25F431]/30 text-[#25F431] shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 pt-1 text-xs text-neutral-300 leading-relaxed border-t border-[#25F431]/20 bg-[#060906]/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
