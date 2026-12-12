import React from 'react';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { MonthlyFinance } from '../../types';

interface BranchHistoryTableProps {
  history: MonthlyFinance[];
  isOpen: boolean;
  onToggle: () => void;
}

export const BranchHistoryTable: React.FC<BranchHistoryTableProps> = ({
  history,
  isOpen,
  onToggle,
}) => {
  return (
    <section className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls="branch-history-table-container"
        className="w-full p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-left"
      >
        <span className="flex items-center gap-2.5">
          <Calendar className="w-4 h-4 text-blue-600" aria-hidden="true" />
          <strong className="text-xs font-bold text-slate-900 uppercase tracking-wider">
            Detailed Monthly History Table ({history.length} months)
          </strong>
        </span>
        <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span>{isOpen ? 'Hide Details' : 'View Numeric Details'}</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div id="branch-history-table-container" className="overflow-x-auto border-t border-slate-100">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Monthly financial breakdown by period</caption>
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th scope="col" className="px-5 py-3">Period</th>
                <th scope="col" className="px-5 py-3 text-right">Sales</th>
                <th scope="col" className="px-5 py-3 text-right">Cost of Sales</th>
                <th scope="col" className="px-5 py-3 text-right">Op. Expenses</th>
                <th scope="col" className="px-5 py-3 text-right">Gross Profit</th>
                <th scope="col" className="px-5 py-3 text-right">Gross Margin</th>
                <th scope="col" className="px-5 py-3 text-right">Net Profit</th>
                <th scope="col" className="px-5 py-3 text-right">Net Margin</th>
                <th scope="col" className="px-5 py-3 text-center">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-6 text-center text-slate-400">
                    No historical records available.
                  </td>
                </tr>
              ) : (
                [...history].reverse().map((item) => {
                  const statusColor =
                    item.net_margin >= 10
                      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                      : item.net_margin > 0
                      ? 'text-amber-800 bg-amber-50 border-amber-200'
                      : 'text-red-700 bg-red-50 border-red-200';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3 font-semibold text-slate-900">{item.month_label}</td>
                      <td className="px-5 py-3 text-right font-medium text-slate-800">
                        ${item.sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        ${item.cost_of_sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        ${item.operating_expenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-slate-800">
                        ${item.gross_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600 font-medium">
                        {item.gross_margin.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-900">
                        ${item.net_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-900">
                        {item.net_margin.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor}`}
                        >
                          {item.net_margin >= 10 ? 'Healthy' : item.net_margin > 0 ? 'Low' : 'Critical'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
