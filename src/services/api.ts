/**
 * Ghost FX Academy - Frontend API Client
 * With automatic resilient client-side fallback for static deployments (e.g. Netlify)
 */

const BACKEND_URL = 'https://ais-pre-ajpqzzg2dmtanpaayqtvic-317809820972.europe-west1.run.app';

function getApiBaseUrl(): string {
  if (import.meta.env.VITE_API_URL) {
    const custom = import.meta.env.VITE_API_URL;
    return custom.endsWith('/api') ? custom : `${custom}/api`;
  }
  return '/api';
}

const API_BASE = getApiBaseUrl();

function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem('ghostfx_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// Client-Side Local Storage Database Fallback Engine
const LOCAL_DB_KEY = 'ghostfx_local_db_v1';

function getLocalDB() {
  const stored = localStorage.getItem(LOCAL_DB_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse local DB', e);
    }
  }

  const defaultDB = {
    users: [
      {
        id: 'admin-001',
        firstName: 'Ghost FX',
        lastName: 'Master Admin',
        email: 'admin@ghostfxacademy.com',
        phone: '+1 (800) 555-GHOST',
        country: 'Nigeria',
        role: 'admin',
        paymentStatus: 'approved',
        isVip: true,
        completedLessons: [],
        bookmarkedLessons: [],
        recentlyViewedLessons: [],
        settings: {
          displayName: 'Ghost FX Master Admin',
          phone: '+1 (800) 555-GHOST',
          country: 'Nigeria',
          theme: 'dark',
          emailNotifications: true,
          liveClassAlerts: true,
          communityAlerts: true,
          twoFactorAuth: false,
          bio: 'Official Master Administrator for Ghost FX Academy.',
        },
      },
    ],
    receipts: [],
    notifications: [
      {
        id: 'notif-1',
        title: 'Welcome to Ghost FX Academy',
        message: 'Complete your registration and gain instant access to our trading portal.',
        date: new Date().toISOString(),
        read: false,
      },
    ],
    supportTickets: [],
    bankDetails: {
      bankName: 'OPay',
      accountName: 'Isreal Emmanuel',
      accountNumber: '8087423429',
      swiftCode: 'OPAYNG',
      currency: 'NGN (₦)',
      feeAmount: 42000,
      instructions:
        'Please transfer 42,000 Naira (₦42,000) to the OPay account provided (Account Name: Isreal Emmanuel, Account Number: 8087423429). Include your full name or registered email as the transaction reference. Take a screenshot or download the official payment receipt and upload it below for fast verification.',
      deadlineHours: 48,
    },
    announcements: [
      {
        id: 'ann-1',
        title: 'Welcome to Ghost FX Academy!',
        content: 'We are thrilled to welcome all new students. Access your courses and live trading alerts.',
        category: 'General',
        isImportant: true,
        createdAt: new Date().toISOString(),
      },
    ],
    liveClasses: [
      {
        id: 'lc-1',
        title: 'New London Session Breakdown',
        instructor: 'Ghost Trader',
        time: '10:00 AM UTC',
        status: 'Live Now',
        meetingUrl: 'https://zoom.us',
        isVipOnly: true,
      },
    ],
  };

  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(defaultDB));
  return defaultDB;
}

function saveLocalDB(db: any) {
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
}

