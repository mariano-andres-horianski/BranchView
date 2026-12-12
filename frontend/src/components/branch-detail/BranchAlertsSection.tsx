import React from 'react';
import { AlertTriangle, Plus, CheckCircle } from 'lucide-react';
import { SeverityBadge } from '../common/SeverityBadge';
import { Alert } from '../../types';

interface BranchAlertsSectionProps {
  alerts: Alert[];
  isBranchManager: boolean;
  onOpenManualAlertModal: () => void;
  onResolveAlert: (alertId: number) => void;
}

export const BranchAlertsSection: React.FC<BranchAlertsSectionProps> = ({
  alerts,
  isBranchManager,
  onOpenManualAlertModal,
  onResolveAlert,
}) => {
  return (
    <section
      aria-labelledby="alerts-section-heading"
      className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4"
    >
      <header className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <h3 id="alerts-section-heading" className="text-sm font-bold text-slate-900">
            Active Branch Alerts ({alerts.length})
          </h3>
        </div>
        {isBranchManager && (
          <button
            type="button"
            onClick={onOpenManualAlertModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Create Manual Alert</span>
          </button>
        )}
      </header>

      {alerts.length === 0 ? (
        <div role="status" className="p-8 text-center bg-slate-50 rounded-lg border border-slate-100">
          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" aria-hidden="true" />
          <p className="text-xs font-medium text-slate-600">
            No active alerts for this branch. All conditions are normal.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 list-none p-0 m-0">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <article
                className={`p-4 rounded-lg border transition-all ${
                  alert.severity === 'red'
                    ? 'bg-red-50/50 border-red-200'
                    : alert.severity === 'orange'
                    ? 'bg-amber-50/50 border-amber-200'
                    : 'bg-yellow-50/50 border-yellow-200'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <header className="flex items-center gap-2">
                      <SeverityBadge severity={alert.severity} size="sm" />
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {alert.type === 'stock'
                          ? 'Automated Stock Alert'
                          : alert.type === 'financial'
                          ? 'Automated Financial Alert'
                          : 'Manual Operational Alert'}
                      </span>
                    </header>
                    <h4 className="text-sm font-bold text-slate-900">{alert.message}</h4>
                    <p className="text-xs text-slate-600 whitespace-pre-line">{alert.detail}</p>
                    <footer className="text-[11px] text-slate-400 pt-1">
                      Date:{' '}
                      <time dateTime={alert.created_at}>
                        {new Date(alert.created_at).toLocaleString('en-US')}
                      </time>{' '}
                      • Created by: {alert.user_name || 'System'}
                    </footer>
                  </div>

                  <aside className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onResolveAlert(alert.id)}
                      className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-300 hover:border-emerald-300 text-xs font-semibold rounded-md shadow-xs transition-colors"
                    >
                      Resolve Alert
                    </button>
                  </aside>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
