import React from 'react';
import { DollarSign, ChevronDown, ChevronUp, Building2 } from 'lucide-react';
import { BranchDetail, ComparativeBranchTotal } from '../../types';

interface ComparativeDataTableProps {
  branches: BranchDetail[];
  branchTotals: ComparativeBranchTotal[];
  selectedMonths: number;
  isOpen: boolean;
  onToggle: () => void;
}

export const ComparativeDataTable: React.FC<ComparativeDataTableProps> = ({
  branches,
  branchTotals,
  selectedMonths,
  isOpen,
  onToggle,
}) => {
  return (
    <section
      aria-labelledby="consolidated-table-title"
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
    >
      <header>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls="consolidated-data-table"
          className="w-full p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors text-left"
        >
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <h3 id="consolidated-table-title" className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Consolidated Data Table (Monthly & Period Figures)
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <span>{isOpen ? 'Hide table' : 'View consolidated table'}</span>
            {isOpen ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </div>
        </button>
      </header>

      {isOpen && (
        <div id="consolidated-data-table" className="overflow-x-auto border-t border-slate-100">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">
              Consolidated monthly and period financial data for selected branches
            </caption>
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-3.5">Branch</th>
                <th scope="col" className="px-6 py-3.5">Manager</th>
                <th scope="col" className="px-6 py-3.5 text-right">Monthly Sales</th>
                <th scope="col" className="px-6 py-3.5 text-right">Monthly Profit</th>
                <th scope="col" className="px-6 py-3.5 text-right">Monthly Net Margin</th>
                <th scope="col" className="px-6 py-3.5 text-right">Sales ({selectedMonths}m)</th>
                <th scope="col" className="px-6 py-3.5 text-right">Profit ({selectedMonths}m)</th>
                <th scope="col" className="px-6 py-3.5 text-center">Active Alerts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {branches.map((b) => {
                const totalItem = branchTotals.find((bt) => bt.id === b.id);
                return (
                  <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-400" aria-hidden="true" />
                        <span>{b.address}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700 font-medium">{b.manager_name}</td>
                    <td className="px-6 py-4 text-right font-semibold text-slate-800">
                      ${b.monthly_sales.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-bold ${
                        b.monthly_net_profit <= 0 ? 'text-red-600' : 'text-slate-800'
                      }`}
                    >
                      ${b.monthly_net_profit.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full font-bold text-xs ${
                          b.monthly_net_margin >= 10
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.monthly_net_margin > 0
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {b.monthly_net_margin}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600 font-medium">
                      ${(totalItem?.total_sales ?? b.annual_sales).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-6 py-4 text-right text-slate-600 font-medium">
                      ${(totalItem?.total_net_profit ?? b.annual_net_profit).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {b.alerts.length > 0 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                          {b.alerts.length} alert{b.alerts.length > 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
