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
            Tabla Detallada de Historial Mensual ({history.length} meses)
          </strong>
        </span>
        <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span>{isOpen ? 'Ocultar Detalle' : 'Ver Detalle Numérico'}</span>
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
            <caption className="sr-only">Detalle financiero mensual por período</caption>
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th scope="col" className="px-5 py-3">Período</th>
                <th scope="col" className="px-5 py-3 text-right">Ventas</th>
                <th scope="col" className="px-5 py-3 text-right">Costo Ventas</th>
                <th scope="col" className="px-5 py-3 text-right">Gastos Op.</th>
                <th scope="col" className="px-5 py-3 text-right">Ganancia Bruta</th>
                <th scope="col" className="px-5 py-3 text-right">Margen Bruto</th>
                <th scope="col" className="px-5 py-3 text-right">Ganancia Neta</th>
                <th scope="col" className="px-5 py-3 text-right">Margen Neto</th>
                <th scope="col" className="px-5 py-3 text-center">Salud</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-6 text-center text-slate-400">
                    No hay registros históricos disponibles.
                  </td>
                </tr>
              ) : (
                [...history].reverse().map((item) => {
                  const statusColor =
                    item.margen_neto >= 10
                      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                      : item.margen_neto > 0
                      ? 'text-amber-800 bg-amber-50 border-amber-200'
                      : 'text-red-700 bg-red-50 border-red-200';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3 font-semibold text-slate-900">{item.mes_label}</td>
                      <td className="px-5 py-3 text-right font-medium text-slate-800">
                        ${item.ventas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        ${item.costo_ventas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        ${item.gastos_operativos.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-slate-800">
                        ${item.ganancias_brutas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right text-slate-600 font-medium">
                        {item.margen_bruto.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-900">
                        ${item.ganancias_netas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-slate-900">
                        {item.margen_neto.toFixed(1)}%
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusColor}`}
                        >
                          {item.margen_neto >= 10 ? 'Saludable' : item.margen_neto > 0 ? 'Bajo' : 'Crítico'}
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
