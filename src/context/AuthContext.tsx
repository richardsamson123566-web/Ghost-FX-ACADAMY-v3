import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Notification, PaymentStatus } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAuthenticated: boolean;
  isVip: boolean;
  isAdmin: boolean;
  paymentStatus: PaymentStatus;
  notifications: Notification[];
  unreadCount: number;
  login: (credentials: any) => Promise<User>;
  register: (formData: any) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('ghostfx_token'));
  const [loading, setLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const refreshUser = async () => {
    try {
      const currentToken = localStorage.getItem('ghostfx_token');
      if (!currentToken) {
        setUser(null);
        setLoading(false);
        return;
      }
      const res = await api.getCurrentUser();
      setUser(res.user);
      await fetchNotifications();
    } catch (err) {
      console.warn('Session check failed or expired:', err);
      localStorage.removeItem('ghostfx_token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      if (localStorage.getItem('ghostfx_token')) {
        const res = await api.getNotifications();
        setNotifications(res.notifications || []);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (credentials: any): Promise<User> => {
    const res = await api.login(credentials);
    localStorage.setItem('ghostfx_token', res.token);
    setToken(res.token);
    setUser(res.user);
    fetchNotifications().catch((err) => console.error('Background notifications fetch error:', err));
    return res.user;
  };

  const register = async (formData: any): Promise<User> => {
    const res = await api.register(formData);
    localStorage.setItem('ghostfx_token', res.token);
    setToken(res.token);
    setUser(res.user);
    if (res.user) {
      try {
        const existing = JSON.parse(localStorage.getItem('ghostfx_students') || '[]');
        const list = Array.isArray(existing) ? existing : [];
        if (!list.some((u: any) => u.id === res.user.id || u.email?.toLowerCase() === res.user.email?.toLowerCase())) {
          list.push(res.user);
          localStorage.setItem('ghostfx_students', JSON.stringify(list));
        }
      } catch (e) {
        console.error('Failed to sync student to ghostfx_students:', e);
      }
    }
    fetchNotifications().catch((err) => console.error('Background notifications fetch error:', err));
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('ghostfx_token');
    localStorage.removeItem('ghostfx_current_user_id');
    setToken(null);
    setUser(null);
    setNotifications([]);
  };

  const markNotificationRead = async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const isAuthenticated = !!user;
  const isVip = !!(user && (user.isVip || user.role === 'admin'));
  const isAdmin = !!(user && user.role === 'admin');
  const paymentStatus: PaymentStatus = user ? user.paymentStatus : 'unpaid';
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isVip,
        isAdmin,
        paymentStatus,
        notifications,
        unreadCount,
        login,
        register,
        logout,
        refreshUser,
        fetchNotifications,
        markNotificationRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
