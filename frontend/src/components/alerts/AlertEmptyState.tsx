import React from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';

export interface AlertEmptyStateProps {
  hasActiveFilters: boolean;
  totalAlertsCount: number;
  onClearFilters: () => void;
}

export const AlertEmptyState: React.FC<AlertEmptyStateProps> = ({
  hasActiveFilters,
  totalAlertsCount,
  onClearFilters,
}) => {
  return (
    <section
      role="status"
      aria-label={hasActiveFilters ? 'No alerts matching selected filters' : 'No active alerts'}
      className="bg-white rounded-2xl border border-slate-200 p-16 text-center shadow-xs"
    >
      <p
        className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4"
        aria-hidden="true"
      >
        <CheckCircle2 className="w-8 h-8" />
      </p>

      <h4 className="text-lg font-bold text-slate-900">
        {hasActiveFilters
          ? 'No alerts found with these filters'
          : 'No active alerts'}
      </h4>

      <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
        {hasActiveFilters
          ? 'Try modifying your search query or selecting a different severity.'
          : 'All monitored branches are operating within optimal profitability and stock thresholds.'}
      </p>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>View all alerts ({totalAlertsCount})</span>
        </button>
      )}
    </section>
  );
};
