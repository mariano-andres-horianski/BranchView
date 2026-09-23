import React from 'react';
import { BarChart3, Calendar } from 'lucide-react';

interface ComparativePeriodSelectorProps {
  selectedMonths: number;
  isLoading: boolean;
  onPeriodChange: (months: number) => void;
}

const AVAILABLE_PERIODS = [6, 12, 24];

export const ComparativePeriodSelector: React.FC<ComparativePeriodSelectorProps> = ({
  selectedMonths,
  isLoading,
  onPeriodChange,
}) => {
  return (
    <section
      aria-labelledby="period-selector-title"
      className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div>
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" aria-hidden="true" />
          <h2 id="period-selector-title" className="text-base font-bold text-slate-900">
            Tablero Comparativo de Rendimiento y Márgenes
          </h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Visualización multi-sucursal interactiva basada en historial financiero mensual
        </p>
      </div>

      <nav
        aria-label="Selector de período temporal"
        className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto"
      >
        <span className="text-[11px] font-semibold text-slate-500 px-2 flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Período:</span>
        </span>
        {AVAILABLE_PERIODS.map((months) => {
          const isSelected = selectedMonths === months;
          return (
            <button
              key={months}
              type="button"
              onClick={() => onPeriodChange(months)}
              disabled={isLoading}
              aria-pressed={isSelected}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all disabled:opacity-50 ${
                isSelected
                  ? 'bg-white text-blue-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {months} meses
            </button>
          );
        })}
      </nav>
    </section>
  );
};
