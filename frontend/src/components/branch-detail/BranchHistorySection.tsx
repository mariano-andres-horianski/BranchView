import React from 'react';
import { BarChart3, Calendar, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { BranchFinancialHistory } from '../../types';
import { BranchHistoryCharts } from './BranchHistoryCharts';
import { BranchHistoryTable } from './BranchHistoryTable';

interface BranchHistorySectionProps {
  financeHistory: BranchFinancialHistory | null;
  selectedMonths: number;
  isHistoryLoading: boolean;
  isHistoryTableOpen: boolean;
  onPeriodChange: (months: number) => void;
  onToggleHistoryTable: () => void;
}

export const BranchHistorySection: React.FC<BranchHistorySectionProps> = ({
  financeHistory,
  selectedMonths,
  isHistoryLoading,
  isHistoryTableOpen,
  onPeriodChange,
  onToggleHistoryTable,
}) => {
  const summary = financeHistory?.summary;

  return (
    <section aria-labelledby="history-section-heading" className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h3 id="history-section-heading" className="text-base font-bold text-slate-900">
              Historical Evolution & Visual Analytics
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Interactive visualizations of sales, margins, and profitability over time
          </p>
        </div>

        {/* Period Selector Buttons */}
        <nav
          aria-label="Time window selection"
          className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto"
        >
          <span className="text-[11px] font-semibold text-slate-500 px-2 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Period:</span>
          </span>
          {[6, 12, 24].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onPeriodChange(m)}
              disabled={isHistoryLoading}
              aria-pressed={selectedMonths === m}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                selectedMonths === m
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {m} months
            </button>
          ))}
        </nav>
      </header>

      {/* Highlights & Best/Worst Summary */}
      {summary && (
        <section aria-label="Performance summary for the selected period">
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 list-none p-0 m-0">
            <li>
              <article className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 h-full">
                <header className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wider">
                  Best Sales Month
                </header>
                <p className="text-sm font-bold text-emerald-950 mt-1">
                  ${summary.best_sales_month?.value.toLocaleString('en-US') ?? '-'}
                </p>
                <footer className="text-[11px] text-emerald-700 mt-0.5 font-medium">
                  {summary.best_sales_month?.month_label ?? '-'}
                </footer>
              </article>
            </li>

            <li>
              <article className="bg-amber-50/60 border border-amber-100 rounded-xl p-3 h-full">
                <header className="text-[11px] font-semibold text-amber-800 uppercase tracking-wider">
                  Lowest Sales Month
                </header>
                <p className="text-sm font-bold text-amber-950 mt-1">
                  ${summary.worst_sales_month?.value.toLocaleString('en-US') ?? '-'}
                </p>
                <footer className="text-[11px] text-amber-700 mt-0.5 font-medium">
                  {summary.worst_sales_month?.month_label ?? '-'}
                </footer>
              </article>
            </li>

            <li>
              <article className="bg-blue-50/60 border border-blue-100 rounded-xl p-3 h-full">
                <header className="text-[11px] font-semibold text-blue-800 uppercase tracking-wider">
                  Best Net Profit
                </header>
                <p className="text-sm font-bold text-blue-950 mt-1">
                  ${summary.best_profit_month?.value.toLocaleString('en-US') ?? '-'}
                </p>
                <footer className="text-[11px] text-blue-700 mt-0.5 font-medium">
                  {summary.best_profit_month?.month_label ?? '-'}
                </footer>
              </article>
            </li>

            <li>
              <article className="bg-rose-50/60 border border-rose-100 rounded-xl p-3 h-full">
                <header className="text-[11px] font-semibold text-rose-800 uppercase tracking-wider">
                  Lowest Net Profit
                </header>
                <p className="text-sm font-bold text-rose-950 mt-1">
                  ${summary.worst_profit_month?.value.toLocaleString('en-US') ?? '-'}
                </p>
                <footer className="text-[11px] text-rose-700 mt-0.5 font-medium">
                  {summary.worst_profit_month?.month_label ?? '-'}
                </footer>
              </article>
            </li>

            <li>
              <article className="bg-slate-50 border border-slate-200 rounded-xl p-3 h-full">
                <header className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  Average Sales
                </header>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  ${summary.average_sales.toLocaleString('en-US')}
                </p>
                <footer className="text-[11px] text-slate-500 mt-0.5">
                  Monthly over {selectedMonths}m
                </footer>
              </article>
            </li>

            <li>
              <article className="bg-slate-50 border border-slate-200 rounded-xl p-3 h-full">
                <header className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                  Sales Trend
                </header>
                <div className="text-sm font-bold flex items-center gap-1 mt-1 text-slate-900">
                  {summary.sales_growth_pct >= 0 ? (
                    <>
                      <ArrowUpRight className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      <span className="text-emerald-700">+{summary.sales_growth_pct}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight className="w-4 h-4 text-rose-600" aria-hidden="true" />
                      <span className="text-rose-700">{summary.sales_growth_pct}%</span>
                    </>
                  )}
                </div>
                <footer className="text-[11px] text-slate-500 mt-0.5">
                  vs. first half
                </footer>
              </article>
            </li>
          </ul>
        </section>
      )}

      {/* 4 Interactive Visualizations */}
      <BranchHistoryCharts
        history={financeHistory?.history || []}
        selectedMonths={selectedMonths}
      />

      {/* Secondary Collapsible Detailed Table */}
      <BranchHistoryTable
        history={financeHistory?.history || []}
        isOpen={isHistoryTableOpen}
        onToggle={onToggleHistoryTable}
      />
    </section>
  );
};
