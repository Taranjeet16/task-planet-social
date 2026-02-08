/**
 * Authentication Context
 * 
 * Provides global authentication state and methods:
 * - User session management with JWT tokens
 * - Login/Signup with async API calls
 * - Token persistence in localStorage
 * - Auto-restore session on app load
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { authAPI, getErrorMessage, User } from '../services/api';

// Storage keys for auth persistence
const TOKEN_KEY = 'taskplanet_token';
const USER_KEY = 'taskplanet_user';

// ============= Type Definitions =============

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

// ============= Context =============

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============= Provider Component =============

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Restore session from localStorage on mount
   * Validates that both token and user data exist
   */
  useEffect(() => {
    const restoreSession = () => {
      try {
        const storedToken = localStorage.getItem(TOKEN_KEY);
        const storedUser = localStorage.getItem(USER_KEY);

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setToken(storedToken);
          setUser(parsedUser);
        }
      } catch (error) {
        // Clear corrupted data
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        console.error('Failed to restore session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  /**
   * Save auth data to localStorage and state
   */
  const persistAuth = useCallback((authUser: User, authToken: string) => {
    localStorage.setItem(TOKEN_KEY, authToken);
    localStorage.setItem(USER_KEY, JSON.stringify(authUser));
    setUser(authUser);
    setToken(authToken);
  }, []);

  /**
   * Login with email and password
   * Throws error on failure for form handling
   */
  const login = useCallback(async (email: string, password: string): Promise<void> => {
    try {
      const response = await authAPI.login(email, password);
      persistAuth(response.user, response.token);
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Login failed. Please try again.'));
    }
  }, [persistAuth]);

  /**
   * Register new account
   * Throws error on failure for form handling
   */
  const signup = useCallback(async (username: string, email: string, password: string): Promise<void> => {
    try {
      const response = await authAPI.signup(username, email, password);
      persistAuth(response.user, response.token);
    } catch (error) {
      throw new Error(getErrorMessage(error, 'Signup failed. Please try again.'));
    }
  }, [persistAuth]);

  /**
   * Clear auth state and redirect to login
   */
  const logout = useCallback((): void => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
    setToken(null);
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    isLoading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ============= Hook =============

/**
 * Custom hook to access auth context
 * Must be used within AuthProvider
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
