'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthContextType, AuthState, LoginCredentials } from '@/types/auth';
import { authAPI } from '@/lib/api';
import { storage } from '@/lib/storage';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Initialize auth state from storage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = storage.getToken();
        const user = storage.getUser();

        if (token) {
          // Verify token is still valid
          const isValid = await authAPI.verifyToken(token);
          
          if (isValid) {
            // If we have a valid token but no user data, fetch it
            let currentUser = user;
            if (!currentUser) {
              try {
                currentUser = await authAPI.getCurrentUser(token);
                storage.setUser(currentUser); // Store the fetched user data
              } catch (userError) {
                // Continue without user data if fetch fails
              }
            }
            
            setState({
              user: currentUser,
              token,
              isLoading: false,
              isAuthenticated: true,
            });
          } else {
            // Token is invalid, clear storage
            storage.clearAll();
            setState({
              user: null,
              token: null,
              isLoading: false,
              isAuthenticated: false,
            });
          }
        } else {
          // Clear any orphaned user data
          if (user) {
            storage.removeUser();
          }
          setState({
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
          });
        }
      } catch (error) {
        storage.clearAll();
        setState({
          user: null,
          token: null,
          isLoading: false,
          isAuthenticated: false,
        });
      }
    };

    initializeAuth();
  }, []);

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const response = await authAPI.login(credentials);
      
      // Check if response contains token data (handle both 'key' and 'token' field names)
      const token = response.key || response.token;
      if (!token) {
        throw new Error('No token received from server');
      }
      
      let user = response.user;
      
      // If no user data in login response, fetch it separately
      if (!user) {
        try {
          user = await authAPI.getCurrentUser(token);
        } catch (userError) {
          // Continue with login even if user fetch fails
        }
      }

      // Store in localStorage
      storage.setToken(token);
      if (user) {
        storage.setUser(user);
      }

      setState({
        user: user || null,
        token,
        isLoading: false,
        isAuthenticated: true,
      });
    } catch (error) {
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      // Perform local logout only (no server API call needed)
      await authAPI.logout();
      
      // Clear all local storage
      storage.clearAll();
      
      // Update state
      setState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
    } catch (error) {
      // Ensure cleanup even if something goes wrong
      storage.clearAll();
      setState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
    }
  };

  const refreshUser = async (): Promise<void> => {
    if (!state.token) return;

    try {
      const user = await authAPI.getCurrentUser(state.token);
      storage.setUser(user);
      setState(prev => ({ ...prev, user }));
    } catch (error) {
      // If refresh fails, logout
      await logout();
    }
  };

  const value: AuthContextType = {
    ...state,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}