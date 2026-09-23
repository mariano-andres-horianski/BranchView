import React, { useId } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal';

export interface FinanceFormData {
  ventas: number;
  costo_ventas: number;
  gastos_operativos: number;
  ventas_anio?: number;
}

interface UpdateFinancesModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: FinanceFormData;
  onChange: (form: FinanceFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const UpdateFinancesModal: React.FC<UpdateFinancesModalProps> = ({
  isOpen,
  onClose,
  form,
  onChange,
  onSubmit,
}) => {
  const ventasId = useId();
  const costoVentasId = useId();
  const gastosOpId = useId();

  const v = form.ventas;
  const cv = form.costo_ventas;
  const go = form.gastos_operativos;
  const gb = v - cv;
  const gn = gb - go;
  const mb = v > 0 ? (gb / v) * 100 : 0;
  const mn = v > 0 ? (gn / v) * 100 : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Actualizar Datos Financieros del Mes Actual"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="space-y-4 border-0 p-0 m-0">
          <legend className="sr-only">Formulario de actualización financiera</legend>

          <div>
            <label htmlFor={ventasId} className="block text-xs font-semibold text-slate-700 mb-1">
              Ventas del Mes ($) *
            </label>
            <input
              id={ventasId}
              type="number"
              step="any"
              min="0"
              required
              value={form.ventas}
              onChange={(e) =>
                onChange({ ...form, ventas: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={costoVentasId} className="block text-xs font-semibold text-slate-700 mb-1">
              Costo de Ventas ($) *
            </label>
            <input
              id={costoVentasId}
              type="number"
              step="any"
              min="0"
              required
              value={form.costo_ventas}
              onChange={(e) =>
                onChange({ ...form, costo_ventas: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Costo directo de adquisición o producción de los productos vendidos.
            </p>
          </div>

          <div>
            <label htmlFor={gastosOpId} className="block text-xs font-semibold text-slate-700 mb-1">
              Gastos Operativos ($) *
            </label>
            <input
              id={gastosOpId}
              type="number"
              step="any"
              min="0"
              required
              value={form.gastos_operativos}
              onChange={(e) =>
                onChange({ ...form, gastos_operativos: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Gastos de funcionamiento: alquiler, servicios, sueldos administrativos, mantenimiento.
            </p>
          </div>
        </fieldset>

        {/* Live derived preview */}
        <section
          aria-live="polite"
          className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2.5 mt-3"
        >
          <header className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
            Cálculos Derivados Automáticos (Vista Previa)
          </header>
          <output
            htmlFor={`${ventasId} ${costoVentasId} ${gastosOpId}`}
            className="grid grid-cols-2 gap-3 text-slate-600 block"
          >
            <div>
              <span className="text-[11px] text-slate-500 block">Ganancia Bruta:</span>
              <strong className={`text-sm ${gb < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                ${gb.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Margen Bruto:</span>
              <strong className={`text-sm ${mb < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                {mb.toFixed(1)}%
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Ganancia Neta:</span>
              <strong className={`text-sm ${gn <= 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                ${gn.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Margen Neto:</span>
              <strong className={`text-sm ${mn < 10 ? 'text-amber-600' : 'text-emerald-700'}`}>
                {mn.toFixed(1)}%
              </strong>
            </div>
          </output>

          {mn < 10 && (
            <div
              role="alert"
              className="text-[11px] flex items-center gap-2 text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 mt-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                {mn <= 0
                  ? 'Generará ALERTA ROJA (Ganancia neta nula o negativa)'
                  : 'Generará ALERTA NARANJA (Margen neto < 10%)'}
              </span>
            </div>
          )}
        </section>

        <footer className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
          >
            Guardar y Recalcular
          </button>
        </footer>
      </form>
    </Modal>
  );
};
