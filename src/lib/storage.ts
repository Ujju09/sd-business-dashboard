/**
 * Secure token storage utility for client-side authentication
 * Uses localStorage for persistence with fallback handling
 */

import { User } from '@/types/auth';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

export const storage = {
  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
      // Also set as cookie for middleware access
      document.cookie = `${TOKEN_KEY}=${token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;
    }
  },

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      // First try localStorage
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) return token;
      
      // Fallback to cookies
      const cookies = document.cookie.split(';');
      const authCookie = cookies.find(cookie => cookie.trim().startsWith(`${TOKEN_KEY}=`));
      return authCookie ? authCookie.split('=')[1] : null;
    }
    return null;
  },

  removeToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      // Remove cookie
      document.cookie = `${TOKEN_KEY}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
    }
  },

  setUser(user: User): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    }
  },

  getUser(): User | null {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem(USER_KEY);
      
      // Handle corrupted or invalid data
      if (!userData || userData === 'undefined' || userData === 'null') {
        console.warn('🔧 Invalid user data in localStorage:', userData);
        localStorage.removeItem(USER_KEY);
        return null;
      }
      
      try {
        const parsedUser = JSON.parse(userData);
        console.log('🔧 Retrieved user from localStorage:', parsedUser);
        return parsedUser;
      } catch (error) {
        console.error('🔧 Failed to parse user data from localStorage:', error, 'Raw data:', userData);
        localStorage.removeItem(USER_KEY); // Clear corrupted data
        return null;
      }
    }
    return null;
  },

  removeUser(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(USER_KEY);
    }
  },

  clearAll(): void {
    this.removeToken();
    this.removeUser();
  },
};