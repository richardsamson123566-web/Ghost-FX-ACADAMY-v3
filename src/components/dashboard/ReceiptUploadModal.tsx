import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

interface ReceiptUploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export const ReceiptUploadModal: React.FC<ReceiptUploadModalProps> = ({ onClose, onSuccess }) => {
  const { refreshUser } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type (PNG, JPG, JPEG, PDF)
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only PNG, JPG, JPEG, and PDF documents are accepted.');
      return;
    }

    // Validate size (Max 8MB)
    if (file.size > 8 * 1024 * 1024) {
      setError('File size exceeds the 8MB limit. Please compress or choose a smaller image/PDF.');
      return;
    }

    setSelectedFile(file);

    // Generate preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !filePreview) {
      setError('Please select a payment receipt file first.');
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(20);

    try {
      // Simulate progress bar animation
      const interval = setInterval(() => {
        setUploadProgress(prev => (prev < 80 ? prev + 20 : prev));
      }, 150);

      const res = await api.uploadReceipt({
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        fileSize: selectedFile.size,
        fileDataUrl: filePreview,
        amount: 42000,
      });

      clearInterval(interval);
      setUploadProgress(100);
      setSuccess(true);
      await refreshUser();
      setTimeout(() => {
        onSuccess();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Receipt upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#091109] border border-[#25F431]/40 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-2xl text-white">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-[#060906] border border-[#25F431]/30 text-neutral-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#060906] border border-[#25F431]/40 flex items-center justify-center text-[#25F431] mx-auto mb-3 shadow-lg shadow-[#25F431]/20">
            <Upload className="w-6 h-6 text-[#25F431]" />
          </div>
          <h3 className="text-xl font-bold font-serif text-white">Upload Payment Receipt</h3>
          <p className="text-xs text-neutral-300 mt-1">
            Upload your bank transfer proof for instant verification by the Admin Team.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="text-center py-8 space-y-3">
            <CheckCircle2 className="w-16 h-16 text-[#25F431] mx-auto animate-bounce" />
            <h4 className="text-lg font-bold text-white font-serif">Receipt Uploaded Successfully!</h4>
            <p className="text-xs text-neutral-300">
              Your status is now <strong className="text-[#25F431]">Pending Approval</strong>. Our admin team is reviewing your transfer.
            </p>
          </div>
        ) : (
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            
            {/* File Input Area */}
            <div className="border-2 border-dashed border-[#25F431]/30 hover:border-[#25F431] rounded-2xl p-6 text-center bg-[#060906] relative cursor-pointer transition-colors">
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg, application/pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />

              {filePreview ? (
                <div className="space-y-3">
                  {selectedFile?.type === 'application/pdf' ? (
                    <div className="p-4 bg-[#091109] rounded-xl border border-[#25F431]/30 flex items-center justify-center gap-3">
                      <FileText className="w-8 h-8 text-[#25F431]" />
                      <div className="text-left">
                        <p className="text-xs font-bold text-white truncate max-w-[200px]">{selectedFile.name}</p>
                        <p className="text-[10px] text-neutral-400">{(selectedFile.size / 1024).toFixed(1)} KB (PDF)</p>
                      </div>
                    </div>
                  ) : (
                    <div className="max-h-40 overflow-hidden rounded-xl border border-[#25F431]/30">
                      <img src={filePreview} alt="Receipt Preview" className="w-full h-full object-contain mx-auto max-h-40" />
                    </div>
                  )}
                  <p className="text-[11px] text-[#25F431] font-semibold">Click to change selected file</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <ImageIcon className="w-8 h-8 text-neutral-400 mx-auto" />
                  <p className="text-xs font-semibold text-neutral-300">
                    Drag and drop your receipt or <span className="text-[#25F431]">browse files</span>
                  </p>
                  <p className="text-[10px] text-neutral-400">
                    Supports PNG, JPG, JPEG, or PDF (Max 8MB)
                  </p>
                </div>
              )}
            </div>

            {/* Progress Bar */}
            {uploading && (
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-mono text-neutral-300">
                  <span>Uploading to Secure Vault...</span>
                  <span className="text-[#25F431]">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-[#060906] rounded-full overflow-hidden border border-[#25F431]/30">
                  <div
                    className="h-full bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] transition-all duration-200"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Verifying Document...
                </>
              ) : (
                'Submit Receipt For Approval'
              )}
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
