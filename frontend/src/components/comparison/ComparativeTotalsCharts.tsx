import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ComparativeBranchTotal } from '../../types';

interface ComparativeTotalsChartsProps {
  branchTotals: ComparativeBranchTotal[];
  selectedMonths: number;
}

export const ComparativeTotalsCharts: React.FC<ComparativeTotalsChartsProps> = ({
  branchTotals,
  selectedMonths,
}) => {
  return (
    <section aria-label="Comparison of total sales and net profit by branch">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart: Total Sales by Branch */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Total Sales by Branch ({selectedMonths}m)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Cumulative revenue comparison over the selected period
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label={`Bar chart of total sales by branch over ${selectedMonths} months`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchTotals} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="address" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val: any) => [
                    `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                    'Total Sales',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="total_sales" name="Total Sales" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>

        {/* Chart: Net Profit by Branch */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Net Profit by Branch ({selectedMonths}m)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Cumulative net profit after cost of sales and operating expenses
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label={`Bar chart of net profit by branch over ${selectedMonths} months`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchTotals} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="address" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val: any) => [
                    `$${Number(val).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
                    'Total Net Profit',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="total_net_profit"
                  name="Total Net Profit"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>
    </section>
  );
};
