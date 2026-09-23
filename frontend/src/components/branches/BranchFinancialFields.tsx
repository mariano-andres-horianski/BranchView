import React, { useId } from 'react';
import { DollarSign, TrendingUp, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';

interface BranchFinancialFieldsProps {
  ventasMes: number;
  ventasAnio: number;
  gananciasNetasMes: number;
  gananciasNetasAnio: number;
  onChange: (field: 'ventas_mes' | 'ventas_anio' | 'ganancias_netas_mes' | 'ganancias_netas_anio', value: number) => void;
}

export const BranchFinancialFields: React.FC<BranchFinancialFieldsProps> = ({
  ventasMes,
  ventasAnio,
  gananciasNetasMes,
  gananciasNetasAnio,
  onChange,
}) => {
  const ventasMesId = useId();
  const ventasAnioId = useId();
  const gananciasMesId = useId();
  const gananciasAnioId = useId();

  // Cálculo del margen neto mensual reactivo
  const margenNeto = ventasMes > 0 ? (gananciasNetasMes / ventasMes) * 100 : 0;

  // Clasificación según reglas de negocio (Saludable >= 10%, Naranja < 10%, Crítica <= 0)
  const getMarginBadge = () => {
    if (ventasMes <= 0 && gananciasNetasMes === 0) {
      return {
        text: 'Sin ventas registradas',
        className: 'bg-slate-100 text-slate-700 border-slate-200',
        icon: null,
      };
    }
    if (gananciasNetasMes <= 0 || (ventasMes > 0 && margenNeto <= 0)) {
      return {
        text: 'Pérdida o Margen Nulo (Alerta Roja)',
        className: 'bg-red-50 text-red-700 border-red-200',
        icon: <AlertCircle className="w-3.5 h-3.5 text-red-600" aria-hidden="true" />,
      };
    }
    if (margenNeto < 10) {
      return {
        text: 'Rentabilidad Baja (Alerta Naranja)',
        className: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />,
      };
    }
    return {
      text: 'Margen Saludable (≥ 10%)',
      className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />,
    };
  };

  const marginBadge = getMarginBadge();

  return (
    <fieldset className="pt-3 border-t border-slate-200 border-x-0 border-b-0 p-0 m-0 space-y-4">
      <legend className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
        <TrendingUp className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
        <span>Parámetros Financieros Iniciales</span>
      </legend>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none p-0 m-0">
        <li className="space-y-1.5">
          <label
            htmlFor={ventasMesId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Ventas Mensuales ($)</span>
          </label>
          <input
            id={ventasMesId}
            name="ventas_mes"
            type="number"
            min="0"
            step="any"
            value={ventasMes === 0 ? '' : ventasMes}
            onChange={(e) =>
              onChange('ventas_mes', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>

        <li className="space-y-1.5">
          <label
            htmlFor={ventasAnioId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Ventas Anuales ($)</span>
          </label>
          <input
            id={ventasAnioId}
            name="ventas_anio"
            type="number"
            min="0"
            step="any"
            value={ventasAnio === 0 ? '' : ventasAnio}
            onChange={(e) =>
              onChange('ventas_anio', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>

        <li className="space-y-1.5">
          <label
            htmlFor={gananciasMesId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Ganancias Netas Mes ($)</span>
          </label>
          <input
            id={gananciasMesId}
            name="ganancias_netas_mes"
            type="number"
            step="any"
            value={gananciasNetasMes === 0 ? '' : gananciasNetasMes}
            onChange={(e) =>
              onChange('ganancias_netas_mes', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>

        <li className="space-y-1.5">
          <label
            htmlFor={gananciasAnioId}
            className="flex items-center gap-1 text-xs font-medium text-slate-700"
          >
            <DollarSign className="w-3 h-3 text-slate-400" aria-hidden="true" />
            <span>Ganancias Netas Año ($)</span>
          </label>
          <input
            id={gananciasAnioId}
            name="ganancias_netas_anio"
            type="number"
            step="any"
            value={gananciasNetasAnio === 0 ? '' : gananciasNetasAnio}
            onChange={(e) =>
              onChange('ganancias_netas_anio', e.target.value === '' ? 0 : parseFloat(e.target.value) || 0)
            }
            placeholder="0.00"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          />
        </li>
      </ul>

      {/* Panel semántico de cálculo reactivo del margen */}
      <section
        aria-live="polite"
        className="p-3 bg-slate-50/80 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
      >
        <span className="text-slate-600 font-medium">
          Margen Neto Mes Proyectado:
        </span>
        <output
          htmlFor={`${ventasMesId} ${gananciasMesId}`}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-semibold ${marginBadge.className}`}
        >
          {marginBadge.icon}
          <span>{margenNeto.toFixed(1)}%</span>
          <span className="text-[11px] font-normal opacity-90">({marginBadge.text})</span>
        </output>
      </section>
    </fieldset>
  );
};
