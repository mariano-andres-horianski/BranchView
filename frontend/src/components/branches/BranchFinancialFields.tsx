import React, { useId } from 'react';
import { DollarSign, TrendingUp, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

interface BranchFinancialFieldsProps {
  monthlySales: number;
  annualSales: number;
  monthlyNetProfit: number;
  annualNetProfit: number;
  onChange: (
    field: 'monthly_sales' | 'annual_sales' | 'monthly_net_profit' | 'annual_net_profit',
    value: number
  ) => void;
}

export const BranchFinancialFields: React.FC<BranchFinancialFieldsProps> = ({
  monthlySales,
  annualSales,
  monthlyNetProfit,
  annualNetProfit,
  onChange,
}) => {
  const monthlySalesId = useId();
  const annualSalesId = useId();
  const monthlyProfitId = useId();
  const annualProfitId = useId();

  // Reactive monthly net margin calculation
  const netMargin = monthlySales > 0 ? (monthlyNetProfit / monthlySales) * 100 : 0;

  // Classification per business rules (Healthy >= 10%, Orange < 10%, Critical <= 0)
  const getMarginBadge = () => {
    if (monthlySales <= 0 && monthlyNetProfit === 0) {
      return {
        text: 'No sales recorded',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
        icon: null,
      };
    }
    if (monthlyNetProfit <= 0 || (monthlySales > 0 && netMargin <= 0)) {
      return {
        text: 'Loss or Zero Margin (Red Alert)',
        className: 'bg-red-50 text-red-700 border-red-200',
        icon: <AlertCircle className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />,
      };
    }
    if (netMargin < 10) {
      return {
        text: 'Low Profitability (Orange Alert)',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />,
      };
    }
    return {
      text: 'Healthy Margin (≥ 10%)',
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />,
    };
  };

  const marginBadge = getMarginBadge();

  return (
    <fieldset className="pt-3 border-t border-slate-200 border-x-0 border-b-0 p-0 m-0 space-y-4">
      <legend className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
        <TrendingUp className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        <span>Initial Financial Parameters</span>
      </legend>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none p-0 m-0">
        <li className="space-y-1.5">
          <label
            htmlFor={monthlySalesId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Monthly Sales ($)</span>
          </label>
          <input
            id={monthlySalesId}
            name="monthly_sales"
            type="number"
            min="0"
            step="any"
            value={monthlySales === 0 ? '' : monthlySales}
            onChange={(e) =>
              onChange('monthly_sales', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>

        <li className="space-y-1.5">
          <label
            htmlFor={annualSalesId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Annual Sales ($)</span>
          </label>
          <input
            id={annualSalesId}
            name="annual_sales"
            type="number"
            min="0"
            step="any"
            value={annualSales === 0 ? '' : annualSales}
            onChange={(e) =>
              onChange('annual_sales', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>

        <li className="space-y-1.5">
          <label
            htmlFor={monthlyProfitId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Monthly Net Profit ($)</span>
          </label>
          <input
            id={monthlyProfitId}
            name="monthly_net_profit"
            type="number"
            step="any"
            value={monthlyNetProfit === 0 ? '' : monthlyNetProfit}
            onChange={(e) =>
              onChange('monthly_net_profit', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>

        <li className="space-y-1.5">
          <label
            htmlFor={annualProfitId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Annual Net Profit ($)</span>
          </label>
          <input
            id={annualProfitId}
            name="annual_net_profit"
            type="number"
            step="any"
            value={annualNetProfit === 0 ? '' : annualNetProfit}
            onChange={(e) =>
              onChange('annual_net_profit', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>
      </ul>

      {/* Reactive margin preview panel */}
      <section
        aria-live="polite"
        className="p-3 bg-slate-50/80 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
      >
        <span className="text-slate-600 font-medium">
          Projected Monthly Net Margin:
        </span>
        <output
          htmlFor={`${monthlySalesId} ${monthlyProfitId}`}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold ${marginBadge.className}`}
        >
          {marginBadge.icon}
          <span>{netMargin.toFixed(1)}%</span>
          <span className="text-[11px] font-normal opacity-90">({marginBadge.text})</span>
        </output>
      </section>
    </fieldset>
  );
};
