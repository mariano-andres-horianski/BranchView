import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { MonthlyFinance } from '../../types';

interface BranchHistoryChartsProps {
  history: MonthlyFinance[];
  selectedMonths: number;
}

export const BranchHistoryCharts: React.FC<BranchHistoryChartsProps> = ({
  history,
  selectedMonths,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Sales Evolution */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Monthly Sales Trend
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Revenue trajectory over the last {selectedMonths} months
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val: any) => [
                  `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                  'Sales',
                ]}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#2563eb' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      {/* Chart 2: Sales vs Net Profit */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Sales vs. Net Profit
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Direct comparison of top-line revenue and bottom-line net profit
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val: any, name: any) => [
                  `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                  name === 'sales' || name === 'Sales' ? 'Sales' : 'Net Profit',
                ]}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
              <Line
                type="monotone"
                dataKey="sales"
                name="Sales"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="net_profit"
                name="Net Profit"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      {/* Chart 3: Net Margin (%) with 10% Threshold */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Net Margin (%) & Critical Threshold
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Triggers alert when falling below 10% (profitability target)
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                unit="%"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(val: any) => [`${Number(val).toFixed(1)}%`, 'Net Margin']}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <ReferenceLine
                y={10}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{
                  value: '10% Critical Threshold',
                  position: 'insideTopRight',
                  fill: '#ef4444',
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="net_margin"
                name="Net Margin %"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#8b5cf6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      {/* Chart 4: Cost of Sales & Operating Expenses */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Cost & Expense Breakdown
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Monthly cost of sales vs. operating expenses
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val: any, name: any) => [
                  `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                  name === 'cost_of_sales' || name === 'Cost of Sales'
                    ? 'Cost of Sales'
                    : 'Operating Expenses',
                ]}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
              <Bar
                dataKey="cost_of_sales"
                name="Cost of Sales"
                fill="#f59e0b"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="operating_expenses"
                name="Operating Expenses"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  );
};
