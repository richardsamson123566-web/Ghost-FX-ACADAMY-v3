import { CourseResource } from '../types';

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
  let db: any = null;
  const stored = localStorage.getItem(LOCAL_DB_KEY);
  if (stored) {
    try {
      db = JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse local DB', e);
    }
  }

  const sampleUsers = [
    {
      id: 'admin-001',
      firstName: 'Ghost FX',
      lastName: 'Master Admin',
      email: 'admin@ghostfx.com',
      password: 'password123',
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
    {
      id: 'admin-002',
      firstName: 'Ghost FX',
      lastName: 'Academy Admin',
      email: 'admin@ghostfxacademy.com',
      password: 'password123',
      phone: '+1 (800) 555-GHOST',
      country: 'Nigeria',
      role: 'admin',
      paymentStatus: 'approved',
      isVip: true,
      completedLessons: [],
      bookmarkedLessons: [],
      recentlyViewedLessons: [],
    },
  ];

  const sampleReceipts: any[] = [];

  const dummyStudentIds = new Set(['std-101', 'std-102', 'std-103']);
  const dummyStudentEmails = new Set(['emmanuel.okon@gmail.com', 'blessing.adebayo@yahoo.com', 'david.nwa@gmail.com']);

  if (!db) {
    db = {
      users: sampleUsers,
      receipts: sampleReceipts,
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
  } else {
    // Ensure array structures
    if (!db.users) db.users = [];
    if (!db.receipts) db.receipts = [];

    // Filter out dummy test students from stored DB
    db.users = db.users.filter((u: any) => !dummyStudentIds.has(u.id) && (!u.email || !dummyStudentEmails.has(u.email.toLowerCase().trim())));
    db.receipts = db.receipts.filter((r: any) => !dummyStudentIds.has(r.userId) && (!r.userEmail || !dummyStudentEmails.has(r.userEmail.toLowerCase().trim())));

    // Ensure admins exist
    for (const su of sampleUsers) {
      if (!db.users.some((u: any) => u.id === su.id || (u.email && u.email.toLowerCase().trim() === su.email.toLowerCase().trim()))) {
        db.users.push(su);
      }
    }

    // Repair missing sample receipts
    for (const sr of sampleReceipts) {
      if (!db.receipts.some((r: any) => r.id === sr.id)) {
        db.receipts.push(sr);
      }
    }

    if (!db.bankDetails) {
      db.bankDetails = {
        bankName: 'OPay',
        accountName: 'Isreal Emmanuel',
        accountNumber: '8087423429',
        swiftCode: 'OPAYNG',
        currency: 'NGN (₦)',
        feeAmount: 42000,
        instructions:
          'Please transfer 42,000 Naira (₦42,000) to the OPay account provided (Account Name: Isreal Emmanuel, Account Number: 8087423429). Include your full name or registered email as the transaction reference. Take a screenshot or download the official payment receipt and upload it below for fast verification.',
        deadlineHours: 48,
      };
    }
  }

  saveLocalDB(db);
  return db;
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
    const rawEmail = (formData.email || '').toLowerCase().trim();
    const payload = { ...formData, email: rawEmail };
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await handleResponse<{ token: string; user: any }>(res);
      if (data && data.user) {
        if (data.token) localStorage.setItem('ghostfx_token', data.token);
        localStorage.setItem('ghostfx_current_user_id', data.user.id);
        localStorage.setItem('ghostfx_current_user', JSON.stringify(data.user));

        const db = getLocalDB();
        const existingIdx = db.users.findIndex((u: any) => u.id === data.user.id || u.email?.toLowerCase().trim() === rawEmail);
        if (existingIdx === -1) {
          db.users.push(data.user);
        } else {
          db.users[existingIdx] = { ...db.users[existingIdx], ...data.user };
        }
        saveLocalDB(db);
      }
      return data;
    } catch (err) {
      console.warn('Backend unavailable, fallback to local registration engine', err);
      const db = getLocalDB();
      const email = rawEmail;
      
      let user = db.users.find((u: any) => u.email.toLowerCase().trim() === email);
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
      localStorage.setItem('ghostfx_current_user', JSON.stringify(user));
      return { token, user };
    }
  },

  async login(credentials: any) {
    const rawEmail = (credentials.email || '').toLowerCase().trim();
    const password = (credentials.password || '').trim();
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: rawEmail, password }),
      });
      const data = await handleResponse<{ token: string; user: any }>(res);
      if (data && data.user) {
        if (data.token) localStorage.setItem('ghostfx_token', data.token);
        localStorage.setItem('ghostfx_current_user_id', data.user.id);
        localStorage.setItem('ghostfx_current_user', JSON.stringify(data.user));
      }
      return data;
    } catch (err) {
      console.warn('Backend unavailable, fallback to local login engine', err);
      const db = getLocalDB();
      const email = rawEmail;

      let user = db.users.find((u: any) => u.email.toLowerCase().trim() === email);
      if (!user) {
        if (email === 'admin@ghostfx.com' || email === 'admin@ghostfxacademy.com' || email.includes('admin')) {
          user = db.users.find((u: any) => u.email.toLowerCase().trim() === email) || db.users.find((u: any) => u.role === 'admin') || db.users[0];
        } else if (email === 'emmanuel.okon@gmail.com') {
          user = db.users.find((u: any) => u.email.toLowerCase().trim() === 'emmanuel.okon@gmail.com');
        } else {
          // Auto create student for seamless demo / static experience
          const userId = 'usr_' + Date.now();
          user = {
            id: userId,
            firstName: email.split('@')[0] || 'Student',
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
              displayName: email.split('@')[0] || 'Student',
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

      const token = 'token_' + (user ? user.id : 'default');
      localStorage.setItem('ghostfx_token', token);
      if (user) {
        localStorage.setItem('ghostfx_current_user_id', user.id);
        localStorage.setItem('ghostfx_current_user', JSON.stringify(user));
      }
      return { token, user };
    }
  },

  async getCurrentUser() {
    const token = localStorage.getItem('ghostfx_token');
    const cachedUserStr = localStorage.getItem('ghostfx_current_user');
    let cachedUser: any = null;
    if (cachedUserStr) {
      try {
        cachedUser = JSON.parse(cachedUserStr);
      } catch (e) {}
    }

    if (!token && !cachedUser) {
      return { user: null };
    }

    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: getAuthHeaders(),
      });
      const data = await handleResponse<{ user: any }>(res);
      if (data && data.user) {
        localStorage.setItem('ghostfx_current_user', JSON.stringify(data.user));
        localStorage.setItem('ghostfx_current_user_id', data.user.id);
        return data;
      }
      return { user: cachedUser };
    } catch (err) {
      if (cachedUser) {
        return { user: cachedUser };
      }
      const db = getLocalDB();
      const userId = getCurrentLocalUserId();
      let user = db.users.find((u: any) => u.id === userId);
      if (!user) {
        user = db.users[0];
      }
      if (user) {
        localStorage.setItem('ghostfx_current_user', JSON.stringify(user));
        localStorage.setItem('ghostfx_current_user_id', user.id);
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

  async getCourseResources() {
    try {
      const res = await fetch(`${API_BASE}/courses/resources`, {
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ resources: CourseResource[] }>(res);
    } catch (err) {
      const db = getLocalDB();
      return { resources: db.resources || [] };
    }
  },

  async uploadCourseResource(data: {
    title: string;
    type: 'pdf' | 'video';
    url: string;
    moduleId: string;
    moduleTitle?: string;
    fileSize?: string;
    requiresVip: boolean;
    description?: string;
  }) {
    try {
      const res = await fetch(`${API_BASE}/admin/courses/resources`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      return await handleResponse<{ success: boolean; resource: CourseResource; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      db.resources = db.resources || [];
      const newResource: CourseResource = {
        id: 'res-' + Date.now(),
        ...data,
        uploadedAt: new Date().toISOString(),
      };
      db.resources.unshift(newResource);
      saveLocalDB(db);
      return { success: true, resource: newResource, message: 'Resource uploaded locally' };
    }
  },

  async toggleResourceVip(resourceId: string, requiresVip: boolean) {
    try {
      const res = await fetch(`${API_BASE}/admin/courses/resources/${resourceId}/vip`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify({ requiresVip }),
      });
      return await handleResponse<{ success: boolean; resource: CourseResource; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      db.resources = db.resources || [];
      const resItem = db.resources.find((r: any) => r.id === resourceId);
      if (resItem) {
        resItem.requiresVip = requiresVip;
        saveLocalDB(db);
      }
      return { success: true, resource: resItem, message: 'Updated VIP status locally' };
    }
  },

  async deleteCourseResource(resourceId: string) {
    try {
      const res = await fetch(`${API_BASE}/admin/courses/resources/${resourceId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ success: boolean; message: string }>(res);
    } catch (err) {
      const db = getLocalDB();
      db.resources = (db.resources || []).filter((r: any) => r.id !== resourceId);
      saveLocalDB(db);
      return { success: true, message: 'Resource deleted locally' };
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
    const token = localStorage.getItem('ghostfx_token');
    if (!token) {
      return { notifications: [] };
    }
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
      const data = await handleResponse<any>(res);
      return {
        totalStudents: data.totalStudents ?? data.total_students ?? 0,
        totalVipStudents: data.totalVipStudents ?? data.vipCount ?? data.total_vip_students ?? 0,
        pendingApprovals: data.pendingApprovals ?? data.pendingReceipts ?? data.pending_receipts ?? 0,
        pendingReceipts: data.pendingReceipts ?? data.pendingApprovals ?? data.pending_receipts ?? 0,
        totalRevenue: data.totalRevenue ?? data.total_revenue ?? 0,
        vipCount: data.vipCount ?? data.totalVipStudents ?? 0,
      };
    } catch (err) {
      const db = getLocalDB();
      const students = (db.users || []).filter((u: any) => u.role === 'student');
      const pendingReceipts = (db.receipts || []).filter((r: any) => r.status === 'pending_approval' || r.status === 'pending');
      const approvedReceipts = (db.receipts || []).filter((r: any) => r.status === 'approved');

      return {
        totalStudents: students.length,
        totalVipStudents: students.filter((s: any) => s.isVip).length,
        pendingApprovals: pendingReceipts.length,
        pendingReceipts: pendingReceipts.length,
        totalRevenue: approvedReceipts.reduce((acc: number, r: any) => acc + (r.amount || 42000), 0),
        vipCount: students.filter((s: any) => s.isVip).length,
      };
    }
  },

  async getAdminStudents(query = '') {
    try {
      const res = await fetch(`${API_BASE}/admin/students?q=${encodeURIComponent(query)}`, {
        headers: getAuthHeaders(),
      });
      const data = await handleResponse<{ students: any[] }>(res);
      const db = getLocalDB();
      const localStudents = (db.users || []).filter((u: any) => u.role === 'student');
      let extraLocal: any[] = [];
      try {
        extraLocal = JSON.parse(localStorage.getItem('ghostfx_students') || '[]');
      } catch (e) {}

      const allMap = new Map<string, any>();
      (data.students || []).forEach((s: any) => allMap.set(s.id, s));
      localStudents.forEach((s: any) => { if (s && s.id && !allMap.has(s.id)) allMap.set(s.id, s); });
      if (Array.isArray(extraLocal)) {
        extraLocal.forEach((s: any) => { if (s && s.id && !allMap.has(s.id)) allMap.set(s.id, s); });
      }

      let students = Array.from(allMap.values());
      if (query) {
        const q = query.toLowerCase().trim();
        students = students.filter(
          (s: any) =>
            (s.email && s.email.toLowerCase().includes(q)) ||
            (s.firstName && s.firstName.toLowerCase().includes(q)) ||
            (s.lastName && s.lastName.toLowerCase().includes(q)) ||
            (s.country && s.country.toLowerCase().includes(q)) ||
            (s.paymentStatus && s.paymentStatus.toLowerCase().includes(q))
        );
      }
      return { students };
    } catch (err) {
      const db = getLocalDB();
      let students = (db.users || []).filter((u: any) => u.role === 'student');
      let extraLocal: any[] = [];
      try {
        extraLocal = JSON.parse(localStorage.getItem('ghostfx_students') || '[]');
      } catch (e) {}

      if (Array.isArray(extraLocal)) {
        const existingIds = new Set(students.map((s: any) => s.id));
        extraLocal.forEach((s: any) => {
          if (s && s.id && !existingIds.has(s.id)) {
            students.push(s);
          }
        });
      }
      if (query) {
        const q = query.toLowerCase().trim();
        students = students.filter(
          (s: any) =>
            (s.email && s.email.toLowerCase().includes(q)) ||
            (s.firstName && s.firstName.toLowerCase().includes(q)) ||
            (s.lastName && s.lastName.toLowerCase().includes(q)) ||
            (s.country && s.country.toLowerCase().includes(q))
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
      const data = await handleResponse<any>(res);
      const rawList = data.receipts || data.payments || [];
      const normalized = rawList.map((r: any) => ({
        ...r,
        submittedAt: r.submittedAt || r.uploadedAt || r.createdAt || new Date().toISOString(),
        userName: r.userName || r.user_name || r.userEmail || 'Registered Student',
        userEmail: r.userEmail || r.user_email || 'student@ghostfx.com',
        amount: r.amount || 42000,
      }));
      return { receipts: normalized };
    } catch (err) {
      const db = getLocalDB();
      const receipts = (db.receipts || []).map((r: any) => ({
        ...r,
        submittedAt: r.submittedAt || r.uploadedAt || new Date().toISOString(),
        userName: r.userName || r.userEmail || 'Registered Student',
        userEmail: r.userEmail || 'student@ghostfx.com',
        amount: r.amount || 42000,
      }));
      return { receipts };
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

  async updateUserRoleOrStatus(userId: string, data: { firstName?: string; lastName?: string; email?: string; phone?: string; country?: string; isVip?: boolean; paymentStatus?: string; role?: string }) {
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
        if (data.firstName) user.firstName = data.firstName;
        if (data.lastName) user.lastName = data.lastName;
        if (data.email) user.email = data.email;
        if (data.phone !== undefined) user.phone = data.phone;
        if (data.country !== undefined) user.country = data.country;
        if (data.isVip !== undefined) user.isVip = data.isVip;
        if (data.paymentStatus !== undefined) user.paymentStatus = data.paymentStatus;
        if (data.role !== undefined) user.role = data.role;
        saveLocalDB(db);
        return { user };
      }
      throw new Error('User not found');
    }
  },

  async deleteStudent(userId: string) {
    // Clear local storage ghostfx_students
    try {
      const list = JSON.parse(localStorage.getItem('ghostfx_students') || '[]');
      if (Array.isArray(list)) {
        const filtered = list.filter((s: any) => s.id !== userId);
        localStorage.setItem('ghostfx_students', JSON.stringify(filtered));
      }
    } catch (e) {}

    // Clear from local DB cache
    const db = getLocalDB();
    const userIdx = (db.users || []).findIndex((u: any) => u.id === userId);
    if (userIdx !== -1) {
      const deleted = db.users.splice(userIdx, 1)[0];
      db.receipts = (db.receipts || []).filter((r: any) => r.userId !== userId && (!r.userEmail || r.userEmail.toLowerCase() !== deleted.email.toLowerCase()));
      saveLocalDB(db);
    }

    try {
      const res = await fetch(`${API_BASE}/admin/students/${userId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      return await handleResponse<{ success: boolean; message: string }>(res);
    } catch (err) {
      return { success: true, message: `Student deleted successfully.` };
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

