import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import {
  apiService,
  clearLegacyStorage,
  setAccessToken,
  setAuthFailureHandler,
} from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, user: User) => void;
  logout: () => Promise<void> | void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    clearLegacyStorage();
    setAuthFailureHandler(() => {
      if (isMounted) {
        setToken(null);
        setUser(null);
      }
    });

    const bootstrapSession = async () => {
      try {
        const session = await apiService.auth.refresh();
        if (isMounted) {
          setAccessToken(session.access_token);
          setToken(session.access_token);
          setUser(session.user);
        }
      } catch {
        if (isMounted) {
          setAccessToken(null);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    bootstrapSession();

    return () => {
      isMounted = false;
      setAuthFailureHandler(null);
    };
  }, []);

  const login = (newToken: string, newUser: User) => {
    clearLegacyStorage();
    setAccessToken(newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await apiService.auth.logout();
    } catch {
      // Proceed with local cleanup even if server cookie revocation fails
    } finally {
      setAccessToken(null);
      clearLegacyStorage();
      setToken(null);
      setUser(null);
      window.location.href = '/login';
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        logout,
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
