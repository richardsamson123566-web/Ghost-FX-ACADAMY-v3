/**
 * Ghost FX Academy - Frontend API Client
 */

const BACKEND_URL = 'https://ais-pre-ajpqzzg2dmtanpaayqtvic-317809820972.europe-west1.run.app';

function getApiBaseUrl(): string {
  // If custom env var is provided
  if (import.meta.env.VITE_API_URL) {
    const custom = import.meta.env.VITE_API_URL;
    return custom.endsWith('/api') ? custom : `${custom}/api`;
  }

  // If running on static hosting providers like Netlify, Vercel, GitHub Pages, etc.
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (
      hostname.includes('netlify.app') ||
      hostname.includes('vercel.app') ||
      hostname.includes('github.io') ||
      hostname.includes('surge.sh')
    ) {
      return `${BACKEND_URL}/api`;
    }
  }

  // Default relative path for full-stack deployment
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
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });
    return handleResponse<{ token: string; user: any }>(res);
  },

  async login(credentials: any) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    return handleResponse<{ token: string; user: any }>(res);
  },

  async getCurrentUser() {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ user: any }>(res);
  },

  async updateSettings(settings: any) {
    const res = await fetch(`${API_BASE}/auth/settings`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(settings),
    });
    return handleResponse<{ user: any }>(res);
  },

  async updatePassword(payload: any) {
    const res = await fetch(`${API_BASE}/auth/password`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
    return handleResponse<{ message: string }>(res);
  },

  async forgotPassword(email: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse<{ message: string }>(res);
  },

  // Payment & Receipts
  async getBankDetails() {
    const res = await fetch(`${API_BASE}/payment/bank-details`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<any>(res);
  },

  async uploadReceipt(receiptData: { fileName: string; fileType: string; fileSize: number; fileDataUrl: string; amount: number }) {
    const res = await fetch(`${API_BASE}/payment/upload-receipt`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(receiptData),
    });
    return handleResponse<{ receipt: any; user: any }>(res);
  },

  async getMyPaymentStatus() {
    const res = await fetch(`${API_BASE}/payment/status`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ paymentStatus: string; isVip: boolean; receipt?: any }>(res);
  },

  // Courses & Lessons
  async getCourses() {
    const res = await fetch(`${API_BASE}/courses`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ courses: any[] }>(res);
  },

  async markLessonComplete(lessonId: string) {
    const res = await fetch(`${API_BASE}/courses/lessons/${lessonId}/complete`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ completedLessons: string[]; user: any }>(res);
  },

  async toggleBookmarkLesson(lessonId: string) {
    const res = await fetch(`${API_BASE}/courses/lessons/${lessonId}/bookmark`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ bookmarkedLessons: string[] }>(res);
  },

  async recordRecentlyViewed(lessonId: string) {
    const res = await fetch(`${API_BASE}/courses/lessons/${lessonId}/view`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ recentlyViewedLessons: string[] }>(res);
  },

  // Live Classes & Assignments & Announcements
  async getLiveClasses() {
    const res = await fetch(`${API_BASE}/classes`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ classes: any[] }>(res);
  },

  async getAnnouncements() {
    const res = await fetch(`${API_BASE}/announcements`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ announcements: any[] }>(res);
  },

  async getNotifications() {
    const res = await fetch(`${API_BASE}/notifications`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ notifications: any[] }>(res);
  },

  async markNotificationRead(id: string) {
    const res = await fetch(`${API_BASE}/notifications/${id}/read`, {
      method: 'PUT',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ success: boolean }>(res);
  },

  async submitSupportTicket(ticket: { subject: string; message: string }) {
    const res = await fetch(`${API_BASE}/support`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(ticket),
    });
    return handleResponse<{ message: string; ticket: any }>(res);
  },

  // Admin Operations
  async getAdminStats() {
    const res = await fetch(`${API_BASE}/admin/stats`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<any>(res);
  },

  async getAdminStudents(query = '') {
    const res = await fetch(`${API_BASE}/admin/students?q=${encodeURIComponent(query)}`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ students: any[] }>(res);
  },

  async getAdminReceipts() {
    const res = await fetch(`${API_BASE}/admin/receipts`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<{ receipts: any[] }>(res);
  },

  async approvePayment(receiptId: string) {
    const res = await fetch(`${API_BASE}/admin/receipts/${receiptId}/approve`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async rejectPayment(receiptId: string, reason: string) {
    const res = await fetch(`${API_BASE}/admin/receipts/${receiptId}/reject`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    });
    return handleResponse<{ success: boolean; message: string }>(res);
  },

  async createAnnouncement(data: { title: string; content: string; category: string; isImportant?: boolean }) {
    const res = await fetch(`${API_BASE}/admin/announcements`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<{ announcement: any }>(res);
  },

  async updateBankDetails(bankData: any) {
    const res = await fetch(`${API_BASE}/admin/bank-details`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(bankData),
    });
    return handleResponse<{ message: string; bankDetails: any }>(res);
  },

  async updateUserRoleOrStatus(userId: string, data: { isVip?: boolean; paymentStatus?: string; role?: string }) {
    const res = await fetch(`${API_BASE}/admin/students/${userId}`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleResponse<{ user: any }>(res);
  },

  // Export Data
  async exportStudentData() {
    const res = await fetch(`${API_BASE}/auth/export-data`, {
      headers: getAuthHeaders(),
    });
    return handleResponse<any>(res);
  },
};
