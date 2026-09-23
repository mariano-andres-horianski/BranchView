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
            Alertas Activas de la Sucursal ({alerts.length})
          </h3>
        </div>
        {isBranchManager && (
          <button
            type="button"
            onClick={onOpenManualAlertModal}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Crear Alerta Manual</span>
          </button>
        )}
      </header>

      {alerts.length === 0 ? (
        <div role="status" className="p-8 text-center bg-slate-50 rounded-lg border border-slate-100">
          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" aria-hidden="true" />
          <p className="text-xs font-medium text-slate-600">
            No hay alertas activas en esta sucursal. Todas las condiciones son normales.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 list-none p-0 m-0">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <article
                className={`p-4 rounded-lg border transition-all ${
                  alert.gravedad === 'roja'
                    ? 'bg-red-50/50 border-red-200'
                    : alert.gravedad === 'naranja'
                    ? 'bg-amber-50/50 border-amber-200'
                    : 'bg-yellow-50/50 border-yellow-200'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <header className="flex items-center gap-2">
                      <SeverityBadge gravedad={alert.gravedad} size="sm" />
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        {alert.tipo === 'stock'
                          ? 'Alerta Automática de Stock'
                          : alert.tipo === 'financiera'
                          ? 'Alerta Automática Financiera'
                          : 'Alerta Operativa Manual'}
                      </span>
                    </header>
                    <h4 className="text-sm font-bold text-slate-900">{alert.mensaje}</h4>
                    <p className="text-xs text-slate-600 whitespace-pre-line">{alert.detalle}</p>
                    <footer className="text-[11px] text-slate-400 pt-1">
                      Fecha:{' '}
                      <time dateTime={alert.fecha_creacion}>
                        {new Date(alert.fecha_creacion).toLocaleString('es-AR')}
                      </time>{' '}
                      • Creado por: {alert.usuario_nombre || 'Sistema'}
                    </footer>
                  </div>

                  <aside className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onResolveAlert(alert.id)}
                      className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-300 hover:border-emerald-300 text-xs font-semibold rounded-md shadow-xs transition-colors"
                    >
                      Resolver Alerta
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
