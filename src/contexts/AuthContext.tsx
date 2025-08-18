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
      console.log('🚀 Initializing auth state...');
      try {
        const token = storage.getToken();
        const user = storage.getUser();
        console.log('🚀 Found in storage - token:', token ? 'present' : 'null', 'user:', user ? 'present' : 'null');

        if (token) {
          // Verify token is still valid
          console.log('🚀 Verifying token...');
          const isValid = await authAPI.verifyToken(token);
          console.log('🚀 Token valid:', isValid);
          
          if (isValid) {
            // If we have a valid token but no user data, fetch it
            let currentUser = user;
            if (!currentUser) {
              console.log('🚀 Token valid but no user data, fetching...');
              try {
                currentUser = await authAPI.getCurrentUser(token);
                storage.setUser(currentUser); // Store the fetched user data
                console.log('🚀 Fetched and stored user data:', currentUser);
              } catch (userError) {
                console.error('🚀 Failed to fetch user during init:', userError);
              }
            }
            
            setState({
              user: currentUser,
              token,
              isLoading: false,
              isAuthenticated: true,
            });
            console.log('🚀 Auth initialized successfully');
          } else {
            // Token is invalid, clear storage
            console.log('🚀 Token invalid, clearing storage');
            storage.clearAll();
            setState({
              user: null,
              token: null,
              isLoading: false,
              isAuthenticated: false,
            });
          }
        } else {
          console.log('🚀 No token found, user not authenticated');
          // Clear any orphaned user data
          if (user) {
            console.log('🚀 Clearing orphaned user data');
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
        console.error('🚀 Auth initialization error:', error);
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
      
      console.log('🔐 Starting login with credentials:', { username: credentials.username });
      const response = await authAPI.login(credentials);
      console.log('🔐 Full login response:', response);
      
      // Check if response contains token data (handle both 'key' and 'token' field names)
      const token = response.key || response.token;
      if (!token) {
        throw new Error('No token received from server');
      }
      
      let user = response.user;
      
      console.log('🔐 Extracted token:', token ? `${token.substring(0, 10)}...` : 'null');
      console.log('🔐 User data in response:', user);
      
      // If no user data in login response, fetch it separately
      if (!user) {
        console.log('🔐 No user data in login response, fetching separately...');
        try {
          user = await authAPI.getCurrentUser(token);
          console.log('🔐 Fetched user data separately:', user);
        } catch (userError) {
          console.error('🔐 Failed to fetch user data:', userError);
          // Continue with login even if user fetch fails
        }
      }

      // Store in localStorage
      storage.setToken(token);
      if (user) {
        storage.setUser(user);
        console.log('🔐 Stored in localStorage - token and user data');
      } else {
        console.warn('🔐 No user data to store, continuing with token only');
      }

      setState({
        user: user || null,
        token,
        isLoading: false,
        isAuthenticated: true,
      });
      console.log('🔐 Login successful, state updated');
    } catch (error) {
      console.error('🔐 Login error:', error);
      setState(prev => ({ ...prev, isLoading: false }));
      throw error;
    }
  };

  const logout = async (): Promise<void> => {
    console.log('🔐 Starting logout process...');
    try {
      // Perform local logout only (no server API call needed)
      await authAPI.logout();
      
      // Clear all local storage
      storage.clearAll();
      console.log('🔐 Cleared local storage');
      
      // Update state
      setState({
        user: null,
        token: null,
        isLoading: false,
        isAuthenticated: false,
      });
      console.log('🔐 Logout completed successfully');
    } catch (error) {
      console.error('🔐 Logout error:', error);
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
      console.error('Refresh user error:', error);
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