import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

export const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill out all required fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Send ticket or inquiry
      await api.submitSupportTicket({
        subject: `[Public Inquiry] ${formData.subject || 'General Question'}`,
        message: `From: ${formData.name} (${formData.email})\n\n${formData.message}`
      }).catch(() => {}); // catch silently if guest

      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      setError(err.message || 'Failed to submit message.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 text-white border-t border-neutral-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Left Info */}
          <div className="space-y-6">
            <span className="text-xs font-bold text-[#25F431] uppercase tracking-[0.2em] font-mono block">
              GHOST FX SUPPORT DESK
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold font-serif tracking-tight leading-tight">
              Get In Touch With <br />
              <span className="bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] bg-clip-text text-transparent">
                Our Institutional Mentors
              </span>
            </h2>
            <p className="text-neutral-300 text-sm leading-relaxed">
              Have questions about payment verification, custom prop firm guidance, or enrollment details? Send us a direct ticket and our team will respond within 24 hours.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-center space-x-4 p-4 rounded-xl bg-[#091109]/85 border border-[#25F431]/30 backdrop-blur-md">
                <div className="p-3 rounded-lg bg-[#060906] text-[#25F431] border border-[#25F431]/40">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase text-neutral-400">Direct Email</h4>
                  <p className="text-sm font-bold text-white">support@ghostfxacademy.com</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-4 rounded-xl bg-[#091109]/85 border border-[#25F431]/30 backdrop-blur-md">
                <div className="p-3 rounded-lg bg-[#060906] text-[#25F431] border border-[#25F431]/40">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase text-neutral-400">Global Hotline</h4>
                  <p className="text-sm font-bold text-white">+1 (800) 555-GHOST</p>
                </div>
              </div>

              <div className="flex items-center space-x-4 p-4 rounded-xl bg-[#091109]/85 border border-[#25F431]/30 backdrop-blur-md">
                <div className="p-3 rounded-lg bg-[#060906] text-[#25F431] border border-[#25F431]/40">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-mono uppercase text-neutral-400">Headquarters</h4>
                  <p className="text-sm font-bold text-white">Financial District, London EC2V 6DN, UK</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="bg-[#091109]/90 border border-[#25F431]/40 rounded-3xl p-8 shadow-2xl backdrop-blur-md relative">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 bg-[#25F431]/20 text-[#25F431] rounded-full flex items-center justify-center mx-auto border border-[#25F431]/40">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white font-serif">Message Dispatched!</h3>
                <p className="text-xs text-neutral-300 max-w-sm mx-auto">
                  Thank you for reaching out to Ghost FX Academy. A senior institutional advisor will review your inquiry and email you shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2 rounded-lg bg-neutral-900 border border-[#25F431]/40 text-xs text-white hover:border-[#25F431]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-xl font-bold text-white font-serif mb-2">Send Us A Direct Message</h3>

                {error && (
                  <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-red-300 text-xs">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">Your Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Marcus Vance"
                      className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">Email Address *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. marcus@example.com"
                      className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="e.g. Bank Transfer Verification / Course Inquiry"
                    className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-400 uppercase mb-1">Message *</label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Type your message here..."
                    className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-sm hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  {loading ? 'Transmitting...' : 'Send Message'} <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </section>
  );
};
