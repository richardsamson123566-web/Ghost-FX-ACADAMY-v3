import React, { useState, useEffect } from 'react';
import { Shield, Building, CreditCard, DollarSign, Clock, CheckCircle2, Copy, AlertCircle, Upload, ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { BankDetails } from '../../types';
import { ReceiptUploadModal } from './ReceiptUploadModal';

interface PaymentPageProps {
  onBack: () => void;
  onPaymentSuccess: () => void;
}

export const PaymentPage: React.FC<PaymentPageProps> = ({ onBack, onPaymentSuccess }) => {
  const [bank, setBank] = useState<BankDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);

  useEffect(() => {
    const fetchBank = async () => {
      try {
        const data = await api.getBankDetails();
        setBank(data);
      } catch (err) {
        console.error('Failed to load bank details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBank();
  }, []);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-[#25F431]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#25F431]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 text-white">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#25F431]/20">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-neutral-400 hover:text-[#25F431] text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
        <span className="text-xs font-mono text-[#25F431] bg-[#060906] border border-[#25F431]/40 px-3 py-1 rounded">
          MANUAL BANK TRANSFER PORTAL
        </span>
      </div>

      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
          VIP Masterclass Enrollment Payment
        </h1>
        <p className="text-xs text-neutral-300 max-w-lg mx-auto">
          Transfer the enrollment fee to our institutional bank account below and upload your receipt for verification.
        </p>
      </div>

      {/* Payment Instructions & Amount Card */}
      <div className="bg-[#091109]/90 border-2 border-[#25F431]/60 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden backdrop-blur-md">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#060906] p-4 rounded-2xl border border-[#25F431]/30">
          <div>
            <span className="text-[10px] font-mono text-neutral-400 uppercase block">Total Payable Amount</span>
            <span className="text-3xl font-extrabold text-[#25F431] font-mono">₦{(bank?.feeAmount || 45000).toLocaleString()} Naira</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#25F431] font-mono bg-[#091109] px-3 py-1.5 rounded border border-[#25F431]/30">
            <Clock className="w-4 h-4 text-[#25F431]" />
            <span>Complete within {bank?.deadlineHours || 48} Hours</span>
          </div>
        </div>

        {/* Bank Account Details Grid */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white uppercase font-serif tracking-wider text-[#25F431] flex items-center gap-2">
            <Building className="w-4 h-4" /> Institutional Bank Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {[
              { label: 'Bank Name', value: bank?.bankName || 'OPay', id: 'bank' },
              { label: 'Account Name', value: bank?.accountName || 'Isreal Emmanuel', id: 'accName' },
              { label: 'Account Number', value: bank?.accountNumber || '8087423429', id: 'accNum' },
              { label: 'Bank Code / Reference', value: bank?.swiftCode || 'OPAYNG', id: 'swift' },
            ].map((item) => (
              <div key={item.id} className="bg-[#060906] p-4 rounded-xl border border-[#25F431]/20 flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-neutral-400 font-mono uppercase block">{item.label}</span>
                  <span className="text-xs font-bold text-white font-mono">{item.value}</span>
                </div>
                <button
                  onClick={() => copyToClipboard(item.value, item.id)}
                  className="p-2 rounded-lg bg-[#091109] border border-[#25F431]/30 text-neutral-400 hover:text-[#25F431] transition-colors"
                  title="Copy"
                >
                  {copied === item.id ? <CheckCircle2 className="w-4 h-4 text-[#25F431]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            ))}

          </div>
        </div>

        {/* Instructions */}
        <div className="bg-[#060906]/80 p-4 rounded-2xl border border-[#25F431]/30 text-xs space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#25F431]" /> Payment Instructions
          </h4>
          <p className="text-neutral-300 leading-relaxed">
            {bank?.instructions}
          </p>
        </div>

        {/* Action Button */}
        <div className="pt-2 text-center">
          <button
            onClick={() => setShowUploadModal(true)}
            className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-sm hover:brightness-110 shadow-2xl shadow-[#25F431]/30 flex items-center justify-center gap-3 mx-auto transition-all transform hover:-translate-y-0.5"
          >
            <Upload className="w-5 h-5" />
            Upload Payment Receipt Now
          </button>
        </div>

      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <ReceiptUploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            setShowUploadModal(false);
            onPaymentSuccess();
          }}
        />
      )}

    </div>
  );
};
