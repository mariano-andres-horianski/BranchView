import React from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';
import { KpiCard } from '../common/KpiCard';
import { BranchDetail, BranchFinances } from '../../types';

interface BranchFinancialKpisProps {
  branch: BranchDetail;
  extendedFinances: BranchFinances | null;
}

export const BranchFinancialKpis: React.FC<BranchFinancialKpisProps> = ({
  branch,
  extendedFinances,
}) => {
  const marginColor =
    branch.monthly_net_margin >= 10
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : branch.monthly_net_margin > 0
      ? 'text-amber-800 bg-amber-50 border-amber-200'
      : 'text-red-700 bg-red-50 border-red-200';

  const costOfSales = extendedFinances?.monthly_cost_of_sales ?? 0;
  const operatingExpenses = extendedFinances?.monthly_operating_expenses ?? 0;
  const grossProfit =
    extendedFinances?.monthly_gross_profit ?? branch.monthly_sales - costOfSales;
  const grossMargin = extendedFinances?.monthly_gross_margin ?? 0;

  return (
    <section aria-labelledby="financial-kpis-heading" className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h3
            id="financial-kpis-heading"
            className="text-sm font-bold text-slate-900 uppercase tracking-wider"
          >
            Current Period Financial Metrics
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Backend-computed figures powering automated financial alert rules
          </p>
        </div>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        <li>
          <KpiCard
            title="Monthly Sales"
            value={`$${branch.monthly_sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4 text-blue-600" aria-hidden="true" />}
          />
        </li>
        <li>
          <KpiCard
            title="Cost of Sales"
            value={`$${costOfSales.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4 text-amber-500" aria-hidden="true" />}
            subtitle="Direct merchandise costs"
          />
        </li>
        <li>
          <KpiCard
            title="Operating Expenses"
            value={`$${operatingExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4 text-rose-500" aria-hidden="true" />}
            subtitle="Rent, payroll, and utilities"
          />
        </li>
        <li>
          <KpiCard
            title="Monthly Gross Profit"
            value={`$${grossProfit.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />}
            badge={
              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                Margin: {grossMargin.toFixed(1)}%
              </span>
            }
          />
        </li>
      </ul>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        <li>
          <KpiCard
            title="Monthly Net Profit"
            value={`$${branch.monthly_net_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4" aria-hidden="true" />}
            highlight={branch.monthly_net_profit <= 0}
            subtitle="Gross - Op. Expenses"
          />
        </li>
        <li>
          <KpiCard
            title="Monthly Net Margin"
            value={`${branch.monthly_net_margin.toFixed(1)}%`}
            badge={
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${marginColor}`}>
                {branch.monthly_net_margin >= 10
                  ? 'Healthy (≥10%)'
                  : branch.monthly_net_margin > 0
                  ? 'Low Margin (<10%)'
                  : 'Critical (≤0%)'}
              </span>
            }
            subtitle="Target: >= 10%"
            highlight={branch.monthly_net_margin < 10}
          />
        </li>
        <li>
          <KpiCard
            title="YTD Annual Sales"
            value={`$${branch.annual_sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />}
          />
        </li>
        <li>
          <KpiCard
            title="YTD Annual Net Profit"
            value={`$${branch.annual_net_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />}
          />
        </li>
      </ul>
    </section>
  );
};
