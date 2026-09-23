import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Alert } from '../../types';
import { AlertCard } from './AlertCard';
import { AlertEmptyState } from './AlertEmptyState';

export interface AlertListProps {
  alerts: Alert[];
  isLoading: boolean;
  resolvingId: number | null;
  onResolveAlert: (alertId: number, e: React.MouseEvent) => void;
  hasActiveFilters: boolean;
  totalAlertsCount: number;
  onClearFilters: () => void;
}

export const AlertList: React.FC<AlertListProps> = ({
  alerts,
  isLoading,
  resolvingId,
  onResolveAlert,
  hasActiveFilters,
  totalAlertsCount,
  onClearFilters,
}) => {
  return (
    <section aria-label="Listado de alertas activas" className="space-y-4">
      <header className="flex items-center justify-between px-1">
        <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
          Alertas Detectadas ({alerts.length})
        </h3>
        <p className="text-xs font-medium text-slate-500 m-0">
          Prioridad por gravedad: 1° Roja → 2° Naranja → 3° Amarilla
        </p>
      </header>

      {isLoading ? (
        <section
          role="status"
          aria-live="polite"
          className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-500 text-sm"
        >
          <RefreshCw
            className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600"
            aria-hidden="true"
          />
          <p className="m-0">Cargando centro de alertas...</p>
        </section>
      ) : alerts.length === 0 ? (
        <AlertEmptyState
          hasActiveFilters={hasActiveFilters}
          totalAlertsCount={totalAlertsCount}
          onClearFilters={onClearFilters}
        />
      ) : (
        <ul role="list" className="space-y-3.5 list-none p-0 m-0">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <AlertCard
                alert={alert}
                isResolving={resolvingId === alert.id}
                onResolve={onResolveAlert}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
