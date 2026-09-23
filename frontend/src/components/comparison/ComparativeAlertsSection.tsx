import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Alert } from '../../types';
import { SeverityBadge } from '../common/SeverityBadge';
import { ResolveAlertButton } from '../alerts/AlertButtons';

export interface AlertWithBranch {
  alert: Alert;
  branchDireccion: string;
}

interface ComparativeAlertsSectionProps {
  alerts: AlertWithBranch[];
  resolvingAlertId: number | null;
  onResolveAlert: (alertId: number) => void;
}

export const ComparativeAlertsSection: React.FC<ComparativeAlertsSectionProps> = ({
  alerts,
  resolvingAlertId,
  onResolveAlert,
}) => {
  return (
    <section
      aria-labelledby="alerts-comparison-title"
      className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4"
    >
      <header className="border-b border-slate-100 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <h3 id="alerts-comparison-title" className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Alertas en Comparación ({alerts.length})
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          Mostradas como tarjetas independientes identificando cada sucursal
        </span>
      </header>

      {alerts.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 rounded-lg border border-slate-100">
          <p className="text-xs font-medium text-slate-600">
            Ninguna de las sucursales seleccionadas tiene alertas activas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map(({ alert, branchDireccion }) => (
            <article
              key={alert.id}
              className={`p-4 rounded-xl border shadow-xs space-y-3 ${
                alert.gravedad === 'roja'
                  ? 'bg-red-50/40 border-red-200'
                  : alert.gravedad === 'naranja'
                  ? 'bg-amber-50/40 border-amber-200'
                  : 'bg-yellow-50/40 border-yellow-200'
              }`}
            >
              <header className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <SeverityBadge gravedad={alert.gravedad} size="sm" />
                    <span className="text-[11px] font-bold text-slate-700 bg-white/80 px-2 py-0.5 rounded-md border border-slate-200">
                      {branchDireccion}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 pt-1">{alert.mensaje}</h4>
                  <p className="text-xs text-slate-600">{alert.detalle}</p>
                </div>

                <ResolveAlertButton
                  alertId={alert.id}
                  isResolving={resolvingAlertId === alert.id}
                  onResolve={(id) => onResolveAlert(id)}
                />
              </header>

              <footer className="text-[11px] text-slate-400 border-t border-slate-200/50 pt-2 flex justify-between">
                <span>Origen: {alert.tipo.toUpperCase()}</span>
                <time dateTime={alert.fecha_creacion}>
                  {new Date(alert.fecha_creacion).toLocaleString('es-AR')}
                </time>
              </footer>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
