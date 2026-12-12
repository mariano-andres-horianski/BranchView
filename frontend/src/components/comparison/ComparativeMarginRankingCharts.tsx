import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { ComparativeBranchTotal } from '../../types';

interface ComparativeMarginRankingChartsProps {
  branchTotals: ComparativeBranchTotal[];
  ranking: ComparativeBranchTotal[];
  selectedMonths: number;
}

export const ComparativeMarginRankingCharts: React.FC<ComparativeMarginRankingChartsProps> = ({
  branchTotals,
  ranking,
  selectedMonths,
}) => {
  return (
    <section aria-label="Average margins and branch ranking">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart: Margins Comparison */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Average Margin Comparison (%)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Gross Margin vs. Net Margin with 10% critical profitability line
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label="Bar chart comparing average gross and net margin by branch"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchTotals} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="address" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    `${Number(val).toFixed(1)}%`,
                    name === 'average_gross_margin' || name === 'Gross Margin %'
                      ? 'Gross Margin %'
                      : 'Net Margin %',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <ReferenceLine
                  y={10}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  label={{
                    value: '10% Critical Threshold',
                    position: 'insideTopRight',
                    fill: '#ef4444',
                    fontSize: 10,
                  }}
                />
                <Bar
                  dataKey="average_gross_margin"
                  name="Gross Margin %"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="average_net_margin"
                  name="Net Margin %"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>

        {/* Chart: Horizontal Ranking Bar Chart */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Branch Ranking by Total Sales
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Ordered from highest to lowest revenue over the last {selectedMonths} months
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label={`Branch ranking by total sales over the last ${selectedMonths} months`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={ranking}
                margin={{ top: 10, right: 25, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="address"
                  tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  width={90}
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
                <Bar dataKey="total_sales" name="Total Sales" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>
    </section>
  );
};
