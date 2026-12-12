export type UserRole = 'supervisor' | 'manager';

export interface User {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  branch_id?: number | null;
  branch_address?: string | null;
}

export interface Branch {
  id: number;
  address: string;
  manager_id: number | null;
  manager_name?: string;
  monthly_sales: number;
  annual_sales: number;
  monthly_net_profit: number;
  annual_net_profit: number;
  monthly_net_margin: number;
  is_active: boolean;
  active_alerts_count: number;
  has_red_alert: boolean;
  has_orange_alert: boolean;
  has_yellow_alert: boolean;
}

export interface Employee {
  id: number;
  branch_id: number;
  name: string;
  national_id: string;
  role: string;
  salary: number;
  attendances: number;
  absences: number;
  seniority: number;
  age: number;
  is_active: boolean;
}

export interface StockItem {
  id: number;
  branch_id: number;
  product_name: string;
  quantity: number;
  safety_stock: number;
  status: 'normal' | 'low' | 'out_of_stock';
}

export interface Alert {
  id: number;
  severity: 'red' | 'orange' | 'yellow';
  message: string;
  type: 'stock' | 'financial' | 'manual';
  detail: string;
  status: 'active' | 'resolved';
  user_id?: number | null;
  user_name?: string | null;
  created_at: string;
  branches: { id: number; address: string }[];
}

export interface BranchDetail extends Branch {
  employees: Employee[];
  stock: StockItem[];
  alerts: Alert[];
}

export interface ManagerUser {
  id: number;
  username: string;
  name: string;
  role: string;
  is_assigned: boolean;
}

export interface MonthlyFinance {
  id: number;
  branch_id: number;
  year: number;
  month: number;
  month_label: string;
  sales: number;
  cost_of_sales: number;
  operating_expenses: number;
  gross_profit: number;
  net_profit: number;
  gross_margin: number;
  net_margin: number;
}

export interface FinanceSummaryMetric {
  month_label: string;
  value: number;
}

export interface FinanceSummary {
  best_sales_month?: FinanceSummaryMetric | null;
  worst_sales_month?: FinanceSummaryMetric | null;
  best_profit_month?: FinanceSummaryMetric | null;
  worst_profit_month?: FinanceSummaryMetric | null;
  average_sales: number;
  average_profit: number;
  sales_growth_pct: number;
}

export interface BranchFinancialHistory {
  history: MonthlyFinance[];
  summary: FinanceSummary;
}

export interface ComparativeBranchTotal {
  id: number;
  address: string;
  total_sales: number;
  total_net_profit: number;
  average_net_margin: number;
  average_gross_margin: number;
}

export interface ComparativeAnalytics {
  sales_time_series: Record<string, any>[];
  profit_time_series: Record<string, any>[];
  branch_totals: ComparativeBranchTotal[];
  ranking: ComparativeBranchTotal[];
}

export interface BranchFinances {
  monthly_sales: number;
  annual_sales: number;
  monthly_net_profit: number;
  annual_net_profit: number;
  monthly_net_margin: number;
  monthly_cost_of_sales: number;
  monthly_operating_expenses: number;
  monthly_gross_profit: number;
  monthly_gross_margin: number;
}
