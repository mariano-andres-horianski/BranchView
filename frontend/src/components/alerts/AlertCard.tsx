import React from 'react';
import {
  Package,
  TrendingDown,
  Wrench,
  Building2,
  Clock,
  User,
} from 'lucide-react';
import { Alert } from '../../types';
import { SeverityBadge } from '../common/SeverityBadge';
import { ResolveAlertButton } from './AlertButtons';

export interface AlertCardProps {
  alert: Alert;
  isResolving: boolean;
  onResolve: (alertId: number, e: React.MouseEvent) => void;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  isResolving,
  onResolve,
}) => {
  const branchDireccion =
    alert.sucursales.length > 0 ? alert.sucursales[0].direccion : 'General';

  const borderAccent =
    alert.gravedad === 'roja'
      ? 'border-l-4 border-l-red-500'
      : alert.gravedad === 'naranja'
      ? 'border-l-4 border-l-amber-500'
      : 'border-l-4 border-l-yellow-400';

  const formattedDate = new Date(alert.fecha_creacion).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article
      aria-labelledby={`alert-title-${alert.id}`}
      className={`bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all duration-200 p-5 sm:p-6 ${borderAccent}`}
    >
      {/* Encabezado del artículo: Insignias, Fecha y Acción */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <ul className="flex flex-wrap items-center gap-2 list-none p-0 m-0">
          <li>
            <SeverityBadge gravedad={alert.gravedad} size="sm" />
          </li>

          {alert.tipo === 'stock' && (
            <li>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                <Package className="w-3 h-3" aria-hidden="true" />
                <span>Stock</span>
              </span>
            </li>
          )}
          {alert.tipo === 'financiera' && (
            <li>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <TrendingDown className="w-3 h-3" aria-hidden="true" />
                <span>Finanzas</span>
              </span>
            </li>
          )}
          {alert.tipo === 'manual' && (
            <li>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                <Wrench className="w-3 h-3" aria-hidden="true" />
                <span>Operativa</span>
              </span>
            </li>
          )}

          <li>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200/80">
              <Building2 className="w-3 h-3 text-blue-600" aria-hidden="true" />
              <span>{branchDireccion}</span>
            </span>
          </li>
        </ul>

        {/* Metadato temporal y botón de resolución */}
        <p className="flex items-center gap-3 self-end sm:self-center m-0">
          <time
            dateTime={alert.fecha_creacion}
            className="flex items-center gap-1.5 text-xs text-slate-400 font-medium"
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{formattedDate}</span>
          </time>

          <ResolveAlertButton
            alertId={alert.id}
            isResolving={isResolving}
            onResolve={onResolve}
          />
        </p>
      </header>

      {/* Cuerpo principal: Título y detalle descriptivo */}
      <section className="pt-3.5 space-y-2.5">
        <h4
          id={`alert-title-${alert.id}`}
          className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-snug"
        >
          {alert.mensaje}
        </h4>

        <p className="p-3.5 bg-slate-50/90 border border-slate-200/70 rounded-xl text-sm text-slate-700 leading-relaxed font-normal">
          {alert.detalle}
        </p>
      </section>

      {/* Pie del artículo: Autoría, ID y contexto de resolución */}
      <footer className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <address className="not-italic flex items-center gap-3">
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>
              Reportado por:{' '}
              <strong className="text-slate-700">
                {alert.usuario_nombre || 'Sistema Automático'}
              </strong>
            </span>
          </span>
          <span className="text-slate-300" aria-hidden="true">•</span>
          <span className="font-mono text-slate-400">ID #{alert.id}</span>
        </address>

        <aside className="text-[11px] font-medium text-slate-500">
          {alert.tipo === 'stock' && (
            <span className="text-blue-700">
              💡 Se auto-resolverá cuando el stock supere el nivel de seguridad
            </span>
          )}
          {alert.tipo === 'financiera' && (
            <span className="text-emerald-700">
              💡 Se auto-resolverá cuando el margen neto mensual alcance o supere el 10%
            </span>
          )}
          {alert.tipo === 'manual' && (
            <span className="text-purple-700">
              🛠️ Requiere resolución manual por supervisor o gerente
            </span>
          )}
        </aside>
      </footer>
    </article>
  );
};
