'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../supabase/client';

interface StaffUser {
  email: string;
  name: string;
  role: 'staff' | 'manager';
}

interface StaffAuthContextType {
  user: StaffUser | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const StaffAuthContext = createContext<StaffAuthContextType | undefined>(undefined);

export const StaffAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check local session
    try {
      const stored = localStorage.getItem('tabletaste_staff_session');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true);

    // If Supabase Auth is configured, attempt Supabase login
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password: pass,
        });

        if (error) {
          setLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          const staffUser: StaffUser = {
            email: data.user.email || email,
            name: data.user.user_metadata?.name || 'Staff Member',
            role: 'staff',
          };
          setUser(staffUser);
          localStorage.setItem('tabletaste_staff_session', JSON.stringify(staffUser));
          setLoading(false);
          return { success: true };
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Login failed';
        console.warn('Supabase auth failed, checking standard staff credentials:', err);
      }
    }

    // Default MVP staff login credentials
    if (
      (email.trim().toLowerCase() === 'staff@spicegarden.com' || email.trim().toLowerCase() === 'admin@spicegarden.com') &&
      pass === 'admin123'
    ) {
      const staffUser: StaffUser = {
        email: email.trim(),
        name: email.startsWith('admin') ? 'Restaurant Manager' : 'Front Desk Staff',
        role: email.startsWith('admin') ? 'manager' : 'staff',
      };
      setUser(staffUser);
      localStorage.setItem('tabletaste_staff_session', JSON.stringify(staffUser));
      setLoading(false);
      return { success: true };
    }

    setLoading(false);
    return {
      success: false,
      error: 'Invalid credentials. Use staff@spicegarden.com / admin123',
    };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error(err);
      }
    }
    setUser(null);
    localStorage.removeItem('tabletaste_staff_session');
  };

  return (
    <StaffAuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </StaffAuthContext.Provider>
  );
};

export const useStaffAuth = () => {
  const context = useContext(StaffAuthContext);
  if (!context) {
    throw new Error('useStaffAuth must be used within StaffAuthProvider');
  }
  return context;
};