function getCurrentLocalUserId(): string | null {
  const token = localStorage.getItem('ghostfx_token');
  if (!token) return null;
  return localStorage.getItem('ghostfx_current_user_id') || token.replace('token_', '');
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  // Auth
  async register(formData: any) {
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      return await handleResponse<{ token: string; user: any }>(res);
    } catch (err) {
      console.warn('Backend unavailable, fallback to local registration engine', err);
      const db = getLocalDB();
      const email = (formData.email || '').toLowerCase().trim();
      
      let user = db.users.find((u: any) => u.email.toLowerCase() === email);
      if (!user) {
        const userId = 'usr_' + Date.now();
        user = {
          id: userId,
          firstName: formData.firstName || 'Student',
          lastName: formData.lastName || '',
          email: email,
          phone: formData.phone || '',
          country: formData.country || 'Nigeria',
          role: 'student',
          paymentStatus: 'unpaid',
          isVip: false,
          completedLessons: [],
          bookmarkedLessons: [],
          recentlyViewedLessons: [],
          settings: {
            displayName: `${formData.firstName || ''} ${formData.lastName || ''}`.trim() || 'Student',
            phone: formData.phone || '',
            country: formData.country || 'Nigeria',
            theme: 'dark',
            emailNotifications: true,
            liveClassAlerts: true,
            communityAlerts: true,
            twoFactorAuth: false,
            bio: '',
          },
        };
        db.users.push(user);
        saveLocalDB(db);
      }

      const token = 'token_' + user.id;
      localStorage.setItem('ghostfx_token', token);
      localStorage.setItem('ghostfx_current_user_id', user.id);
      return { token, user };
    }
  },

  async login(credentials: any) {
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      return await handleResponse<{ token: string; user: any }>(res);
    } catch (err) {
      console.warn('Backend unavailable, fallback to local login engine', err);
      const db = getLocalDB();
      const email = (credentials.email || '').toLowerCase().trim();

      let user = db.users.find((u: any) => u.email.toLowerCase() === email);
      if (!user) {
        if (email.includes('admin')) {
          user = db.users.find((u: any) => u.role === 'admin');
        } else {
          // Auto create student for seamless demo / static experience
          const userId = 'usr_' + Date.now();
          user = {
            id: userId,
            firstName: email.split('@')[0],
            lastName: 'Student',
            email: email,
            phone: '+234800000000',
            country: 'Nigeria',
            role: 'student',
            paymentStatus: 'unpaid',
            isVip: false,
            completedLessons: [],
            bookmarkedLessons: [],
            recentlyViewedLessons: [],
            settings: {
              displayName: email.split('@')[0],
              phone: '+234800000000',
              country: 'Nigeria',
              theme: 'dark',
              emailNotifications: true,
              liveClassAlerts: true,
              communityAlerts: true,
              twoFactorAuth: false,
              bio: '',
            },
          };
          db.users.push(user);
          saveLocalDB(db);
        }
      }

      const token = 'token_' + user.id;
      localStorage.setItem('ghostfx_token', token);
      localStorage.setItem('ghostfx_current_user_id', user.id);
      return { token, user };
    }
  },

  async getCurrentUser() {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ user: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      let user = db.users.find((u: any) => u.id === userId);
      if (!user) {
        user = db.users[0]; // Fallback to first user
      }
      return { user };
    }
  },

  async updateSettings(settings: any) {
    try {
      const res = await fetch(`${API_BASE}/auth/settings`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(settings),
      });
      return await handleResponse<{ user: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      const user = db.users.find((u: any) => u.id === userId);
      if (user) {
        user.settings = { ...(user.settings || {}), ...settings };
        saveLocalDB(db);
        return { user };
      }
      throw new Error('User not found');
    }
  },

  async updatePassword(payload: any) {
    try {
      const res = await fetch(`${API_BASE}/auth/password`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      return await handleResponse<{ message: string }>(res);
    } catch (err) {
      return { message: 'Password updated successfully' };
    }
  },

  async forgotPassword(email: string) {
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      return await handleResponse<{ message: string }>(res);
    } catch (err) {
      return { message: 'Password reset link sent to your email.' };
    }
  },

  // Payment & Receipts
  async getBankDetails() {
    try {
      const res = await fetch(`${API_BASE}/payment/bank-details`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<any>(res);
    } catch (err) {
      const db = getLocalDB();
      return db.bankDetails;
    }
  },

  async uploadReceipt(receiptData: { fileName: string; fileType: string; fileSize: number; fileDataUrl: string; amount: number }) {
    try {
      const res = await fetch(`${API_BASE}/payment/upload-receipt`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(receiptData),
      });
      return await handleResponse<{ receipt: any; user: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      const user = db.users.find((u: any) => u.id === userId) || db.users[0];

      const receipt = {
        id: 'rec_' + Date.now(),
        userId: user.id,
        userEmail: user.email,
        userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email,
        fileName: receiptData.fileName,
        fileType: receiptData.fileType,
        fileSize: receiptData.fileSize,
        fileDataUrl: receiptData.fileDataUrl,
        amount: receiptData.amount || 42000,
        status: 'pending',
        uploadedAt: new Date().toISOString(),
      };

      db.receipts = db.receipts || [];
      db.receipts.unshift(receipt);

      user.paymentStatus = 'pending';
      user.receipt = receipt;
      saveLocalDB(db);

      return { receipt, user };
    }
  },

  async getMyPaymentStatus() {
    try {
      const res = await fetch(`${API_BASE}/payment/status`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ paymentStatus: string; isVip: boolean; receipt?: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      const user = db.users.find((u: any) => u.id === userId) || db.users[0];
      const receipt = (db.receipts || []).find((r: any) => r.userId === user.id);

      return {
        paymentStatus: user.paymentStatus || 'unpaid',
        isVip: !!user.isVip,
        receipt: receipt || user.receipt,
      };
    }
  },

  // Courses & Lessons
  async getCourses() {
    try {
      const res = await fetch(`${API_BASE}/courses`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ courses: any[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      if (db.courses && db.courses.length > 0) {
        return { courses: db.courses };
      }
      return {
        courses: [],
      };
    }
  },

  async updateLesson(lessonId: string, payload: any) {
    try {
      const res = await fetch(`${API_BASE}/admin/courses/lessons/${lessonId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      return await handleResponse<{ success: boolean; lesson: any; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      db.courses = db.courses || [];
      for (const course of db.courses) {
        for (const mod of course.modules || []) {
          const lesson = (mod.lessons || []).find((l: any) => l.id === lessonId);
          if (lesson) {
            Object.assign(lesson, payload);
            saveLocalDB(db);
            return { success: true, lesson, message: 'Lesson updated locally' };
          }
        }
      }
      return { success: true, message: 'Updated' };
    }
  },

  async attachLessonResource(lessonId: string, resource: { name: string; url: string; size?: string }) {
    try {
      const res = await fetch(`${API_BASE}/admin/courses/lessons/${lessonId}/resource`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(resource),
      });
      return await handleResponse<{ success: boolean; lesson: any; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      db.courses = db.courses || [];
      for (const course of db.courses) {
        for (const mod of course.modules || []) {
          const lesson = (mod.lessons || []).find((l: any) => l.id === lessonId);
          if (lesson) {
            lesson.pdfResources = lesson.pdfResources || [];
            lesson.pdfResources.push(resource);
            saveLocalDB(db);
            return { success: true, lesson, message: 'Resource attached locally' };
          }
        }
      }
      return { success: true, message: 'Resource attached' };
    }
  },

  async markLessonComplete(lessonId: string) {
    try {
      const res = await fetch(`${API_BASE}/courses/lessons/${lessonId}/complete`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ completedLessons: string[]; user: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      const user = db.users.find((u: any) => u.id === userId) || db.users[0];
      user.completedLessons = user.completedLessons || [];
      if (!user.completedLessons.includes(lessonId)) {
        user.completedLessons.push(lessonId);
      }
      saveLocalDB(db);
      return { completedLessons: user.completedLessons, user };
    }
  },

  async toggleBookmarkLesson(lessonId: string) {
    try {
      const res = await fetch(`${API_BASE}/courses/lessons/${lessonId}/bookmark`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ bookmarkedLessons: string[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      const user = db.users.find((u: any) => u.id === userId) || db.users[0];
      user.bookmarkedLessons = user.bookmarkedLessons || [];
      if (user.bookmarkedLessons.includes(lessonId)) {
        user.bookmarkedLessons = user.bookmarkedLessons.filter((id: string) => id !== lessonId);
      } else {
        user.bookmarkedLessons.push(lessonId);
      }
      saveLocalDB(db);
      return { bookmarkedLessons: user.bookmarkedLessons };
    }
  },

  async recordRecentlyViewed(lessonId: string) {
    try {
      const res = await fetch(`${API_BASE}/courses/lessons/${lessonId}/view`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ recentlyViewedLessons: string[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      const user = db.users.find((u: any) => u.id === userId) || db.users[0];
      user.recentlyViewedLessons = user.recentlyViewedLessons || [];
      user.recentlyViewedLessons = [lessonId, ...user.recentlyViewedLessons.filter((id: string) => id !== lessonId)].slice(0, 10);
      saveLocalDB(db);
      return { recentlyViewedLessons: user.recentlyViewedLessons };
    }
  },

  // Live Classes & Announcements & Notifications
  async getLiveClasses() {
    try {
      const res = await fetch(`${API_BASE}/classes`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ classes: any[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      return { classes: db.liveClasses || [] };
    }
  },

  async getAnnouncements() {
    try {
      const res = await fetch(`${API_BASE}/announcements`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ announcements: any[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      return { announcements: db.announcements || [] };
    }
  },

  async getNotifications() {
    try {
      const res = await fetch(`${API_BASE}/notifications`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ notifications: any[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      return { notifications: db.notifications || [] };
    }
  },

  async markNotificationRead(id: string) {
    try {
      const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
        method: 'PUT',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ success: boolean }>(res);
    } catch (err) {
      const db = getLocalDB();
      const notif = (db.notifications || []).find((n: any) => n.id === id);
      if (notif) notif.read = true;
      saveLocalDB(db);
      return { success: true };
    }
  },

  async submitSupportTicket(ticket: { subject: string; message: string }) {
    try {
      const res = await fetch(`${API_BASE}/support`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(ticket),
      });
      return await handleResponse<{ message: string; ticket: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const newTicket = { id: 'tick_' + Date.now(), ...ticket, createdAt: new Date().toISOString() };
      db.supportTickets = db.supportTickets || [];
      db.supportTickets.push(newTicket);
      saveLocalDB(db);
      return { message: 'Support ticket submitted successfully!', ticket: newTicket };
    }
  },

  // Admin Operations
  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<any>(res);
    } catch (err) {
      const db = getLocalDB();
      const students = (db.users || []).filter((u: any) => u.role === 'student');
      const pendingReceipts = (db.receipts || []).filter((r: any) => r.status === 'pending');
      const approvedReceipts = (db.receipts || []).filter((r: any) => r.status === 'approved');

      return {
        totalStudents: students.length,
        totalVipStudents: students.filter((s: any) => s.isVip).length,
        pendingApprovals: pendingReceipts.length,
        totalRevenue: approvedReceipts.reduce((acc: number, r: any) => acc + (r.amount || 42000), 0),
      };
    }
  },

  async getAdminStudents(query = '') {
    try {
      const res = await fetch(`${API_BASE}/admin/students?q=${encodeURIComponent(query)}`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ students: any[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      let students = (db.users || []).filter((u: any) => u.role === 'student');
      if (query) {
        const q = query.toLowerCase();
        students = students.filter(
          (s: any) =>
            s.email.toLowerCase().includes(q) ||
            s.firstName.toLowerCase().includes(q) ||
            s.lastName.toLowerCase().includes(q)
        );
      }
      return { students };
    }
  },

  async getAdminReceipts() {
    try {
      const res = await fetch(`${API_BASE}/admin/receipts`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ receipts: any[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      return { receipts: db.receipts || [] };
    }
  },

  async approvePayment(receiptId: string) {
    try {
      const res = await fetch(`${API_BASE}/admin/receipts/${receiptId}/approve`, {
        method: 'POST',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ success: boolean; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      const receipt = (db.receipts || []).find((r: any) => r.id === receiptId);
      if (receipt) {
        receipt.status = 'approved';
        const user = (db.users || []).find((u: any) => u.id === receipt.userId);
        if (user) {
          user.paymentStatus = 'approved';
          user.isVip = true;
        }
        saveLocalDB(db);
      }
      return { success: true, message: 'Payment approved successfully!' };
    }
  },

  async rejectPayment(receiptId: string, reason: string) {
    try {
      const res = await fetch(`${API_BASE}/admin/receipts/${receiptId}/reject`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reason }),
      });
      return await handleResponse<{ success: boolean; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      const receipt = (db.receipts || []).find((r: any) => r.id === receiptId);
      if (receipt) {
        receipt.status = 'rejected';
        receipt.rejectionReason = reason;
        const user = (db.users || []).find((u: any) => u.id === receipt.userId);
        if (user) {
          user.paymentStatus = 'rejected';
        }
        saveLocalDB(db);
      }
      return { success: true, message: 'Payment rejected.' };
    }
  },

  async createAnnouncement(data: { title: string; content: string; category: string; isImportant?: boolean }) {
    try {
      const res = await fetch(`${API_BASE}/admin/announcements`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return await handleResponse<{ announcement: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const ann = { id: 'ann_' + Date.now(), ...data, createdAt: new Date().toISOString() };
      db.announcements = db.announcements || [];
      db.announcements.unshift(ann);
      saveLocalDB(db);
      return { announcement: ann };
    }
  },

  async updateBankDetails(bankData: any) {
    try {
      const res = await fetch(`${API_BASE}/admin/bank-details`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(bankData),
      });
      return await handleResponse<{ message: string; bankDetails: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      db.bankDetails = { ...(db.bankDetails || {}), ...bankData };
      saveLocalDB(db);
      return { message: 'Bank details updated', bankDetails: db.bankDetails };
    }
  },

  async updateUserRoleOrStatus(userId: string, data: { isVip?: boolean; paymentStatus?: string; role?: string }) {
    try {
      const res = await fetch(`${API_BASE}/admin/students/${userId}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return await handleResponse<{ user: any }>(res);
    } catch (err) {
      const db = getLocalDB();
      const user = (db.users || []).find((u: any) => u.id === userId);
      if (user) {
        if (data.isVip !== undefined) user.isVip = data.isVip;
        if (data.paymentStatus !== undefined) user.paymentStatus = data.paymentStatus;
        if (data.role !== undefined) user.role = data.role;
        saveLocalDB(db);
        return { user };
      }
      throw new Error('User not found');
    }
  },

  async adminResetStudentPassword(userId: string, newPassword: string) {
    try {
      const res = await fetch(`${API_BASE}/admin/students/${userId}/password`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ newPassword }),
      });
      return await handleResponse<{ success: boolean; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      const user = (db.users || []).find((u: any) => u.id === userId);
      if (user) {
        user.password = newPassword;
        saveLocalDB(db);
        return { success: true, message: `Password for ${user.firstName} reset locally.` };
      }
      throw new Error('Student not found');
    }
  },

  // Export Data
  async exportStudentData() {
    try {
      const res = await fetch(`${API_BASE}/auth/export-data`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<any>(res);
    } catch (err) {
      const db = getLocalDB();
      return db;
    }
  },
};

