import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Users, DollarSign, CheckCircle2, XCircle, Search, Eye, Megaphone, Building, RefreshCw, AlertCircle, Trash2, Edit3, Award, FileText, Download, BookOpen, Video, Plus, Upload, Key, Lock, Check } from 'lucide-react';
import { api } from '../../services/api';
import { PaymentReceipt, User, Announcement, Course, Lesson } from '../../types';

export const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'receipts' | 'students' | 'announcements' | 'bank' | 'courses'>('receipts');

  // Stats
  const [stats, setStats] = useState<any>(null);

  // Receipts
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);

  // Students & Password Management
  const [students, setStudents] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [passwordModalStudent, setPasswordModalStudent] = useState<User | null>(null);
  const [newStudentPassword, setNewStudentPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');

  // Course & Lesson Management
  const [coursesList, setCoursesList] = useState<Course[]>([]);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonForm, setLessonForm] = useState<Partial<Lesson>>({
    title: '',
    duration: '',
    videoUrl: '',
    description: '',
    isFreePreview: false,
  });
  const [newPdfName, setNewPdfName] = useState('');
  const [newPdfUrl, setNewPdfUrl] = useState('');
  const [pdfUploading, setPdfUploading] = useState(false);

  // Announcements Form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState('VIP Alert');
  const [annImportant, setAnnImportant] = useState(true);

  // Bank Form
  const [bankForm, setBankForm] = useState<any>({
    bankName: '',
    accountName: '',
    accountNumber: '',
    swiftCode: '',
    feeAmount: 42000,
    instructions: '',
  });

  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [statsRes, receiptsRes, studentsRes, bankRes, coursesRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminReceipts(),
        api.getAdminStudents(searchQuery),
        api.getBankDetails(),
        api.getCourses(),
      ]);

      setStats(statsRes);
      setReceipts(receiptsRes.receipts || []);
      setStudents(studentsRes.students || []);
      setBankForm(bankRes);
      setCoursesList(coursesRes.courses || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [searchQuery]);

  // Approve Receipt
  const handleApproveReceipt = async (receiptId: string) => {
    try {
      await api.approvePayment(receiptId);
      setMsg('Receipt approved! Student has been upgraded to VIP status.');
      setSelectedReceipt(null);
      fetchAllData();
    } catch (err: any) {
      setError(err.message || 'Approval failed.');
    }
  };

  // Reject Receipt
  const handleRejectReceipt = async (receiptId: string) => {
    if (!rejectReason.trim()) {
      alert('Please state a reason for rejecting the payment receipt.');
      return;
    }
    try {
      await api.rejectPayment(receiptId, rejectReason);
      setMsg('Receipt rejected and student notified.');
      setSelectedReceipt(null);
      setRejectReason('');
      setRejecting(false);
      fetchAllData();
    } catch (err: any) {
      setError(err.message || 'Rejection failed.');
    }
  };

  // Publish Announcement
  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;
    try {
      await api.createAnnouncement({
        title: annTitle,
        content: annContent,
        category: annCategory,
        isImportant: annImportant,
      });
      setMsg('Announcement published platform-wide!');
      setAnnTitle('');
      setAnnContent('');
    } catch (err: any) {
      setError(err.message || 'Failed to publish announcement.');
    }
  };

  // Update Bank Details
  // Course & Lesson Handlers
  const handleSelectLessonToEdit = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setLessonForm({
      title: lesson.title,
      duration: lesson.duration,
      videoUrl: lesson.videoUrl,
      description: lesson.description,
      isFreePreview: !!lesson.isFreePreview,
    });
    setMsg('');
    setError('');
  };

  const handleSaveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLesson) return;
    setMsg('');
    setError('');
    try {
      const res = await api.updateLesson(selectedLesson.id, lessonForm);
      setMsg(res.message || 'Lesson updated successfully!');
      // Refresh local list
      await fetchAllData();
      setSelectedLesson(prev => prev ? { ...prev, ...lessonForm } : null);
    } catch (err: any) {
      setError(err.message || 'Failed to update lesson');
    }
  };

  const handleAddPdfResource = async (name: string, url: string, size?: string) => {
    if (!selectedLesson) return;
    try {
      const res = await api.attachLessonResource(selectedLesson.id, { name, url, size: size || '1.5 MB' });
      setMsg(res.message || 'PDF Resource attached!');
      const updatedPdfs = [...(selectedLesson.pdfResources || []), { name, url, size: size || '1.5 MB' }];
      setSelectedLesson({ ...selectedLesson, pdfResources: updatedPdfs });
      setNewPdfName('');
      setNewPdfUrl('');
      await fetchAllData();
    } catch (err: any) {
      setError(err.message || 'Failed to attach PDF resource');
    }
  };

  const handlePdfFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedLesson) return;

    setPdfUploading(true);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      await handleAddPdfResource(file.name, dataUrl, sizeMb);
      setPdfUploading(false);
    };
    reader.onerror = () => {
      setError('Failed to read file.');
      setPdfUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePdfResource = async (indexToRemove: number) => {
    if (!selectedLesson || !selectedLesson.pdfResources) return;
    const updatedPdfs = selectedLesson.pdfResources.filter((_, idx) => idx !== indexToRemove);
    try {
      await api.updateLesson(selectedLesson.id, { pdfResources: updatedPdfs });
      setSelectedLesson({ ...selectedLesson, pdfResources: updatedPdfs });
      setMsg('Resource removed successfully.');
      await fetchAllData();
    } catch (err: any) {
      setError('Failed to remove resource.');
    }
  };

  // Admin Reset Student Password Handler
  const handleAdminChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordModalStudent || !newStudentPassword) return;
    setPasswordMsg('');
    setError('');
    try {
      const res = await api.adminResetStudentPassword(passwordModalStudent.id, newStudentPassword);
      setPasswordMsg(res.message || 'Password reset successfully!');
      setNewStudentPassword('');
      setTimeout(() => {
        setPasswordModalStudent(null);
        setPasswordMsg('');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Failed to update student password.');
    }
  };

  const handleUpdateBank = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateBankDetails(bankForm);
      setMsg('Institutional Bank Details updated successfully!');
    } catch (err: any) {
      setError(err.message || 'Bank update failed.');
    }
  };

  // Toggle VIP or Role
  const handleToggleVip = async (studentId: string, currentVip: boolean) => {
    try {
      await api.updateUserRoleOrStatus(studentId, {
        isVip: !currentVip,
        paymentStatus: !currentVip ? 'approved' : 'unpaid',
      });
      setMsg(`Student VIP status toggled to ${!currentVip ? 'ACTIVE VIP' : 'FREE'}.`);
      fetchAllData();
    } catch (err: any) {
      setError(err.message || 'Status update failed.');
    }
  };

  const handleExportStudentsCSV = () => {
    if (!students || students.length === 0) {
      setError('No student records to export.');
      return;
    }
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Country', 'VIP Status', 'Payment Status', 'Registration Date'];
    const rows = students.map(s => [
      `"${s.id}"`,
      `"${s.firstName}"`,
      `"${s.lastName}"`,
      `"${s.email}"`,
      `"${s.phone || ''}"`,
      `"${s.country || ''}"`,
      `"${s.isVip ? 'VIP' : 'Free'}"`,
      `"${s.paymentStatus}"`,
      `"${new Date(s.createdAt).toLocaleString()}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ghostfx_students_directory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setMsg('Student directory exported to CSV / Excel spreadsheet successfully!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-white">
      
      {/* Admin Top Header */}
      <div className="bg-gradient-to-r from-red-950/80 via-[#121216] to-[#121216] border border-red-500/40 rounded-3xl p-6 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950 border border-red-500/40 text-[10px] font-mono font-bold text-red-300 uppercase mb-2">
            <Shield className="w-3.5 h-3.5" /> GHOST FX ADMIN PANEL
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-serif text-white">
            Institutional Control Center
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Review manual bank receipts, approve VIP upgrades, manage students, and broadcast announcements.
          </p>
        </div>

        <button
          onClick={fetchAllData}
          className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 hover:text-white flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4 text-[#ffd700]" /> Refresh Real-time Data
        </button>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-950/80 border border-red-500/50 rounded-xl text-red-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Banner */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#091109]/85 border border-[#25F431]/30 p-4 rounded-2xl backdrop-blur-md">
            <span className="text-[10px] font-mono text-neutral-300 uppercase block">Total Students</span>
            <span className="text-2xl font-extrabold text-white font-mono">{stats.totalStudents}</span>
          </div>

          <div className="bg-[#091109]/85 border border-[#25F431]/40 p-4 rounded-2xl backdrop-blur-md">
            <span className="text-[10px] font-mono text-[#25F431] uppercase block font-bold">Pending Receipts</span>
            <span className="text-2xl font-extrabold text-[#25F431] font-mono">{stats.pendingReceipts}</span>
          </div>

          <div className="bg-[#091109]/85 border border-[#25F431]/40 p-4 rounded-2xl backdrop-blur-md">
            <span className="text-[10px] font-mono text-[#25F431] uppercase block font-bold">Total Revenue</span>
            <span className="text-2xl font-extrabold text-[#25F431] font-mono">₦{(stats.totalRevenue || 0).toLocaleString()}</span>
          </div>

          <div className="bg-[#091109]/85 border border-[#25F431]/30 p-4 rounded-2xl backdrop-blur-md">
            <span className="text-[10px] font-mono text-neutral-300 uppercase block">VIP Members</span>
            <span className="text-2xl font-extrabold text-white font-mono">{stats.vipCount}</span>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#25F431]/20 pb-2">
        {[
          { id: 'receipts', label: `Pending Receipts (${stats?.pendingReceipts || 0})`, icon: DollarSign },
          { id: 'students', label: 'Student Directory', icon: Users },
          { id: 'courses', label: 'Course & Resource Uploads', icon: BookOpen },
          { id: 'announcements', label: 'Broadcast Announcements', icon: Megaphone },
          { id: 'bank', label: 'Bank Details Config', icon: Building },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-[#25F431] text-black shadow-lg shadow-[#25F431]/20 font-extrabold'
                : 'bg-[#091109]/80 text-neutral-300 hover:text-white border border-[#25F431]/30 backdrop-blur-md'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PAYMENT RECEIPT REVIEW PANEL */}
      {activeTab === 'receipts' && (
        <div className="space-y-6">
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#25F431]" /> Student Payment Receipt Review
            </h2>

            {receipts.length === 0 ? (
              <p className="text-xs text-neutral-400 py-6 text-center">No payment receipts submitted yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#060906] text-neutral-300 font-mono text-[10px] uppercase">
                    <tr>
                      <th className="p-3">Student</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">File Name</th>
                      <th className="p-3">Submitted</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#25F431]/20">
                    {receipts.map((rcpt) => (
                      <tr key={rcpt.id} className="hover:bg-[#060906]/50">
                        <td className="p-3">
                          <span className="font-bold text-white block">{rcpt.userName}</span>
                          <span className="text-[10px] text-neutral-400">{rcpt.userEmail}</span>
                        </td>
                        <td className="p-3 font-mono font-bold text-[#25F431]">₦{rcpt.amount ? rcpt.amount.toLocaleString() : '42,000'} Naira</td>
                        <td className="p-3 text-neutral-300 max-w-[150px] truncate">{rcpt.fileName}</td>
                        <td className="p-3 font-mono text-[10px] text-neutral-400">
                          {new Date(rcpt.submittedAt).toLocaleString()}
                        </td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                            rcpt.status === 'approved' ? 'bg-[#25F431]/20 text-[#25F431] border border-[#25F431]/40' :
                            rcpt.status === 'rejected' ? 'bg-red-950 text-red-400 border border-red-500/30' :
                            'bg-amber-950 text-amber-400 border border-amber-500/30 animate-pulse'
                          }`}>
                            {rcpt.status}
                          </span>
                        </td>
                        <td className="p-3 text-right space-x-2">
                          <button
                            onClick={() => setSelectedReceipt(rcpt)}
                            className="px-3 py-1 rounded bg-[#25F431] text-black font-bold text-[11px] hover:brightness-110 shadow-sm shadow-[#25F431]/20"
                          >
                            Review Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Receipt Preview & Decision Dialog */}
          {selectedReceipt && (
            <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-[#091109] border border-[#25F431]/40 rounded-3xl max-w-2xl w-full p-6 relative shadow-2xl text-white space-y-4 max-h-[90vh] overflow-y-auto">
                
                <div className="flex justify-between items-center pb-3 border-b border-[#25F431]/20">
                  <h3 className="text-base font-bold font-serif text-[#25F431]">
                    Review Receipt: {selectedReceipt.userName}
                  </h3>
                  <button onClick={() => setSelectedReceipt(null)} className="text-neutral-400 hover:text-white text-xs font-bold">
                    Close ✕
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs bg-[#060906] p-3 rounded-xl border border-[#25F431]/30">
                  <div>
                    <span className="text-[10px] text-neutral-400 font-mono uppercase block">Student Email</span>
                    <span className="font-bold text-white">{selectedReceipt.userEmail}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-neutral-400 font-mono uppercase block">Submitted Amount</span>
                    <span className="font-bold text-[#25F431]">₦{selectedReceipt.amount ? selectedReceipt.amount.toLocaleString() : '42,000'} Naira</span>
                  </div>
                </div>

                {/* Receipt Preview Container */}
                <div className="border border-[#25F431]/30 rounded-xl bg-black p-2 max-h-72 overflow-y-auto flex items-center justify-center">
                  {selectedReceipt.fileType === 'application/pdf' ? (
                    <div className="text-center p-6 space-y-2">
                      <FileText className="w-12 h-12 text-[#25F431] mx-auto" />
                      <p className="text-xs font-bold text-white">{selectedReceipt.fileName}</p>
                      <a
                        href={selectedReceipt.fileDataUrl}
                        download={selectedReceipt.fileName}
                        className="inline-block px-3 py-1 rounded bg-[#060906] text-[#25F431] text-xs border border-[#25F431]/30"
                      >
                        Download PDF File
                      </a>
                    </div>
                  ) : (
                    <img
                      src={selectedReceipt.fileDataUrl}
                      alt="Payment Receipt"
                      className="max-h-64 object-contain mx-auto"
                    />
                  )}
                </div>

                {/* Rejection Reason Input if Rejection mode */}
                {rejecting && (
                  <div className="space-y-2 pt-2">
                    <label className="block text-xs font-mono text-red-400 uppercase">Reason for Rejection *</label>
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="e.g. Reference code does not match bank statement."
                      className="w-full bg-[#060906] border border-red-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-3 border-t border-[#25F431]/20">
                  {rejecting ? (
                    <>
                      <button
                        onClick={() => setRejecting(false)}
                        className="px-4 py-2 rounded-xl bg-[#060906] text-neutral-300 text-xs font-bold border border-[#25F431]/20"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleRejectReceipt(selectedReceipt.id)}
                        className="px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                      >
                        Confirm Rejection
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => setRejecting(true)}
                        className="px-4 py-2 rounded-xl bg-red-950 border border-red-500/40 text-red-300 text-xs font-bold hover:bg-red-900"
                      >
                        Reject Receipt
                      </button>
                      <button
                        onClick={() => handleApproveReceipt(selectedReceipt.id)}
                        className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
                      >
                        Approve Payment & Unlock VIP
                      </button>
                    </>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>
      )}

      {/* TAB 2: STUDENT DIRECTORY */}
      {activeTab === 'students' && (
        <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-[#25F431]" /> Registered Students Directory
            </h2>

            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handleExportStudentsCSV}
                className="px-3 py-2 rounded-xl bg-[#25F431]/20 hover:bg-[#25F431]/30 border border-[#25F431]/40 text-[#25F431] text-xs font-bold flex items-center gap-2 transition-all shadow-sm"
                title="Download CSV spreadsheet of all registered students"
              >
                <Download className="w-3.5 h-3.5" /> Export Excel / CSV Sheet
              </button>

              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search students..."
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#060906] text-neutral-300 font-mono text-[10px] uppercase">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Country</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Registered</th>
                  <th className="p-3">Manage Password</th>
                  <th className="p-3 text-right">VIP Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#25F431]/20">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-[#060906]/50">
                    <td className="p-3 font-bold text-white">{st.firstName} {st.lastName}</td>
                    <td className="p-3 text-neutral-300">{st.email}</td>
                    <td className="p-3 text-neutral-300">{st.country}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${
                        st.isVip ? 'bg-[#25F431]/20 text-[#25F431] border border-[#25F431]/40' : 'bg-[#060906] text-neutral-400 border border-neutral-800'
                      }`}>
                        {st.isVip ? 'VIP Member' : 'Free Member'}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-[10px] text-neutral-400">
                      {new Date(st.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => {
                          setPasswordModalStudent(st);
                          setNewStudentPassword('');
                          setPasswordMsg('');
                        }}
                        className="px-2.5 py-1 rounded-lg bg-[#25F431]/15 hover:bg-[#25F431]/30 border border-[#25F431]/30 text-[#25F431] text-[10px] font-bold font-mono flex items-center gap-1.5 transition-all"
                        title="Reset or change student password"
                      >
                        <Key className="w-3 h-3 text-[#25F431]" /> Change Password
                      </button>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleToggleVip(st.id, st.isVip)}
                        className={`px-3 py-1 rounded text-[10px] font-bold ${
                          st.isVip ? 'bg-red-950 text-red-300 border border-red-500/30' : 'bg-[#25F431] text-black shadow-sm shadow-[#25F431]/20'
                        }`}
                      >
                        {st.isVip ? 'Revoke VIP' : 'Grant VIP Access'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Student Password Reset Modal */}
          {passwordModalStudent && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#091109] border-2 border-[#25F431] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl shadow-[#25F431]/30 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-[#25F431]/20 pb-3">
                  <div className="flex items-center gap-2">
                    <Key className="w-5 h-5 text-[#25F431]" />
                    <h3 className="text-base font-bold text-white font-serif">Manage Student Password</h3>
                  </div>
                  <button
                    onClick={() => setPasswordModalStudent(null)}
                    className="text-neutral-400 hover:text-white text-lg font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="bg-[#060906] p-3 rounded-xl border border-[#25F431]/20 text-xs space-y-1">
                  <p className="text-neutral-300 font-semibold">Student: <span className="text-white font-bold">{passwordModalStudent.firstName} {passwordModalStudent.lastName}</span></p>
                  <p className="text-neutral-300 font-mono">Email: <span className="text-[#25F431] font-bold">{passwordModalStudent.email}</span></p>
                </div>

                {passwordMsg && (
                  <div className="p-3 bg-[#25F431]/20 border border-[#25F431] text-[#25F431] text-xs font-bold rounded-xl flex items-center gap-2">
                    <Check className="w-4 h-4 shrink-0" /> {passwordMsg}
                  </div>
                )}

                <form onSubmit={handleAdminChangePassword} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">
                      New Student Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={newStudentPassword}
                        onChange={(e) => setNewStudentPassword(e.target.value)}
                        placeholder="Enter new strong password (min 6 chars)"
                        className="w-full bg-[#060906] border border-[#25F431]/40 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431] font-mono"
                        required
                        minLength={6}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setPasswordModalStudent(null)}
                      className="px-4 py-2 rounded-xl bg-[#060906] border border-neutral-700 text-neutral-300 text-xs hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#25F431] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
                    >
                      Update Password Now
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BROADCAST ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <form onSubmit={handlePublishAnnouncement} className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
          <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#25F431]" /> Publish Broadcast Announcement
          </h2>

          <div>
            <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Announcement Title *</label>
            <input
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="e.g. Weekly NFP Order Flow & Liquidity Breakdown"
              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Category</label>
              <select
                value={annCategory}
                onChange={(e) => setAnnCategory(e.target.value)}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
              >
                <option value="VIP Alert">VIP Alert</option>
                <option value="Market Update">Market Update</option>
                <option value="Live Class">Live Class</option>
                <option value="System">System</option>
              </select>
            </div>

            <div className="flex items-center space-x-2 pt-6">
              <input
                type="checkbox"
                id="annImportant"
                checked={annImportant}
                onChange={(e) => setAnnImportant(e.target.checked)}
                className="rounded accent-[#25F431]"
              />
              <label htmlFor="annImportant" className="text-xs text-neutral-300">Mark as Important (High Priority)</label>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Content *</label>
            <textarea
              rows={4}
              value={annContent}
              onChange={(e) => setAnnContent(e.target.value)}
              placeholder="Type announcement broadcast body..."
              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#25F431]"
              required
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
          >
            Publish Announcement Now
          </button>
        </form>
      )}

      {/* TAB 4: BANK CONFIG */}
      {activeTab === 'bank' && (
        <form onSubmit={handleUpdateBank} className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
          <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
            <Building className="w-5 h-5 text-[#25F431]" /> Configure Institutional Bank Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Bank Name</label>
              <input
                type="text"
                value={bankForm.bankName}
                onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Account Name</label>
              <input
                type="text"
                value={bankForm.accountName}
                onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Account Number</label>
              <input
                type="text"
                value={bankForm.accountNumber}
                onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">SWIFT / BIC Code</label>
              <input
                type="text"
                value={bankForm.swiftCode}
                onChange={(e) => setBankForm({ ...bankForm, swiftCode: e.target.value })}
                className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Instructions for Students</label>
            <textarea
              rows={3}
              value={bankForm.instructions}
              onChange={(e) => setBankForm({ ...bankForm, instructions: e.target.value })}
              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#25F431]"
            />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
          >
            Save Bank Details
          </button>
        </form>
      )}

      {/* TAB 5: COURSE & LESSON RESOURCE MANAGER */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl backdrop-blur-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#25F431]/20 pb-4">
              <div>
                <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#25F431]" /> Institutional Curriculum & Lesson Resource Manager
                </h2>
                <p className="text-xs text-neutral-300 mt-1">
                  Upload lesson videos, attach PDF study guides, cheat sheets, or trading playbooks for your students.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Modules & Lessons Selector */}
              <div className="space-y-3 bg-[#060906] border border-[#25F431]/30 p-4 rounded-2xl max-h-[600px] overflow-y-auto">
                <span className="text-[10px] font-mono text-[#25F431] font-bold uppercase tracking-wider block">
                  Select a Lesson to Edit
                </span>

                {coursesList.length === 0 ? (
                  <div className="text-xs text-neutral-400 p-4 text-center">Loading courses...</div>
                ) : (
                  coursesList.map((course) => (
                    <div key={course.id} className="space-y-3">
                      <h4 className="text-xs font-bold text-white border-b border-[#25F431]/20 pb-1 font-serif">
                        {course.title}
                      </h4>
                      
                      {course.modules?.map((mod) => (
                        <div key={mod.id} className="space-y-1 pl-2">
                          <span className="text-[11px] font-mono text-neutral-300 block font-semibold">
                            {mod.title}
                          </span>
                          
                          <div className="space-y-1 pl-2">
                            {mod.lessons?.map((les) => {
                              const isSelected = selectedLesson?.id === les.id;
                              return (
                                <button
                                  key={les.id}
                                  onClick={() => handleSelectLessonToEdit(les)}
                                  className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-all ${
                                    isSelected
                                      ? 'bg-[#25F431]/20 border border-[#25F431] text-[#25F431] font-bold'
                                      : 'bg-[#091109] border border-[#25F431]/20 text-neutral-300 hover:text-white'
                                  }`}
                                >
                                  <div className="truncate pr-2">
                                    <span className="block truncate">{les.title}</span>
                                    <span className="text-[9px] text-neutral-400 font-mono">
                                      {les.pdfResources?.length || 0} PDFs • {les.duration}
                                    </span>
                                  </div>
                                  <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>

              {/* Right Column: Selected Lesson Editor & PDF Uploader */}
              <div className="lg:col-span-2 space-y-6">
                {selectedLesson ? (
                  <form onSubmit={handleSaveLesson} className="bg-[#060906] border border-[#25F431]/30 p-5 rounded-2xl space-y-5">
                    
                    <div className="flex items-center justify-between border-b border-[#25F431]/20 pb-3">
                      <div>
                        <span className="text-[10px] font-mono text-[#25F431] font-bold uppercase">
                          Editing Lesson ID: {selectedLesson.id}
                        </span>
                        <h3 className="text-base font-bold text-white font-serif">{selectedLesson.title}</h3>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-[#25F431]/20 border border-[#25F431] text-[#25F431] font-mono font-bold">
                        {selectedLesson.duration}
                      </span>
                    </div>

                    {/* Lesson Meta Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">
                          Lesson Title
                        </label>
                        <input
                          type="text"
                          value={lessonForm.title || ''}
                          onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                          className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">
                          Duration (e.g. 24:15)
                        </label>
                        <input
                          type="text"
                          value={lessonForm.duration || ''}
                          onChange={(e) => setLessonForm({ ...lessonForm, duration: e.target.value })}
                          className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                          required
                        />
                      </div>
                    </div>

                    {/* Video URL or MP4 upload */}
                    <div>
                      <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1 flex items-center justify-between">
                        <span>Video Stream URL (MP4 / YouTube / Vimeo / CDN)</span>
                        <span className="text-[10px] text-[#25F431] font-mono">Supported Format: MP4, WebM, HLS</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={lessonForm.videoUrl || ''}
                          onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                          placeholder="https://example.com/videos/lesson.mp4"
                          className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">
                        Lesson Overview / Key Concepts
                      </label>
                      <textarea
                        rows={3}
                        value={lessonForm.description || ''}
                        onChange={(e) => setLessonForm({ ...lessonForm, description: e.target.value })}
                        className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#25F431]"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="isFreePreview"
                        checked={lessonForm.isFreePreview || false}
                        onChange={(e) => setLessonForm({ ...lessonForm, isFreePreview: e.target.checked })}
                        className="w-4 h-4 accent-[#25F431] rounded"
                      />
                      <label htmlFor="isFreePreview" className="text-xs text-neutral-300 font-mono">
                        Allow Free Student Preview (Non-VIP students can watch)
                      </label>
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-md shadow-[#25F431]/20"
                      >
                        Save Lesson Details
                      </button>
                    </div>

                    {/* PDF / STUDY GUIDE RESOURCE UPLOADER */}
                    <div className="border-t border-[#25F431]/20 pt-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-[#25F431] uppercase font-mono flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Downloadable PDF Resources ({selectedLesson.pdfResources?.length || 0})
                        </h4>
                      </div>

                      {/* Attached PDFs List */}
                      {selectedLesson.pdfResources && selectedLesson.pdfResources.length > 0 ? (
                        <div className="space-y-2">
                          {selectedLesson.pdfResources.map((pdf, idx) => (
                            <div
                              key={idx}
                              className="bg-[#091109] border border-[#25F431]/30 p-3 rounded-xl flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-3 truncate pr-2">
                                <FileText className="w-4 h-4 text-[#25F431] shrink-0" />
                                <div className="truncate">
                                  <span className="font-bold text-white block truncate">{pdf.name}</span>
                                  <span className="text-[10px] text-neutral-400 font-mono">{pdf.size} PDF Resource</span>
                                </div>
                              </div>

                              <div className="flex items-center space-x-2 shrink-0">
                                <a
                                  href={pdf.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download={pdf.name}
                                  className="p-1.5 rounded-lg bg-[#060906] text-[#25F431] hover:bg-[#25F431]/20 border border-[#25F431]/30"
                                  title="Download / View PDF"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => handleRemovePdfResource(idx)}
                                  className="p-1.5 rounded-lg bg-red-950/40 text-red-400 hover:bg-red-900/60 border border-red-800/40"
                                  title="Delete Resource"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-neutral-400 italic bg-[#091109] p-3 rounded-xl border border-[#25F431]/10">
                          No PDF resources attached to this lesson yet.
                        </p>
                      )}

                      {/* File Upload Trigger & Manual Link Input */}
                      <div className="bg-[#091109] border border-[#25F431]/30 p-4 rounded-xl space-y-3">
                        <span className="text-[11px] font-mono text-[#25F431] font-bold uppercase block">
                          Upload New PDF Resource Document
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                          {/* File Drag / Browse Input */}
                          <label className="border-2 border-dashed border-[#25F431]/40 hover:border-[#25F431] rounded-xl p-4 text-center cursor-pointer bg-[#060906] transition-all flex flex-col items-center justify-center gap-1 group">
                            <Upload className="w-5 h-5 text-[#25F431] group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-bold text-white">Select PDF File From Computer</span>
                            <span className="text-[10px] text-neutral-400 font-mono">Supports .pdf documents</span>
                            <input
                              type="file"
                              accept="application/pdf"
                              onChange={handlePdfFileSelect}
                              disabled={pdfUploading}
                              className="hidden"
                            />
                          </label>

                          {/* Or Enter Custom URL / Drive Link */}
                          <div className="space-y-2">
                            <span className="text-[10px] text-neutral-400 font-mono block">OR Attach External PDF Link / Google Drive URL</span>
                            <input
                              type="text"
                              placeholder="Document Name (e.g. SMC Playbook.pdf)"
                              value={newPdfName}
                              onChange={(e) => setNewPdfName(e.target.value)}
                              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                            />
                            <input
                              type="text"
                              placeholder="PDF URL (https://...)"
                              value={newPdfUrl}
                              onChange={(e) => setNewPdfUrl(e.target.value)}
                              className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (newPdfName && newPdfUrl) {
                                  handleAddPdfResource(newPdfName, newPdfUrl);
                                } else {
                                  setError('Please enter document name and URL');
                                }
                              }}
                              className="w-full py-1.5 rounded-xl bg-[#25F431]/20 border border-[#25F431] text-[#25F431] font-bold text-xs hover:bg-[#25F431]/30 flex items-center justify-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" /> Attach External PDF Link
                            </button>
                          </div>
                        </div>

                        {pdfUploading && (
                          <div className="text-xs text-[#25F431] animate-pulse flex items-center gap-2 font-mono">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Uploading PDF document...
                          </div>
                        )}
                      </div>
                    </div>

                  </form>
                ) : (
                  <div className="bg-[#060906] border border-[#25F431]/20 rounded-2xl p-12 text-center text-neutral-400 space-y-2">
                    <BookOpen className="w-8 h-8 mx-auto text-[#25F431]/60" />
                    <p className="text-sm font-semibold text-white">No Lesson Selected</p>
                    <p className="text-xs">Select any lesson from the module list on the left to upload resources or edit video details.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
};
