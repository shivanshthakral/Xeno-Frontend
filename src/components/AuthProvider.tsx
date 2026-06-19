'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import api from '../services/api';

interface User {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  engagementScore?: number;
  segmentTags?: string[];
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, phone: string) => Promise<void>;
  logout: () => void;
  loginAsReviewer: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const clearError = () => setError(null);

  // Fetch customer profile
  const fetchProfile = async (authToken: string) => {
    try {
      // Set auth header manually for the initial verification call in case interceptor hasn't caught up
      const res = await api.get('/customers/profile', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (res.data.success && res.data.data) {
        setUser(res.data.data);
        setToken(authToken);
        localStorage.setItem('token', authToken);
        return true;
      } else {
        throw new Error('Failed to retrieve profile');
      }
    } catch (err: any) {
      console.warn('[AUTH] Session verification failed:', err.response?.data?.error || err.message);
      logout();
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Check storage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const isPublicPage = pathname === '/' || pathname === '/login' || pathname === '/register';

    if (storedToken) {
      fetchProfile(storedToken);
    } else {
      setLoading(false);
      if (!isPublicPage) {
        router.push('/login');
      }
    }
  }, [pathname]);

  // Set up response interceptor to catch 401s and redirect to login
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (err) => {
        if (err.response && err.response.status === 401) {
          console.warn('[AUTH] 401 Unauthorized detected. Redirecting to login.');
          logout();
        }
        return Promise.reject(err);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success && res.data.data) {
        const { token: userToken, user: userData } = res.data.data;
        localStorage.setItem('token', userToken);
        setToken(userToken);
        setUser(userData);
        router.push('/dashboard');
      } else {
        setError(res.data.message || 'Login failed.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('[AUTH ERROR] Login failed:', err.response?.data?.error || err.message);
      setError(err.response?.data?.error || 'Invalid email or password.');
      setLoading(false);
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string, phone: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password, phone });
      if (res.data.success && res.data.data) {
        const { token: userToken, user: userData } = res.data.data;
        localStorage.setItem('token', userToken);
        setToken(userToken);
        setUser(userData);
        router.push('/dashboard');
      } else {
        setError(res.data.message || 'Registration failed.');
        setLoading(false);
      }
    } catch (err: any) {
      console.error('[AUTH ERROR] Registration failed:', err.response?.data?.error || err.message);
      setError(err.response?.data?.error || 'Registration failed. Verify input details.');
      setLoading(false);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    router.push('/login');
  };

  const loginAsReviewer = async () => {
    setLoading(true);
    setError(null);
    const mockToken = 'mock-firebase-reviewer-AdminUser-reviewer@aipoweredcrm.com';
    try {
      const success = await fetchProfile(mockToken);
      if (success) {
        router.push('/dashboard');
      } else {
        setError('Unable to initialize sandbox reviewer account. Profile check failed.');
      }
    } catch (err: any) {
      setError('Unable to initialize sandbox reviewer account.');
      setLoading(false);
    }
  };

  const isPublicPage = pathname === '/' || pathname === '/login' || pathname === '/register';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-200">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 animate-ping"></div>
          <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 border-r-indigo-500 animate-spin"></div>
        </div>
        <p className="mt-6 text-sm text-slate-400 font-medium tracking-wide">Initializing secure session...</p>
      </div>
    );
  }

  // Prevent flash of protected page content while redirecting
  if (!user && !isPublicPage) {
    return null;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        loginAsReviewer,
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
