import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import {
  Branch,
  BranchDetail,
  Employee,
  StockItem,
  Alert,
  ManagerUser,
  User,
  MonthlyFinance,
  BranchFinancialHistory,
  ComparativeAnalytics,
  BranchFinances,
} from '../types';

declare module 'axios' {
  export interface AxiosRequestConfig {
    _retry?: boolean;
    _skipAuthRefresh?: boolean;
  }
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}

const rawUrl = (import.meta.env.VITE_API_URL || '').trim();

function getApiBaseUrl(): string {
  if (!rawUrl) {
    // Default to '/api' (Vite dev proxy and Docker Nginx proxy)
    return '/api';
  }
  // Remove accidental trailing slashes
  const cleanUrl = rawUrl.replace(/\/+$/, '');
  // Use directly if it already ends with /api
  if (cleanUrl.endsWith('/api')) {
    return cleanUrl;
  }
  // If a base URL without /api was provided (e.g. https://branchview.onrender.com), append /api
  return `${cleanUrl}/api`;
}

const API_BASE = getApiBaseUrl();

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<TokenResponse> | null = null;
let authFailureHandler: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setAuthFailureHandler(handler: (() => void) | null): void {
  authFailureHandler = handler;
}

export function clearLegacyStorage(): void {
  try {
    localStorage.removeItem('branchview_token');
    localStorage.removeItem('branchview_user');
  } catch {
    // Ignore storage access errors in restricted browser contexts
  }
}

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

async function refreshSession(): Promise<TokenResponse> {
  if (!refreshPromise) {
    refreshPromise = api
      .post<TokenResponse>('/auth/refresh', undefined, { _skipAuthRefresh: true })
      .then((res) => {
        inMemoryAccessToken = res.data.access_token;
        return res.data;
      })
      .catch((err) => {
        inMemoryAccessToken = null;
        throw err;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

function isAuthEndpoint(url?: string): boolean {
  if (!url) return false;
  return (
    url.startsWith('/auth/login') ||
    url.startsWith('/auth/refresh') ||
    url.startsWith('/auth/logout')
  );
}

// Request interceptor for in-memory Bearer token
api.interceptors.request.use((config) => {
  if (inMemoryAccessToken && config.headers) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  return config;
});

// Response interceptor for silent refresh on 401 and auth failure cleanup
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest._skipAuthRefresh &&
      !isAuthEndpoint(originalRequest.url)
    ) {
      originalRequest._retry = true;
      try {
        const refreshed = await refreshSession();
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${refreshed.access_token}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        inMemoryAccessToken = null;
        clearLegacyStorage();
        authFailureHandler?.();
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const apiService = {
  // Auth
  auth: {
    login: async (credentials: { username: string; password: string }) => {
      const res = await api.post<TokenResponse>('/auth/login', credentials);
      return res.data;
    },
    refresh: refreshSession,
    logout: async () => {
      await api.post<{ message: string }>('/auth/logout', undefined, { _skipAuthRefresh: true });
    },
    getMe: async () => {
      const res = await api.get<User>('/auth/me');
      return res.data;
    },
  },

  // Branches
  branches: {
    getAll: async (params?: { q?: string; filter_type?: 'all' | 'operational' | 'with_alerts' }) => {
      const res = await api.get<Branch[]>('/branches', { params });
      return res.data;
    },
    getById: async (id: number) => {
      const res = await api.get<BranchDetail>(`/branches/${id}`);
      return res.data;
    },
    compare: async (ids: number[]) => {
      const res = await api.get<BranchDetail[]>('/branches/compare', {
        params: { ids: ids.join(',') },
      });
      return res.data;
    },
    compareAnalytics: async (ids: number[], months: number = 12) => {
      const res = await api.get<ComparativeAnalytics>('/branches/compare/analytics', {
        params: { ids: ids.join(','), months },
      });
      return res.data;
    },
    create: async (data: {
      address: string;
      manager_id?: number | null;
      monthly_sales: number;
      annual_sales: number;
      monthly_net_profit: number;
      annual_net_profit: number;
    }) => {
      const res = await api.post<Branch>('/branches', data);
      return res.data;
    },
    delete: async (id: number) => {
      const res = await api.delete<{ message: string }>(`/branches/${id}`);
      return res.data;
    },
  },

  // Stock
  stock: {
    getByBranch: async (branchId: number) => {
      const res = await api.get<StockItem[]>(`/branches/${branchId}/stock`);
      return res.data;
    },
    updateQuantity: async (branchId: number, stockId: number, quantity: number) => {
      const res = await api.put<StockItem>(`/branches/${branchId}/stock/${stockId}`, { quantity });
      return res.data;
    },
  },

  // Finances
  finances: {
    getByBranch: async (branchId: number) => {
      const res = await api.get<BranchFinances>(`/branches/${branchId}/finances`);
      return res.data;
    },
    getHistory: async (branchId: number, months: number = 12) => {
      const res = await api.get<BranchFinancialHistory>(`/branches/${branchId}/finances/history`, {
        params: { months },
      });
      return res.data;
    },
    updateCurrent: async (
      branchId: number,
      data: {
        sales: number;
        cost_of_sales: number;
        operating_expenses: number;
        year?: number;
        month?: number;
      }
    ) => {
      const res = await api.put<MonthlyFinance>(`/branches/${branchId}/finances/current`, data);
      return res.data;
    },
    update: async (
      branchId: number,
      data: {
        monthly_sales: number;
        monthly_cost_of_sales?: number;
        monthly_operating_expenses?: number;
        annual_sales?: number;
        monthly_net_profit?: number;
        annual_net_profit?: number;
      }
    ) => {
      const res = await api.put<BranchFinances>(`/branches/${branchId}/finances`, data);
      return res.data;
    },
  },

  // Employees
  employees: {
    getByBranch: async (branchId: number) => {
      const res = await api.get<Employee[]>(`/branches/${branchId}/employees`);
      return res.data;
    },
    create: async (branchId: number, data: Omit<Employee, 'id' | 'branch_id' | 'is_active'>) => {
      const res = await api.post<Employee>(`/branches/${branchId}/employees`, data);
      return res.data;
    },
    update: async (id: number, data: Omit<Employee, 'id' | 'branch_id' | 'is_active'>) => {
      const res = await api.put<Employee>(`/employees/${id}`, data);
      return res.data;
    },
    delete: async (id: number) => {
      const res = await api.delete<{ message: string }>(`/employees/${id}`);
      return res.data;
    },
  },

  // Alerts
  alerts: {
    getAll: async () => {
      const res = await api.get<Alert[]>('/alerts');
      return res.data;
    },
    getById: async (id: number) => {
      const res = await api.get<Alert>(`/alerts/${id}`);
      return res.data;
    },
    createManual: async (data: { severity: string; message: string; detail: string }) => {
      const res = await api.post<Alert>('/alerts', data);
      return res.data;
    },
    resolve: async (id: number) => {
      const res = await api.patch<Alert>(`/alerts/${id}/resolve`);
      return res.data;
    },
  },

  // Users / Managers
  users: {
    getManagers: async () => {
      const res = await api.get<ManagerUser[]>('/users/managers');
      return res.data;
    },
  },
};

export default api;
