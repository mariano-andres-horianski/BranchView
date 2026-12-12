import React from 'react';
import {
  CheckSquare,
  Square,
  User,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { Branch } from '../../types';

interface BranchCardProps {
  branch: Branch;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
  onDelete: (branch: Branch) => void;
  onNavigate: (id: number) => void;
  isTourTarget?: boolean;
}

export const BranchCard: React.FC<BranchCardProps> = ({
  branch,
  isSelected,
  onToggleSelect,
  onDelete,
  onNavigate,
  isTourTarget = false,
}) => {
  const formatCurrency = (val: number) =>
    `$${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

  const getMarginColorClass = (margin: number) => {
    if (margin >= 10) return 'text-emerald-700';
    if (margin > 0) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <article
      {...(isTourTarget ? { 'data-tour': 'branch-card' } : {})}
      aria-label={`Branch ${branch.address}`}
      className={`bg-white rounded-xl border transition-all relative flex flex-col ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-md'
          : 'border-slate-200 hover:border-slate-300 shadow-xs'
      } ${!branch.is_active ? 'opacity-65 bg-slate-50' : ''}`}
    >
      {/* Card header */}
      <header className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <button
              type="button"
              disabled={!branch.is_active}
              onClick={() => onToggleSelect(branch.id)}
              aria-label={
                isSelected
                  ? `Deselect ${branch.address}`
                  : `Select ${branch.address}`
              }
              className="mt-0.5 text-slate-400 hover:text-blue-600 disabled:opacity-30 focus:outline-none focus:ring-2 focus:ring-blue-500/40 rounded-sm"
            >
              {isSelected ? (
                <CheckSquare className="w-5 h-5 text-blue-600" aria-hidden="true" />
              ) : (
                <Square className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
            <div>
              <h3 className="font-bold text-sm text-slate-900 leading-snug">
                {branch.address}
              </h3>
              <p className="flex items-center gap-1.5 mt-1 text-xs text-slate-500">
                <User className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                <span>
                  Manager: <strong>{branch.manager_name}</strong>
                </span>
              </p>
            </div>
          </div>

          <div>
            <StatusBadge
              type={branch.is_active ? 'active' : 'inactive'}
              label={branch.is_active ? 'Operational' : 'Inactive'}
            />
          </div>
        </div>
      </header>

      {/* Structured financial summary */}
      <dl className="px-5 py-3 border-y border-slate-100 bg-slate-50/50 space-y-2 m-0">
        <div className="flex justify-between items-center text-xs">
          <dt className="text-slate-500 font-medium">Monthly Sales:</dt>
          <dd className="font-semibold text-slate-800 m-0">
            {formatCurrency(branch.monthly_sales)}
          </dd>
        </div>

        <div className="flex justify-between items-center text-xs">
          <dt className="text-slate-500 font-medium">Net Margin:</dt>
          <dd className={`font-bold m-0 ${getMarginColorClass(branch.monthly_net_margin)}`}>
            {branch.monthly_net_margin}%
          </dd>
        </div>
      </dl>

      {/* Operational alert indicators */}
      <section
        aria-label="Operational alert status"
        className="px-5 py-2.5 flex items-center justify-between text-xs"
      >
        <span className="text-slate-500 font-medium">Alert Status:</span>
        <div>
          {branch.active_alerts_count === 0 ? (
            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              No alerts
            </span>
          ) : (
            <div className="flex items-center gap-1.5">
              {branch.has_red_alert && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                  🔴 Critical
                </span>
              )}
              {branch.has_orange_alert && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  🟠 Margin
                </span>
              )}
              {branch.has_yellow_alert && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-yellow-50 text-yellow-800 border border-yellow-200">
                  🟡 Stock
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Card footer with actions */}
      <footer className="mt-auto p-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
        {branch.is_active ? (
          <button
            type="button"
            onClick={() => onDelete(branch)}
            title="Soft-delete branch"
            aria-label={`Soft-delete branch ${branch.address}`}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/40"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={() => onNavigate(branch.id)}
          className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        >
          <span>View Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </footer>
    </article>
  );
};
