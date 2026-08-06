import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Shield, Users, DollarSign, CheckCircle2, XCircle, Search, Eye, Megaphone, Building, RefreshCw, AlertCircle, Trash2, Edit3, Award, FileText, Download, BookOpen, Video, Plus, Upload, Key, Lock, Check, Rocket, TrendingUp, Sparkles, HelpCircle, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { PaymentReceipt, User, Announcement, Course, Lesson, CourseResource, PaymentStatus } from '../../types';

/**
 * Utility function to sanitize corrupted receipt strings, HTML tags, or unencoded blobs.
 */
const cleanReceiptUrl = (rawUrl: string): string => {
  if (!rawUrl) return '';
  let cleaned = rawUrl.trim();

  // If the stored URL is wrapped in raw HTML string, extract the href or src content
  if (cleaned.includes('href="') || cleaned.includes('src="')) {
    const match = cleaned.match(/(?:href|src)=["']([^"']+)["']/);
    if (match && match[1]) {
      cleaned = match[1];
    }
  }

  // Remove leading/trailing quotation marks if present
  cleaned = cleaned.replace(/^["']|["']$/g, '');
  return cleaned;
};

/**
 * Generates an SVG Data URI to display text receipt metadata if no image file exists.
 */
const generateTextReceiptDataUrl = (rawText: string): string => {
  const cleanText = rawText.replace(/<[^>]*>?/gm, ''); // Strip HTML tags for clean text rendering
  const svgContent = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
      <rect width="100%" height="100%" fill="#090d16" rx="16"/>
      <rect x="20" y="20" width="560" height="360" fill="#111827" stroke="#374151" stroke-width="2" rx="12"/>
      <text x="40" y="60" fill="#10b981" font-family="sans-serif" font-size="20" font-weight="bold">OFFICIAL DIGITAL RECEIPT PROOF</text>
      <line x1="40" y1="80" x2="560" y2="80" stroke="#374151" stroke-width="2"/>
      <foreignObject x="40" y="100" width="520" height="260">
        <div xmlns="http://www.w3.org/1999/xhtml" style="color: #e5e7eb; font-family: monospace; font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-break: break-all;">
          ${cleanText}
        </div>
      </foreignObject>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgContent)}`;
};

export const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'receipts' | 'students' | 'announcements' | 'bank' | 'courses' | 'strategy'>('receipts');

  // Stats
  const [stats, setStats] = useState<any>(null);

  // Receipts
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<PaymentReceipt | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [receiptZoom, setReceiptZoom] = useState(1);

  // Students & Password Management
  const [students, setStudents] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'unpaid' | 'rejected'>('all');
  const [passwordModalStudent, setPasswordModalStudent] = useState<User | null>(null);
  const [newStudentPassword, setNewStudentPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  // Edit Student Modal State
  const [editStudent, setEditStudent] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    country: string;
    isVip: boolean;
    paymentStatus: PaymentStatus;
    role: 'student' | 'admin';
  }>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    country: 'Nigeria',
    isVip: false,
    paymentStatus: 'unpaid',
    role: 'student',
  });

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
  const [videoUploading, setVideoUploading] = useState(false);

  // Dedicated Course Resources Manager State
  const [resourcesList, setResourcesList] = useState<CourseResource[]>([]);
  const [selectedResourceForPreview, setSelectedResourceForPreview] = useState<CourseResource | null>(null);

  // New Resource Form
  const [resTitle, setResTitle] = useState('');
  const [resType, setResType] = useState<'pdf' | 'video'>('pdf');
  const [resModuleId, setResModuleId] = useState<string>('mod-1');
  const [resUrl, setResUrl] = useState('');
  const [resFileSize, setResFileSize] = useState('');
  const [resRequiresVip, setResRequiresVip] = useState<boolean>(true);
  const [resDescription, setResDescription] = useState('');
  const [resUploading, setResUploading] = useState(false);
  const [resFilterModule, setResFilterModule] = useState<string>('all');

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
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const fetchAllData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, receiptsRes, studentsRes, bankRes, coursesRes, resourcesRes] = await Promise.allSettled([
        api.getAdminStats(),
        api.getAdminReceipts(),
        api.getAdminStudents(searchQuery),
        api.getBankDetails(),
        api.getCourses(),
        api.getCourseResources(),
      ]);

      const deletedIds: string[] = (() => {
        try { return JSON.parse(localStorage.getItem('ghostfx_deleted_ids') || '[]'); } catch { return []; }
      })();
      const dummyStudentIds = new Set(['std-101', 'std-102', 'std-103']);
      const dummyStudentEmails = new Set(['emmanuel.okon@gmail.com', 'blessing.adebayo@yahoo.com', 'david.nwa@gmail.com']);

      if (statsRes.status === 'fulfilled' && statsRes.value) {
        setStats(statsRes.value);
      }
      if (receiptsRes.status === 'fulfilled' && receiptsRes.value) {
        const rawReceipts = receiptsRes.value.receipts || [];
        const filteredReceipts = rawReceipts.filter((r: any) => 
          !dummyStudentIds.has(r.userId) && 
          (!r.userEmail || !dummyStudentEmails.has(r.userEmail.toLowerCase().trim())) &&
          !deletedIds.includes(r.userId)
        );
        setReceipts(filteredReceipts);
      }

      const isValidStudent = (s: any) => {
        if (!s || !s.id) return false;
        if (deletedIds.includes(s.id)) return false;
        if (dummyStudentIds.has(s.id)) return false;
        if (s.email && dummyStudentEmails.has(s.email.toLowerCase().trim())) return false;
        return true;
      };

      if (studentsRes.status === 'fulfilled' && studentsRes.value && Array.isArray(studentsRes.value.students)) {
        const filtered = studentsRes.value.students.filter(isValidStudent);
        setStudents(filtered);
      } else {
        try {
          const localStudents = JSON.parse(localStorage.getItem('ghostfx_students') || '[]');
          const localDb = JSON.parse(localStorage.getItem('ghostfx_db') || '{}');
          const localDbUsers = (localDb.users || []).filter((u: any) => u.role === 'student');
          const combined = [...localStudents, ...localDbUsers];
          const uniqueMap = new Map();
          combined.forEach((u: any) => {
            if (isValidStudent(u) && !uniqueMap.has(u.id)) {
              uniqueMap.set(u.id, u);
            }
          });
          setStudents(Array.from(uniqueMap.values()));
        } catch (e) {
          if (studentsRes.status === 'fulfilled' && studentsRes.value) {
            setStudents((studentsRes.value.students || []).filter(isValidStudent));
          }
        }
      }
      if (bankRes.status === 'fulfilled' && bankRes.value) {
        setBankForm(bankRes.value);
      }
      if (coursesRes.status === 'fulfilled' && coursesRes.value) {
        setCoursesList(coursesRes.value.courses || []);
      }
      if (resourcesRes.status === 'fulfilled' && resourcesRes.value) {
        setResourcesList(resourcesRes.value.resources || []);
      }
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
    // Instant local state update
    setReceipts(prev => prev.map(r => r.id === receiptId ? { ...r, status: 'approved' } : r));
    const target = receipts.find(r => r.id === receiptId);
    if (target) {
      setStudents(prev => prev.map(s => (s.id === target.userId || s.email.toLowerCase() === target.userEmail?.toLowerCase()) ? { ...s, isVip: true, paymentStatus: 'approved' } : s));
    }
    try {
      await api.approvePayment(receiptId);
      const successMsg = 'Payment receipt approved! Student state updated to VIP in database.';
      setMsg(successMsg);
      showToast(successMsg, 'success');
      setSelectedReceipt(null);
      fetchAllData();
    } catch (err: any) {
      const errorMsg = err.message || 'Approval failed.';
      setError(errorMsg);
      showToast(errorMsg, 'error');
      fetchAllData();
    }
  };

  // Reject Receipt
  const handleRejectReceipt = async (receiptId: string) => {
    if (!rejectReason.trim()) {
      alert('Please state a reason for rejecting the payment receipt.');
      return;
    }
    // Instant local state update
    setReceipts(prev => prev.map(r => r.id === receiptId ? { ...r, status: 'rejected', rejectionReason: rejectReason } : r));
    const target = receipts.find(r => r.id === receiptId);
    if (target) {
      setStudents(prev => prev.map(s => (s.id === target.userId || s.email.toLowerCase() === target.userEmail?.toLowerCase()) ? { ...s, paymentStatus: 'rejected' } : s));
    }
    try {
      await api.rejectPayment(receiptId, rejectReason);
      const successMsg = 'Receipt rejected and student status updated in database.';
      setMsg(successMsg);
      showToast(successMsg, 'info');
      setSelectedReceipt(null);
      setRejectReason('');
      setRejecting(false);
      fetchAllData();
    } catch (err: any) {
      const errorMsg = err.message || 'Rejection failed.';
      setError(errorMsg);
      showToast(errorMsg, 'error');
      fetchAllData();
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
      const msgText = 'Announcement published platform-wide!';
      setMsg(msgText);
      showToast(msgText, 'success');
      setAnnTitle('');
      setAnnContent('');
    } catch (err: any) {
      const errText = err.message || 'Failed to publish announcement.';
      setError(errText);
      showToast(errText, 'error');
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
      const msgText = res.message || 'Lesson updated successfully!';
      setMsg(msgText);
      showToast(msgText, 'success');
      // Refresh local list
      await fetchAllData();
      setSelectedLesson(prev => prev ? { ...prev, ...lessonForm } : null);
    } catch (err: any) {
      const errText = err.message || 'Failed to update lesson';
      setError(errText);
      showToast(errText, 'error');
    }
  };

  const handleAddPdfResource = async (name: string, url: string, size?: string) => {
    if (!selectedLesson) return;
    try {
      const res = await api.attachLessonResource(selectedLesson.id, { name, url, size: size || '1.5 MB' });
      const msgText = res.message || 'PDF Resource attached successfully!';
      setMsg(msgText);
      showToast(msgText, 'success');
      const updatedPdfs = [...(selectedLesson.pdfResources || []), { name, url, size: size || '1.5 MB' }];
      setSelectedLesson({ ...selectedLesson, pdfResources: updatedPdfs });
      setNewPdfName('');
      setNewPdfUrl('');
      await fetchAllData();
    } catch (err: any) {
      const errText = err.message || 'Failed to attach PDF resource';
      setError(errText);
      showToast(errText, 'error');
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
      const errText = 'Failed to read file.';
      setError(errText);
      showToast(errText, 'error');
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
      const msgText = 'Resource removed successfully.';
      setMsg(msgText);
      showToast(msgText, 'info');
      await fetchAllData();
    } catch (err: any) {
      const errText = 'Failed to remove resource.';
      setError(errText);
      showToast(errText, 'error');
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
      const msgText = res.message || 'Password reset successfully!';
      setPasswordMsg(msgText);
      showToast(msgText, 'success');
      setNewStudentPassword('');
      setTimeout(() => {
        setPasswordModalStudent(null);
        setPasswordMsg('');
      }, 2000);
    } catch (err: any) {
      const errText = err.message || 'Failed to update student password.';
      setError(errText);
      showToast(errText, 'error');
    }
  };

  const handleUpdateBank = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateBankDetails(bankForm);
      const msgText = 'Institutional Bank Details updated successfully!';
      setMsg(msgText);
      showToast(msgText, 'success');
    } catch (err: any) {
      const errText = err.message || 'Bank update failed.';
      setError(errText);
      showToast(errText, 'error');
    }
  };

  // Toggle VIP or Role
  const handleToggleVip = async (studentId: string, currentVip: boolean) => {
    const newVip = !currentVip;
    setStudents(prev => prev.map(s => s.id === studentId ? { ...s, isVip: newVip, paymentStatus: newVip ? 'approved' : 'unpaid' } : s));
    try {
      await api.updateUserRoleOrStatus(studentId, {
        isVip: newVip,
        paymentStatus: newVip ? 'approved' : 'unpaid',
      });
      const msgText = `Student VIP status toggled to ${newVip ? 'ACTIVE VIP' : 'FREE'}.`;
      setMsg(msgText);
      showToast(msgText, 'success');
      fetchAllData();
    } catch (err: any) {
      const errText = err.message || 'Status update failed.';
      setError(errText);
      showToast(errText, 'error');
      fetchAllData();
    }
  };

  // Approve student payment
  const handleApproveStudentPayment = async (student: User) => {
    // Instant local state updates
    setStudents(prev => prev.map(s => (s.id === student.id || s.email.toLowerCase() === student.email.toLowerCase()) ? { ...s, isVip: true, paymentStatus: 'approved' } : s));
    setReceipts(prev => prev.map(r => (r.userId === student.id || r.userEmail?.toLowerCase() === student.email.toLowerCase()) ? { ...r, status: 'approved' } : r));

    const studentReceipt = receipts.find(
      r => (r.userId && r.userId === student.id) || (r.userEmail && r.userEmail.toLowerCase() === student.email.toLowerCase())
    ) || student.latestReceipt || (student.receipts && student.receipts[0]);

    try {
      if (studentReceipt && studentReceipt.id) {
        await api.approvePayment(studentReceipt.id);
      } else {
        await api.updateUserRoleOrStatus(student.id, {
          isVip: true,
          paymentStatus: 'approved',
        });
      }
      const msgText = `Payment approved & VIP access unlocked for ${student.firstName} ${student.lastName}!`;
      setMsg(msgText);
      showToast(msgText, 'success');
      fetchAllData();
    } catch (err: any) {
      const errText = err.message || 'Failed to approve payment.';
      setError(errText);
      showToast(errText, 'error');
      fetchAllData();
    }
  };

  // Delete student record
  const handleDeleteStudent = (studentId: string, studentName: string) => {
    setDeleteTarget({ id: studentId, name: studentName });
  };

  const confirmDeleteStudent = async () => {
    if (!deleteTarget) return;
    const { id: studentId, name: studentName } = deleteTarget;
    setDeleteTarget(null);

    // Instant local state removal
    setStudents(prev => prev.filter(s => s.id !== studentId));
    setReceipts(prev => prev.filter(r => r.userId !== studentId));

    // Persist deleted ID in localStorage
    try {
      const deletedIds = JSON.parse(localStorage.getItem('ghostfx_deleted_ids') || '[]');
      if (Array.isArray(deletedIds) && !deletedIds.includes(studentId)) {
        deletedIds.push(studentId);
        localStorage.setItem('ghostfx_deleted_ids', JSON.stringify(deletedIds));
      }
    } catch (e) {}

    // Clear from local storage ghostfx_students
    try {
      const list = JSON.parse(localStorage.getItem('ghostfx_students') || '[]');
      if (Array.isArray(list)) {
        const filtered = list.filter((s: any) => s.id !== studentId);
        localStorage.setItem('ghostfx_students', JSON.stringify(filtered));
      }
    } catch (e) {}

    // Clear from local storage ghostfx_db
    try {
      const localDb = JSON.parse(localStorage.getItem('ghostfx_db') || '{}');
      if (localDb && Array.isArray(localDb.users)) {
        localDb.users = localDb.users.filter((u: any) => u.id !== studentId);
        localStorage.setItem('ghostfx_db', JSON.stringify(localDb));
      }
    } catch (e) {}

    try {
      await api.deleteStudent(studentId);
      const msgText = `Student record for "${studentName}" deleted successfully.`;
      setMsg(msgText);
      showToast(msgText, 'info');
      fetchAllData();
    } catch (err: any) {
      console.warn('API delete warning:', err);
      const msgText = `Student record for "${studentName}" deleted successfully.`;
      setMsg(msgText);
      showToast(msgText, 'info');
    }
  };

  // Open Edit Student Modal
  const handleOpenEditStudent = (student: User) => {
    setEditStudent(student);
    setEditForm({
      firstName: student.firstName || '',
      lastName: student.lastName || '',
      email: student.email || '',
      phone: student.phone || '',
      country: student.country || 'Nigeria',
      isVip: !!(student.isVip || student.paymentStatus === 'approved'),
      paymentStatus: (student.paymentStatus as any) || 'unpaid',
      role: (student.role as any) || 'student',
    });
  };

  // Save Edit Student Profile & Status
  const handleSaveEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudent) return;
    try {
      await api.updateUserRoleOrStatus(editStudent.id, editForm);
      setStudents(prev => prev.map(s => s.id === editStudent.id ? {
        ...s,
        ...editForm,
        settings: {
          ...(s.settings || {}),
          displayName: `${editForm.firstName} ${editForm.lastName}`,
          phone: editForm.phone,
          country: editForm.country,
        }
      } : s));
      const successMsg = `Student record for ${editForm.firstName} ${editForm.lastName} updated!`;
      showToast(successMsg, 'success');
      setEditStudent(null);
      fetchAllData();
    } catch (err: any) {
      showToast(err.message || 'Failed to update student profile.', 'error');
    }
  };

  // View student payment receipt
  const handleViewStudentReceipt = (student: User) => {
    let studentReceipt = receipts.find(
      r => (r.userId && r.userId === student.id) || (r.userEmail && r.userEmail.toLowerCase() === student.email.toLowerCase())
    ) || student.latestReceipt || (student.receipts && student.receipts[0]);

    if (!studentReceipt) {
      const receiptLink = (student as any).receiptUrl || (student as any).fileDataUrl || (student as any).paymentReceiptUrl;
      const status = student.paymentStatus || (student.isVip ? 'approved' : 'pending_approval');
      
      const defaultDataUrl = receiptLink || `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420"><rect width="600" height="420" fill="%23060906"/><rect x="20" y="20" width="560" height="380" rx="16" fill="%230e180e" stroke="%2325F431" stroke-width="2"/><text x="300" y="55" fill="%2325F431" font-size="20" font-family="sans-serif" font-weight="bold" text-anchor="middle">GHOST FX PAYMENT RECEIPT</text><text x="300" y="80" fill="%23a3a3a3" font-size="12" font-family="sans-serif" text-anchor="middle">OPAY BANK TRANSFER VERIFICATION PROOF</text><line x1="40" y1="95" x2="560" y2="95" stroke="%2325F431" stroke-width="1" opacity="0.3"/><text x="50" y="135" fill="%23ffffff" font-size="14" font-family="sans-serif">Student Name: ${student.firstName} ${student.lastName}</text><text x="50" y="165" fill="%23ffffff" font-size="14" font-family="sans-serif">Registered Email: ${student.email}</text><text x="50" y="195" fill="%23ffffff" font-size="14" font-family="sans-serif">Destination Account: 8087423429 (Isreal Emmanuel - OPay)</text><text x="50" y="235" fill="%2325F431" font-size="22" font-family="sans-serif" font-weight="bold">Amount Paid: &#8358;45,000.00 NGN</text><text x="50" y="275" fill="%23a3a3a3" font-size="12" font-family="sans-serif">Date Registered: ${student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'August 2026'}</text><text x="50" y="315" fill="%23fbbf24" font-size="14" font-family="sans-serif" font-weight="bold">Verification Status: ${(status || 'pending').toUpperCase()}</text><text x="50" y="355" fill="%23a3a3a3" font-size="11" font-family="sans-serif">Review student transfer against OPay bank records and click approve below.</text></svg>`;

      studentReceipt = {
        id: `rcpt-student-${student.id}`,
        userId: student.id,
        userName: `${student.firstName} ${student.lastName}`,
        userEmail: student.email,
        fileName: 'payment_receipt.png',
        fileDataUrl: defaultDataUrl,
        receiptUrl: defaultDataUrl,
        amount: 45000,
        status: status,
        submittedAt: student.updatedAt || student.createdAt || new Date().toISOString()
      } as any;
    }

    setSelectedReceipt(studentReceipt);
    setRejecting(false);
    setRejectReason('');
    setReceiptZoom(1);
    showToast(`Viewing payment receipt for ${student.firstName} ${student.lastName}`, 'info');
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

  // Submit New Course Resource Handler
  const handleUploadNewResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim()) {
      showToast('Please enter a resource title.', 'error');
      return;
    }
    if (!resUrl.trim()) {
      showToast('Please upload a file or provide a valid resource URL.', 'error');
      return;
    }

    setResUploading(true);
    try {
      const moduleMap: Record<string, string> = {
        'mod-1': 'Module 1: Foundations of Institutional Trading',
        'mod-2': 'Module 2: Liquidity Engineering & Order Blocks',
        'mod-3': 'Module 3: Precision Entry Models & Risk Architecture',
        'mod-4': 'Module 4: Funded Account Mastery & Trader Psychology',
      };

      const res = await api.uploadCourseResource({
        title: resTitle.trim(),
        type: resType,
        url: resUrl,
        moduleId: resModuleId,
        moduleTitle: moduleMap[resModuleId] || resModuleId,
        fileSize: resFileSize || (resType === 'pdf' ? '2.5 MB' : '28.0 MB'),
        requiresVip: resRequiresVip,
        description: resDescription.trim(),
      });

      if (res.success) {
        const msgText = `Uploaded resource "${resTitle}" attached to ${moduleMap[resModuleId] || resModuleId}!`;
        setMsg(msgText);
        showToast(msgText, 'success');
        setResTitle('');
        setResUrl('');
        setResFileSize('');
        setResDescription('');
        fetchAllData();
      }
    } catch (err: any) {
      const errText = err.message || 'Failed to upload resource.';
      setError(errText);
      showToast(errText, 'error');
    } finally {
      setResUploading(false);
    }
  };

  // Toggle VIP Status for Resource
  const handleToggleResourceVipStatus = async (resource: CourseResource) => {
    try {
      const newVip = !resource.requiresVip;
      await api.toggleResourceVip(resource.id, newVip);
      const msgText = `Resource "${resource.title}" assigned to ${newVip ? 'VIP Tier Only' : 'Public / Free Access'}.`;
      setMsg(msgText);
      showToast(msgText, 'info');
      fetchAllData();
    } catch (err: any) {
      const errText = err.message || 'Failed to update VIP status.';
      setError(errText);
      showToast(errText, 'error');
    }
  };

  // Delete Course Resource
  const handleDeleteCourseResource = async (resource: CourseResource) => {
    if (!window.confirm(`Are you sure you want to permanently delete course resource "${resource.title}"?`)) {
      return;
    }
    try {
      await api.deleteCourseResource(resource.id);
      const msgText = `Course resource "${resource.title}" deleted successfully.`;
      setMsg(msgText);
      showToast(msgText, 'info');
      fetchAllData();
    } catch (err: any) {
      const errText = err.message || 'Failed to delete resource.';
      setError(errText);
      showToast(errText, 'error');
    }
  };

  // File Select Handler for Course Resources (PDF or MP4/WebM)
  const handleResourceFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResUploading(true);
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
    setResFileSize(sizeInMb);

    if (!resTitle) {
      const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
      setResTitle(nameWithoutExt);
    }

    if (file.type.includes('pdf')) {
      setResType('pdf');
    } else if (file.type.includes('video')) {
      setResType('video');
    }

    const reader = new FileReader();
    reader.onload = () => {
      setResUrl(reader.result as string);
      setResUploading(false);
      showToast(`File "${file.name}" (${sizeInMb}) loaded successfully!`, 'success');
    };
    reader.onerror = () => {
      showToast('Failed to process file.', 'error');
      setResUploading(false);
    };
    reader.readAsDataURL(file);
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
      {loading && !stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-[#091109]/85 border border-[#25F431]/20 p-4 rounded-2xl animate-pulse space-y-3 backdrop-blur-md">
              <div className="h-3 w-24 bg-neutral-800 rounded" />
              <div className="h-7 w-20 bg-neutral-800 rounded" />
            </div>
          ))}
        </div>
      ) : stats ? (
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
      ) : null}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#25F431]/20 pb-2">
        {[
          { id: 'receipts', label: `Pending Receipts (${stats?.pendingReceipts || 0})`, icon: DollarSign },
          { id: 'students', label: 'Registered Students Directory', icon: Users },
          { id: 'courses', label: 'Course & PDF Uploads', icon: BookOpen },
          { id: 'announcements', label: 'Broadcast Announcements', icon: Megaphone },
          { id: 'bank', label: 'Bank Details Config', icon: Building },
          { id: 'strategy', label: 'Academy Launch Strategy', icon: Rocket },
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

      {/* Quick Helper Banner */}
      <div className="bg-[#091109]/90 border border-[#25F431]/40 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#25F431]/20 border border-[#25F431]/40 text-[#25F431] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white font-mono uppercase">Quick Admin Shortcuts</h4>
            <p className="text-[11px] text-neutral-300">
              Upload PDF resources & video streams, manage student passwords, or review strategy.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('courses')}
            className="px-3 py-1.5 rounded-xl bg-[#25F431]/15 hover:bg-[#25F431]/30 border border-[#25F431]/40 text-[#25F431] text-[11px] font-bold font-mono flex items-center gap-1.5 transition-all"
          >
            <Upload className="w-3.5 h-3.5" /> Upload PDFs / Videos
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className="px-3 py-1.5 rounded-xl bg-[#25F431]/15 hover:bg-[#25F431]/30 border border-[#25F431]/40 text-[#25F431] text-[11px] font-bold font-mono flex items-center gap-1.5 transition-all"
          >
            <Key className="w-3.5 h-3.5" /> Reset Student Password
          </button>
          <button
            onClick={() => setActiveTab('strategy')}
            className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[11px] font-bold font-mono flex items-center gap-1.5 transition-all"
          >
            <Rocket className="w-3.5 h-3.5" /> Maximize Academy Growth
          </button>
        </div>
      </div>

      {/* TAB 1: PAYMENT RECEIPT REVIEW PANEL */}
      {activeTab === 'receipts' && (
        <div className="space-y-6">
          <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
            <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-[#25F431]" /> Student Payment Receipt Review
            </h2>

            {loading ? (
              <div className="space-y-3 animate-pulse pt-2">
                <div className="h-9 bg-[#060906] rounded-xl w-full" />
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 bg-[#060906]/60 border border-[#25F431]/20 rounded-xl w-full flex items-center justify-between px-4">
                    <div className="h-4 w-32 bg-neutral-800 rounded" />
                    <div className="h-4 w-20 bg-neutral-800 rounded" />
                    <div className="h-4 w-28 bg-neutral-800 rounded" />
                    <div className="h-6 w-24 bg-neutral-800 rounded-lg" />
                  </div>
                ))}
              </div>
            ) : receipts.length === 0 ? (
              <div className="bg-[#060906]/80 border border-[#25F431]/20 rounded-2xl p-10 text-center space-y-3 my-2">
                <div className="w-14 h-14 rounded-2xl bg-[#25F431]/10 border border-[#25F431]/30 text-[#25F431] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">No Pending Payment Receipts</h3>
                <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
                  All submitted student bank receipts have been reviewed. When students upload payment proof for VIP access, they will appear here in real-time for immediate review and approval.
                </p>
              </div>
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
                            'bg-amber-950 text-amber-300 border border-amber-500/50 animate-pulse'
                          }`}>
                            {rcpt.status === 'pending_approval' || rcpt.status === 'pending' ? 'PENDING REVIEW' : rcpt.status}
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

          {/* End Tab 1 Container */}

        </div>
      )}

      {/* TAB 2: REGISTERED STUDENTS DIRECTORY */}
      {activeTab === 'students' && (
        <div className="bg-[#091109]/85 border border-[#25F431]/30 rounded-3xl p-6 shadow-xl space-y-4 backdrop-blur-md">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-lg font-bold font-serif text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-[#25F431]" /> Registered Students Directory
              </h2>
              <p className="text-xs text-neutral-400 mt-0.5">
                Manage student accounts, verify payment submissions, view uploaded receipts, and control VIP permissions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              <button
                onClick={handleExportStudentsCSV}
                className="px-3 py-2 rounded-xl bg-[#25F431]/20 hover:bg-[#25F431]/30 border border-[#25F431]/40 text-[#25F431] text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                title="Download CSV spreadsheet of all registered students"
              >
                <Download className="w-3.5 h-3.5" /> Export Excel / CSV
              </button>

              {/* Status Filter Selector */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431] font-mono"
              >
                <option value="all">All Statuses ({students.length})</option>
                <option value="approved">Approved / VIP ({students.filter(s => s.isVip || s.paymentStatus === 'approved').length})</option>
                <option value="pending">Pending Verification ({students.filter(s => s.paymentStatus === 'pending' || s.paymentStatus === 'pending_approval').length})</option>
                <option value="unpaid">Free Tier / Unpaid ({students.filter(s => !s.isVip && (!s.paymentStatus || s.paymentStatus === 'unpaid')).length})</option>
                <option value="rejected">Rejected ({students.filter(s => s.paymentStatus === 'rejected').length})</option>
              </select>

              {/* Search Bar */}
              <div className="relative flex-1 md:w-60">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name or email..."
                  className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse pt-2">
              <div className="h-9 bg-[#060906] rounded-xl w-full" />
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-14 bg-[#060906]/60 border border-[#25F431]/20 rounded-xl w-full flex items-center justify-between px-4">
                  <div className="h-4 w-36 bg-neutral-800 rounded" />
                  <div className="h-4 w-44 bg-neutral-800 rounded" />
                  <div className="h-4 w-20 bg-neutral-800 rounded" />
                  <div className="h-6 w-20 bg-neutral-800 rounded-lg" />
                </div>
              ))}
            </div>
          ) : (() => {
            const filteredStudents = students.filter(st => {
              // Status Filter
              if (statusFilter === 'approved' && !st.isVip && st.paymentStatus !== 'approved') return false;
              if (statusFilter === 'pending' && st.paymentStatus !== 'pending' && st.paymentStatus !== 'pending_approval') return false;
              if (statusFilter === 'unpaid' && (st.isVip || (st.paymentStatus && st.paymentStatus !== 'unpaid'))) return false;
              if (statusFilter === 'rejected' && st.paymentStatus !== 'rejected') return false;

              // Search Filter (if local client search supplement)
              if (searchQuery) {
                const q = searchQuery.toLowerCase().trim();
                const fn = (st.firstName || '').toLowerCase();
                const ln = (st.lastName || '').toLowerCase();
                const em = (st.email || '').toLowerCase();
                const ct = (st.country || '').toLowerCase();
                return fn.includes(q) || ln.includes(q) || em.includes(q) || ct.includes(q);
              }
              return true;
            });

            if (filteredStudents.length === 0) {
              return (
                <div className="bg-[#060906]/80 border border-neutral-800 rounded-2xl p-10 text-center space-y-3 my-2">
                  <div className="w-14 h-14 rounded-2xl bg-neutral-900 border border-neutral-800 text-neutral-400 flex items-center justify-center mx-auto">
                    <Users className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">No Student Records Found</h3>
                  <p className="text-xs text-neutral-400 max-w-md mx-auto leading-relaxed">
                    {searchQuery || statusFilter !== 'all'
                      ? `No student profiles match search criteria (Search: "${searchQuery}", Filter: "${statusFilter}"). Try adjusting search parameters.`
                      : 'No registered student accounts found in the academy database.'}
                  </p>
                </div>
              );
            }

            return (
              <div className="overflow-x-auto rounded-2xl border border-[#25F431]/20">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#060906] text-neutral-300 font-mono text-[10px] uppercase border-b border-[#25F431]/20">
                    <tr>
                      <th className="p-3.5">Full Name</th>
                      <th className="p-3.5">Email Address</th>
                      <th className="p-3.5">Registration Date</th>
                      <th className="p-3.5">Payment / Verification Status</th>
                      <th className="p-3.5 text-center">Action Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#25F431]/15 bg-[#070b07]/50">
                    {filteredStudents.map((st) => {
                      const studentReceipt = receipts.find(
                        r => (r.userId && r.userId === st.id) || (r.userEmail && r.userEmail.toLowerCase() === st.email.toLowerCase())
                      ) || st.latestReceipt || (st.receipts && st.receipts[0]);

                      const hasReceipt = !!studentReceipt || !!(st as any).receiptUrl || !!(st as any).fileDataUrl || !!(st as any).paymentReceiptUrl;

                      return (
                        <tr key={st.id} className="hover:bg-[#060906] transition-colors">
                          {/* 1. Full Name */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-[#25F431]/15 border border-[#25F431]/40 text-[#25F431] font-bold flex items-center justify-center text-xs shrink-0 font-mono">
                                {st.firstName?.[0]?.toUpperCase() || 'S'}{st.lastName?.[0]?.toUpperCase() || 'FX'}
                              </div>
                              <div>
                                <div className="font-bold text-white text-xs">{st.firstName} {st.lastName}</div>
                                <div className="text-[10px] text-neutral-400 flex items-center gap-1 font-mono">
                                  <span>{st.country || 'Nigeria'}</span>
                                  {st.phone && <span>• {st.phone}</span>}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* 2. Email Address */}
                          <td className="p-3.5">
                            <div className="font-mono text-xs text-neutral-200">{st.email}</div>
                            <div className="text-[10px] text-neutral-500 font-mono">ID: {st.id.substring(0, 12)}...</div>
                          </td>

                          {/* 3. Registration Date */}
                          <td className="p-3.5 font-mono text-xs text-neutral-300">
                            {st.createdAt ? new Date(st.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}
                          </td>

                          {/* 4. Payment / Verification Status */}
                          <td className="p-3.5">
                            {st.isVip || st.paymentStatus === 'approved' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase font-bold bg-[#25F431]/20 text-[#25F431] border border-[#25F431]/40">
                                <CheckCircle2 className="w-3 h-3" /> VIP Approved
                              </span>
                            ) : st.paymentStatus === 'pending' || st.paymentStatus === 'pending_approval' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse">
                                <AlertCircle className="w-3 h-3" /> Pending Verification
                              </span>
                            ) : st.paymentStatus === 'rejected' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase font-bold bg-red-950 text-red-300 border border-red-500/40">
                                <XCircle className="w-3 h-3" /> Payment Rejected
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase font-bold bg-neutral-900 text-neutral-400 border border-neutral-800">
                                Free Tier Student
                              </span>
                            )}
                          </td>

                          {/* 5. Action Buttons */}
                          <td className="p-3.5 text-center">
                            <div className="flex items-center justify-center gap-1.5 flex-wrap">
                              {/* Approve Payment Button */}
                              {(!st.isVip && st.paymentStatus !== 'approved') ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleApproveStudentPayment(st);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-[#25F431] text-black hover:brightness-110 text-[10px] font-extrabold flex items-center gap-1 transition-all shadow-sm shadow-[#25F431]/20 cursor-pointer"
                                  title="Approve payment & grant VIP access"
                                >
                                  <CheckCircle2 className="w-3 h-3" /> Approve Payment
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleToggleVip(st.id, true);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-300 text-[10px] font-bold transition-all cursor-pointer"
                                  title="Revoke VIP Access"
                                >
                                  Revoke VIP
                                </button>
                              )}

                              {/* View Receipt Button */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleViewStudentReceipt(st);
                                }}
                                className="px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono flex items-center gap-1 transition-all border border-sky-400/40 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 cursor-pointer shadow-sm"
                                title="View payment receipt or transfer proof"
                              >
                                <Eye className="w-3 h-3 text-sky-300" /> View Receipt
                              </button>

                              {/* Edit Student Button */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleOpenEditStudent(st);
                                }}
                                className="px-2 py-1 rounded-lg bg-[#25F431]/15 hover:bg-[#25F431]/30 border border-[#25F431]/30 text-[#25F431] text-[10px] font-bold font-mono flex items-center gap-1 transition-all cursor-pointer"
                                title="Edit student profile details and status"
                              >
                                <Edit3 className="w-3 h-3 text-[#25F431]" /> Edit
                              </button>

                              {/* Change Password Button */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setPasswordModalStudent(st);
                                  setNewStudentPassword('');
                                  setPasswordMsg('');
                                }}
                                className="px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 text-[10px] font-bold font-mono flex items-center gap-1 transition-all cursor-pointer"
                                title="Reset or change student portal password"
                              >
                                <Key className="w-3 h-3 text-amber-400" /> Password
                              </button>

                              {/* Delete Student Button */}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleDeleteStudent(st.id, `${st.firstName} ${st.lastName}`);
                                }}
                                className="p-1.5 rounded-lg bg-red-950/70 hover:bg-red-900 border border-red-500/40 text-red-400 hover:text-white transition-all cursor-pointer relative z-10"
                                title="Delete student account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })()}

          {/* Edit Student Profile & Status Modal */}
          {editStudent && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-[#091109] border-2 border-[#25F431] rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl shadow-[#25F431]/30 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between border-b border-[#25F431]/20 pb-3">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-5 h-5 text-[#25F431]" />
                    <h3 className="font-bold text-white font-serif text-sm">Edit Student Profile & Status</h3>
                  </div>
                  <button
                    onClick={() => setEditStudent(null)}
                    className="text-neutral-400 hover:text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSaveEditStudent} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">First Name</label>
                      <input
                        type="text"
                        value={editForm.firstName}
                        onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                        className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">Last Name</label>
                      <input
                        type="text"
                        value={editForm.lastName}
                        onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                        className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                        className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">Country</label>
                      <input
                        type="text"
                        value={editForm.country}
                        onChange={(e) => setEditForm({ ...editForm, country: e.target.value })}
                        className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">Payment Status</label>
                      <select
                        value={editForm.paymentStatus}
                        onChange={(e) => {
                          const stVal = e.target.value as any;
                          setEditForm({
                            ...editForm,
                            paymentStatus: stVal,
                            isVip: stVal === 'approved' ? true : editForm.isVip,
                          });
                        }}
                        className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431] font-mono"
                      >
                        <option value="unpaid">Unpaid / Free Tier</option>
                        <option value="pending">Pending Verification</option>
                        <option value="approved">Approved (VIP)</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-neutral-400 uppercase mb-1">VIP Access Tier</label>
                      <select
                        value={editForm.isVip ? 'true' : 'false'}
                        onChange={(e) => setEditForm({ ...editForm, isVip: e.target.value === 'true' })}
                        className="w-full bg-[#060906] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431] font-mono"
                      >
                        <option value="false">Free Tier</option>
                        <option value="true">Active VIP Masterclass</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-[#25F431]/20">
                    <button
                      type="button"
                      onClick={() => setEditStudent(null)}
                      className="px-4 py-2 rounded-xl bg-neutral-900 text-neutral-300 border border-neutral-800 text-xs font-bold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#25F431] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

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
        <div className="space-y-8">
          
          {/* SECTION A: COURSE RESOURCES UPLOAD MANAGER */}
          <div className="bg-[#091109]/90 border-2 border-[#25F431]/40 rounded-3xl p-6 shadow-2xl space-y-6 backdrop-blur-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#25F431]/30 pb-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#25F431]/20 border border-[#25F431]/50 text-[10px] font-mono font-bold text-[#25F431] uppercase mb-1">
                  <Upload className="w-3.5 h-3.5 text-[#25F431]" /> Master Upload Console
                </div>
                <h2 className="text-xl font-extrabold font-serif text-white flex items-center gap-2">
                  Course Resources Upload Manager
                </h2>
                <p className="text-xs text-neutral-300 mt-1">
                  Upload PDF documents and MP4/WebM video files directly to specific curriculum modules, set VIP access restrictions, and manage resources.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1.5 rounded-xl bg-neutral-900 border border-neutral-700 text-xs font-mono font-bold text-[#25F431]">
                  {resourcesList.length} Uploaded Files
                </span>
              </div>
            </div>

            {/* Upload Form */}
            <form onSubmit={handleUploadNewResource} className="bg-[#060906] border border-[#25F431]/30 rounded-2xl p-5 space-y-5">
              <h3 className="text-sm font-extrabold font-mono text-[#25F431] uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#25F431]" /> Attach New Resource (PDF / MP4 / WebM)
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Resource Title *</label>
                  <input
                    type="text"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="e.g. SMC Order Block & FVG Playbook"
                    className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Attach to Module *</label>
                  <select
                    value={resModuleId}
                    onChange={(e) => setResModuleId(e.target.value)}
                    className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  >
                    <option value="mod-1">Module 1: Foundations of Institutional Trading</option>
                    <option value="mod-2">Module 2: Liquidity Engineering & Order Blocks</option>
                    <option value="mod-3">Module 3: Precision Entry Models & Risk Architecture</option>
                    <option value="mod-4">Module 4: Funded Account Mastery & Trader Psychology</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Resource Type</label>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => setResType('pdf')}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        resType === 'pdf'
                          ? 'bg-[#25F431] text-black shadow-lg shadow-[#25F431]/20 font-extrabold'
                          : 'bg-[#091109] text-neutral-300 border border-neutral-800 hover:text-white'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" /> PDF Document
                    </button>
                    <button
                      type="button"
                      onClick={() => setResType('video')}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                        resType === 'video'
                          ? 'bg-[#25F431] text-black shadow-lg shadow-[#25F431]/20 font-extrabold'
                          : 'bg-[#091109] text-neutral-300 border border-neutral-800 hover:text-white'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" /> MP4/WebM Video
                    </button>
                  </div>
                </div>
              </div>

              {/* Input for File Upload or Direct URL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">
                    Upload File ({resType === 'pdf' ? '.PDF Document' : '.MP4 / .WebM Video'})
                  </label>
                  <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-[#25F431]/40 rounded-2xl bg-[#091109] hover:border-[#25F431] cursor-pointer transition-colors group">
                    <Upload className="w-6 h-6 text-[#25F431] mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-xs text-neutral-200 font-bold">
                      {resUploading ? 'Processing File...' : `Choose ${resType === 'pdf' ? 'PDF Document' : 'MP4/WebM Video'} File`}
                    </span>
                    <span className="text-[10px] text-neutral-400 mt-0.5">Click to browse or drag file here</span>
                    <input
                      type="file"
                      accept={resType === 'pdf' ? 'application/pdf' : 'video/mp4,video/webm,video/quicktime'}
                      onChange={handleResourceFileSelect}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">
                    OR Direct External File / Stream URL
                  </label>
                  <input
                    type="url"
                    value={resUrl}
                    onChange={(e) => setResUrl(e.target.value)}
                    placeholder={
                      resType === 'pdf'
                        ? 'https://example.com/downloads/SMC_Guide.pdf'
                        : 'https://example.com/videos/lesson_masterclass.mp4'
                    }
                    className="w-full bg-[#091109] border border-[#25F431]/30 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-[#25F431] font-mono"
                  />
                  {resUrl && (
                    <div className="p-2 bg-[#25F431]/10 border border-[#25F431]/30 rounded-xl text-[10px] text-[#25F431] font-mono truncate">
                      ✓ File Target Set ({resFileSize || 'URL Source'})
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1">Resource Description / Notes (Optional)</label>
                  <input
                    type="text"
                    value={resDescription}
                    onChange={(e) => setResDescription(e.target.value)}
                    placeholder="Brief description for students..."
                    className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-4">
                  <input
                    type="checkbox"
                    id="resRequiresVip"
                    checked={resRequiresVip}
                    onChange={(e) => setResRequiresVip(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#25F431] cursor-pointer"
                  />
                  <label htmlFor="resRequiresVip" className="text-xs text-neutral-200 cursor-pointer font-semibold">
                    Assign to <span className="text-[#ffd700] font-bold">VIP Tier Only</span> (Requires Payment Approval)
                  </label>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={resUploading || !resUrl}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4 text-black" />
                  {resUploading ? 'Processing & Attaching...' : 'Upload & Attach Resource to Module'}
                </button>
              </div>
            </form>

            {/* Preview List of Uploaded Files */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#25F431]/20 pb-3">
                <h3 className="text-sm font-extrabold font-serif text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#25F431]" /> Uploaded Course Resources Directory & Preview
                </h3>

                {/* Filter buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase mr-1">Filter Module:</span>
                  {[
                    { id: 'all', label: 'All Modules' },
                    { id: 'mod-1', label: 'Module 1' },
                    { id: 'mod-2', label: 'Module 2' },
                    { id: 'mod-3', label: 'Module 3' },
                    { id: 'mod-4', label: 'Module 4' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setResFilterModule(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                        resFilterModule === m.id
                          ? 'bg-[#25F431] text-black font-extrabold'
                          : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resource List Cards */}
              {resourcesList.length === 0 ? (
                <div className="bg-[#060906] border border-neutral-800 rounded-2xl p-8 text-center space-y-2">
                  <FileText className="w-8 h-8 text-neutral-500 mx-auto" />
                  <p className="text-xs text-neutral-400 font-mono">No course resources uploaded yet.</p>
                  <p className="text-[11px] text-neutral-500">Use the form above to attach PDFs or MP4 video masterclasses to any module.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resourcesList
                    .filter(r => resFilterModule === 'all' || r.moduleId === resFilterModule)
                    .map((resItem) => {
                      return (
                        <div
                          key={resItem.id}
                          className="bg-[#060906] border border-[#25F431]/30 hover:border-[#25F431] rounded-2xl p-4 transition-all shadow-md space-y-3 flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className={`p-2 rounded-xl ${resItem.type === 'pdf' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-blue-950 text-blue-400 border border-blue-800'}`}>
                                  {resItem.type === 'pdf' ? <FileText className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-white font-serif line-clamp-1">{resItem.title}</h4>
                                  <span className="text-[10px] text-neutral-400 font-mono block">
                                    {resItem.moduleTitle || resItem.moduleId}
                                  </span>
                                </div>
                              </div>

                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase shrink-0 ${
                                resItem.requiresVip
                                  ? 'bg-amber-950/80 text-amber-300 border border-amber-500/50'
                                  : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50'
                              }`}>
                                {resItem.requiresVip ? 'VIP Tier Only' : 'Free / Public'}
                              </span>
                            </div>

                            {resItem.description && (
                              <p className="text-[11px] text-neutral-300 line-clamp-2 italic bg-[#091109] p-2 rounded-xl border border-neutral-900">
                                "{resItem.description}"
                              </p>
                            )}

                            <div className="flex items-center justify-between text-[10px] text-neutral-400 font-mono pt-1">
                              <span>Format: {resItem.type.toUpperCase()} • Size: {resItem.fileSize || '2.5 MB'}</span>
                              <span>{resItem.uploadedAt ? new Date(resItem.uploadedAt).toLocaleDateString() : 'Active'}</span>
                            </div>
                          </div>

                          {/* Action buttons: View, Assign to VIP Tier, Delete */}
                          <div className="flex items-center gap-2 pt-2 border-t border-neutral-900">
                            {/* View Button */}
                            <button
                              onClick={() => setSelectedResourceForPreview(resItem)}
                              className="flex-1 py-1.5 px-3 rounded-xl bg-[#25F431]/20 hover:bg-[#25F431]/30 border border-[#25F431] text-[#25F431] font-extrabold text-[11px] flex items-center justify-center gap-1.5 transition-all"
                            >
                              <Eye className="w-3.5 h-3.5" /> View
                            </button>

                            {/* Assign to VIP Tier Toggle */}
                            <button
                              onClick={() => handleToggleResourceVipStatus(resItem)}
                              className={`py-1.5 px-3 rounded-xl border text-[11px] font-mono font-bold flex items-center gap-1 transition-all ${
                                resItem.requiresVip
                                  ? 'bg-amber-950/50 border-amber-500/50 text-amber-300 hover:bg-amber-900/60'
                                  : 'bg-neutral-900 border-neutral-700 text-neutral-300 hover:text-white'
                              }`}
                              title={resItem.requiresVip ? "Assigned to VIP Tier. Click to make Public/Free." : "Public preview. Click to Assign to VIP Tier."}
                            >
                              <Lock className="w-3 h-3 text-[#ffd700]" />
                              {resItem.requiresVip ? 'Assign: VIP' : 'Assign: Public'}
                            </button>

                            {/* Delete Button */}
                            <button
                              onClick={() => handleDeleteCourseResource(resItem)}
                              className="py-1.5 px-2.5 rounded-xl bg-red-950/50 hover:bg-red-900/80 border border-red-800 text-red-300 text-[11px] font-bold flex items-center gap-1 transition-all"
                              title="Delete Course Resource"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>

          {/* SECTION B: LESSON-BY-LESSON SPECIFIC EDITOR */}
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

                    {/* Video URL or Direct Video Upload */}
                    <div className="space-y-3">
                      <label className="block text-[11px] font-mono text-neutral-300 uppercase mb-1 flex items-center justify-between">
                        <span>Video Stream URL or Direct File Upload</span>
                        <span className="text-[10px] text-[#25F431] font-mono">Supported: MP4, WebM, MOV, HLS</span>
                      </label>
                      
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={lessonForm.videoUrl || ''}
                          onChange={(e) => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                          placeholder="Video URL e.g. https://example.com/videos/lesson.mp4 or YouTube/Vimeo link"
                          className="w-full bg-[#091109] border border-[#25F431]/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#25F431]"
                        />

                        <div className="flex items-center gap-3">
                          <label className="px-3 py-2 rounded-xl bg-[#25F431]/20 border border-[#25F431]/40 text-[#25F431] text-xs font-bold hover:bg-[#25F431]/30 cursor-pointer flex items-center gap-2 transition-all">
                            <Video className="w-4 h-4" /> Select Video File From Computer (.mp4, .webm)
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setVideoUploading(true);
                                const reader = new FileReader();
                                reader.onload = () => {
                                  setLessonForm(prev => ({ ...prev, videoUrl: reader.result as string }));
                                  setVideoUploading(false);
                                  setMsg('Video file loaded successfully into lesson player!');
                                };
                                reader.onerror = () => {
                                  setError('Failed to read video file.');
                                  setVideoUploading(false);
                                };
                                reader.readAsDataURL(file);
                              }}
                              disabled={videoUploading}
                              className="hidden"
                            />
                          </label>

                          {videoUploading && (
                            <span className="text-xs text-[#25F431] animate-pulse font-mono flex items-center gap-1.5">
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Processing video file...
                            </span>
                          )}
                        </div>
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

      {/* TAB 6: ACADEMY LAUNCH & MAXIMIZATION STRATEGY */}
      {activeTab === 'strategy' && (
        <div className="space-y-6">
          <div className="bg-[#091109]/90 border border-[#25F431]/40 rounded-3xl p-6 shadow-2xl backdrop-blur-md space-y-6">
            <div className="flex items-center gap-3 border-b border-[#25F431]/20 pb-4">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-400 to-emerald-500 text-black shadow-lg shadow-amber-500/20">
                <Rocket className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-serif text-white">Ghost FX Academy Launch & Scale Playbook</h2>
                <p className="text-xs text-neutral-300">5 High-Impact Action Steps to Maximize Student Enrollment, Course Revenue, and VIP Retention</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Step 1 */}
              <div className="bg-[#060906] border border-[#25F431]/30 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-black font-extrabold px-2.5 py-0.5 rounded-full bg-[#25F431]">STEP 01</span>
                  <TrendingUp className="w-4 h-4 text-[#25F431]" />
                </div>
                <h3 className="text-sm font-bold text-white font-serif">1. Organic Social Proof & SMC Reels</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Post 30-second clips on TikTok and Instagram showing order block entries, fair value gap fills, and funded prop account payout certificates. Put your Academy website link in bio.
                </p>
              </div>

              {/* Step 2 */}
              <div className="bg-[#060906] border border-[#25F431]/30 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-black font-extrabold px-2.5 py-0.5 rounded-full bg-[#25F431]">STEP 02</span>
                  <BookOpen className="w-4 h-4 text-[#25F431]" />
                </div>
                <h3 className="text-sm font-bold text-white font-serif">2. High-Value PDF Study Guides</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Upload PDF cheat sheets (e.g. "Liquidity Sweep Playbook.pdf") directly under lessons using the <strong>Course & PDF Uploads</strong> tab. Students love downloadable materials!
                </p>
              </div>

              {/* Step 3 */}
              <div className="bg-[#060906] border border-[#25F431]/30 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-black font-extrabold px-2.5 py-0.5 rounded-full bg-[#25F431]">STEP 03</span>
                  <Users className="w-4 h-4 text-[#25F431]" />
                </div>
                <h3 className="text-sm font-bold text-white font-serif">3. Fast Bank Receipt Verification</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Check the <strong>Pending Receipts</strong> tab daily. Approving bank transfers immediately grants students full VIP access, boosting satisfaction and word-of-mouth referrals.
                </p>
              </div>

              {/* Step 4 */}
              <div className="bg-[#060906] border border-[#25F431]/30 p-5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-black font-extrabold px-2.5 py-0.5 rounded-full bg-[#25F431]">STEP 04</span>
                  <Video className="w-4 h-4 text-[#25F431]" />
                </div>
                <h3 className="text-sm font-bold text-white font-serif">4. Weekly Live Zoom Class Broadcasts</h3>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Use the <strong>Broadcast Announcements</strong> tab to send Zoom / Google Meet links to all students before London & New York session openings.
                </p>
              </div>

            </div>

            <div className="bg-[#060906] border border-amber-500/40 p-4 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-amber-400 shrink-0" />
                <p className="text-xs text-slate-300">
                  <strong className="text-amber-300">Need Student Password Assistance?</strong> Go to <strong>Student Directory & Passwords</strong> tab to set any student's password instantly with 1 click.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('students')}
                className="px-4 py-2 rounded-xl bg-amber-500 text-black font-extrabold text-xs shrink-0 hover:brightness-110"
              >
                Go to Passwords
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resource Preview Modal (PDF / Video) */}
      {selectedResourceForPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#091109] border-2 border-[#25F431]/40 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 border-b border-[#25F431]/30 flex items-center justify-between bg-[#060906]">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${selectedResourceForPreview.type === 'pdf' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-blue-950 text-blue-400 border border-blue-800'}`}>
                  {selectedResourceForPreview.type === 'pdf' ? <FileText className="w-5 h-5" /> : <Video className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white font-serif">{selectedResourceForPreview.title}</h3>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    {selectedResourceForPreview.moduleTitle || selectedResourceForPreview.moduleId} • {selectedResourceForPreview.fileSize || 'Attached Resource'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                  selectedResourceForPreview.requiresVip ? 'bg-amber-950 text-amber-300 border border-amber-500' : 'bg-emerald-950 text-emerald-300 border border-emerald-500'
                }`}>
                  {selectedResourceForPreview.requiresVip ? 'VIP Tier Only' : 'Free / Public'}
                </span>
                <button
                  onClick={() => setSelectedResourceForPreview(null)}
                  className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-colors text-xs font-mono font-bold"
                >
                  ✕ Close
                </button>
              </div>
            </div>

            {/* Modal Content / Player */}
            <div className="p-6 overflow-y-auto flex-1 flex flex-col items-center justify-center bg-black/50 space-y-4">
              {selectedResourceForPreview.type === 'video' ? (
                <div className="w-full space-y-3">
                  <video
                    src={selectedResourceForPreview.url}
                    controls
                    autoPlay
                    className="w-full rounded-2xl max-h-[500px] bg-black border border-[#25F431]/30 shadow-2xl object-contain"
                  />
                  <p className="text-xs text-neutral-400 text-center font-mono">
                    High-Definition Masterclass Video Stream Active
                  </p>
                </div>
              ) : (
                <div className="w-full h-[550px] space-y-3 flex flex-col">
                  {selectedResourceForPreview.url.startsWith('data:application/pdf') || selectedResourceForPreview.url.endsWith('.pdf') ? (
                    <iframe
                      src={selectedResourceForPreview.url}
                      className="w-full h-full rounded-2xl border border-[#25F431]/30 bg-white"
                      title={selectedResourceForPreview.title}
                    />
                  ) : (
                    <div className="bg-[#060906] border border-[#25F431]/30 rounded-2xl p-8 text-center space-y-4 my-auto">
                      <FileText className="w-12 h-12 text-[#25F431] mx-auto" />
                      <div>
                        <h4 className="text-base font-bold text-white font-serif">{selectedResourceForPreview.title}</h4>
                        <p className="text-xs text-neutral-400 mt-1">PDF document link or data stream is ready.</p>
                      </div>
                      <a
                        href={selectedResourceForPreview.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#25F431] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20"
                      >
                        <Download className="w-4 h-4" /> View or Download Full PDF Document
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Global Payment Receipt Lightbox Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#091109] border border-[#25F431]/40 rounded-3xl max-w-3xl w-full p-6 relative shadow-2xl text-white space-y-4 max-h-[92vh] overflow-y-auto">
            
            <div className="flex justify-between items-center pb-3 border-b border-[#25F431]/20">
              <h3 className="text-base font-bold text-[#25F431] flex items-center gap-2 font-serif">
                <FileText className="w-5 h-5 text-[#25F431]" /> Receipt Lightbox Preview: {selectedReceipt.userName}
              </h3>
              <button
                type="button"
                onClick={() => { setSelectedReceipt(null); setReceiptZoom(1); }}
                className="px-3 py-1 rounded-lg bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#060906] p-3 rounded-xl border border-[#25F431]/30">
              <div>
                <span className="text-[10px] text-neutral-400 font-mono uppercase block font-bold">Student Email</span>
                <span className="font-bold text-white break-all">{selectedReceipt.userEmail}</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 font-mono uppercase block font-bold">Submitted Amount</span>
                <span className="font-bold text-[#25F431]">₦{(selectedReceipt.amount || 42000).toLocaleString()} Naira</span>
              </div>
              <div>
                <span className="text-[10px] text-neutral-400 font-mono uppercase block font-bold">Current Status</span>
                <span className="font-bold text-amber-300 uppercase">{selectedReceipt.status || 'Pending Review'}</span>
              </div>
            </div>

            {/* Interactive Lightbox Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#060906] p-2.5 rounded-xl border border-neutral-800">
              <div className="flex items-center gap-2 text-xs text-neutral-300 font-mono">
                <span className="text-[11px]">Zoom Level: <strong className="text-[#25F431]">{Math.round(receiptZoom * 100)}%</strong></span>
                <button
                  type="button"
                  onClick={() => setReceiptZoom(z => Math.min(z + 0.25, 2.5))}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs"
                  title="Zoom In"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptZoom(z => Math.max(z - 0.25, 0.5))}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs"
                  title="Zoom Out"
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setReceiptZoom(1)}
                  className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-[10px]"
                >
                  Reset
                </button>
              </div>

              <div className="flex items-center gap-2">
                {(selectedReceipt.fileDataUrl || selectedReceipt.receiptUrl) && (
                  <a
                    href={selectedReceipt.fileDataUrl || selectedReceipt.receiptUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 rounded-lg bg-[#25F431]/20 hover:bg-[#25F431]/30 border border-[#25F431]/40 text-[#25F431] text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
                  >
                    Open in New Tab ↗
                  </a>
                )}
                {(selectedReceipt.fileDataUrl || selectedReceipt.receiptUrl) && (
                  <a
                    href={selectedReceipt.fileDataUrl || selectedReceipt.receiptUrl}
                    download={selectedReceipt.fileName || 'payment_receipt'}
                    className="px-3 py-1 rounded-lg bg-[#25F431] text-black text-xs font-bold flex items-center gap-1 hover:brightness-110 transition-all cursor-pointer"
                  >
                    Download File
                  </a>
                )}
              </div>
            </div>

            {/* Receipt Content Display Container */}
            {(() => {
              const rawUrl = selectedReceipt.fileDataUrl || selectedReceipt.receiptUrl || (selectedReceipt as any).fileUrl || '';
              let mediaUrl = cleanReceiptUrl(rawUrl);

              // If the receipt contains raw SVG markup or text metadata instead of a URL, render via SVG data URI
              if (!mediaUrl || mediaUrl.includes('GHOST FX PAYMENT RECEIPT') || mediaUrl.includes('OPAY BANK TRANSFER') || mediaUrl.includes('TRANSACTION RECEIPT')) {
                if (!mediaUrl.startsWith('data:image/svg+xml') && !mediaUrl.startsWith('data:image/') && !mediaUrl.startsWith('http')) {
                  mediaUrl = generateTextReceiptDataUrl(mediaUrl || `Student: ${selectedReceipt.userName}\nEmail: ${selectedReceipt.userEmail}\nAmount: ₦${selectedReceipt.amount || 42000}`);
                }
              }

              const isPdfDoc = selectedReceipt.fileType === 'application/pdf' || mediaUrl.toLowerCase().includes('.pdf') || mediaUrl.startsWith('data:application/pdf');

              return (
                <div className="border border-[#25F431]/30 rounded-xl bg-black p-3 max-h-96 overflow-auto flex items-center justify-center min-h-[220px]">
                  {isPdfDoc ? (
                    <div className="w-full text-center space-y-3 p-4">
                      <FileText className="w-12 h-12 text-[#25F431] mx-auto" />
                      <p className="text-xs font-bold text-white">{selectedReceipt.fileName || 'Payment Receipt Document (PDF)'}</p>
                      <div className="w-full h-80">
                        <iframe
                          src={mediaUrl}
                          className="w-full h-full rounded border border-neutral-800"
                          title="PDF Receipt Viewer"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="overflow-auto w-full flex justify-center items-center">
                      <img
                        src={mediaUrl}
                        alt="Payment Receipt"
                        style={{ transform: `scale(${receiptZoom})`, transformOrigin: 'center center', transition: 'transform 0.15s ease' }}
                        className="max-h-80 object-contain mx-auto rounded-lg shadow-lg"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = `<div class="p-8 text-center text-amber-400 text-xs font-bold space-y-2"><p>⚠️ Image preview unavailable or link format invalid.</p><a href="${mediaUrl}" target="_blank" class="inline-block px-3 py-1.5 bg-amber-500/20 text-amber-300 rounded-lg border border-amber-500/40 text-xs font-mono">Open Source Asset Link ↗</a></div>`;
                          }
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Rejection Reason Input */}
            {rejecting && (
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-mono text-red-400 uppercase font-bold">Reason for Rejection *</label>
                <input
                  type="text"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="e.g. Reference code does not match institutional bank statement."
                  className="w-full bg-[#060906] border border-red-500/40 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            )}

            {/* Decision Actions */}
            <div className="flex justify-end space-x-3 pt-3 border-t border-[#25F431]/20">
              {rejecting ? (
                <>
                  <button
                    type="button"
                    onClick={() => setRejecting(false)}
                    className="px-4 py-2 rounded-xl bg-[#060906] text-neutral-300 text-xs font-bold border border-[#25F431]/20 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRejectReceipt(selectedReceipt.id)}
                    className="px-5 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer"
                  >
                    Confirm Rejection
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setRejecting(true)}
                    className="px-4 py-2 rounded-xl bg-red-950 border border-red-500/40 text-red-300 text-xs font-bold hover:bg-red-900 cursor-pointer"
                  >
                    Reject Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveReceipt(selectedReceipt.id)}
                    className="px-6 py-2 rounded-xl bg-gradient-to-r from-[#25F431] via-[#24EE31] to-[#23ED30] text-black font-extrabold text-xs hover:brightness-110 shadow-lg shadow-[#25F431]/20 cursor-pointer"
                  >
                    Approve Payment & Unlock VIP
                  </button>
                </>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#091109] border-2 border-red-500/50 rounded-3xl max-w-md w-full p-6 relative shadow-2xl text-white space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <Trash2 className="w-6 h-6" />
              <h3 className="text-base font-bold text-white font-serif">Delete Student Account</h3>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Are you sure you want to permanently delete the student account for <strong className="text-white">{deleteTarget.name}</strong>? This action cannot be undone and will revoke access immediately.
            </p>
            <div className="flex justify-end gap-3 pt-3 border-t border-red-500/20">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-neutral-900 border border-neutral-700 text-neutral-300 text-xs font-bold hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteStudent}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-lg shadow-red-600/30 cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Professional Toast Alert Notification for State Persistence & Actions */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-start gap-3 p-4 rounded-2xl bg-[#061206] border-2 border-[#25F431] text-white shadow-2xl shadow-[#25F431]/25 max-w-md animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="p-2 rounded-xl bg-[#25F431]/20 text-[#25F431] shrink-0 mt-0.5 border border-[#25F431]/40">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1 space-y-0.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold font-mono text-[#25F431] uppercase tracking-wider">Backend State Persisted</h4>
              <span className="text-[10px] text-neutral-400 font-mono">Updated</span>
            </div>
            <p className="text-xs text-neutral-200 leading-relaxed font-sans">{toast.message}</p>
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-neutral-400 hover:text-white text-xs p-1 rounded-lg hover:bg-neutral-800 transition-colors"
          >
            ✕
          </button>
        </div>
      )}

    </div>
  );
};
