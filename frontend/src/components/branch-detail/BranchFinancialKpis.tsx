import React from 'react';
import { DollarSign, TrendingUp } from 'lucide-react';
import { KpiCard } from '../common/KpiCard';
import { BranchDetail, BranchFinances } from '../../types';

interface BranchFinancialKpisProps {
  branch: BranchDetail;
  extendedFinances: BranchFinances | null;
}

export const BranchFinancialKpis: React.FC<BranchFinancialKpisProps> = ({
  branch,
  extendedFinances,
}) => {
  const marginColor =
    branch.margen_neto_mes >= 10
      ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
      : branch.margen_neto_mes > 0
      ? 'text-amber-800 bg-amber-50 border-amber-200'
      : 'text-red-700 bg-red-50 border-red-200';

  const costoVentas = extendedFinances?.costo_ventas_mes ?? 0;
  const gastosOperativos = extendedFinances?.gastos_operativos_mes ?? 0;
  const gananciaBruta =
    extendedFinances?.ganancias_brutas_mes ?? branch.ventas_mes - costoVentas;
  const margenBruto = extendedFinances?.margen_bruto_mes ?? 0;

  return (
    <section aria-labelledby="financial-kpis-heading" className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h3
            id="financial-kpis-heading"
            className="text-sm font-bold text-slate-900 uppercase tracking-wider"
          >
            Métricas Financieras del Período Actual
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Valores calculados por el backend y base de reglas automáticas de alertas
          </p>
        </div>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        <li>
          <KpiCard
            title="Ventas del Mes"
            value={`$${branch.ventas_mes.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4 text-blue-600" aria-hidden="true" />}
          />
        </li>
        <li>
          <KpiCard
            title="Costo de Ventas"
            value={`$${costoVentas.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4 text-amber-500" aria-hidden="true" />}
            subtitle="Costos directos de mercadería"
          />
        </li>
        <li>
          <KpiCard
            title="Gastos Operativos"
            value={`$${gastosOperativos.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4 text-rose-500" aria-hidden="true" />}
            subtitle="Alquiler, sueldos y servicios"
          />
        </li>
        <li>
          <KpiCard
            title="Ganancia Bruta Mes"
            value={`$${gananciaBruta.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />}
            badge={
              <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                Margen: {margenBruto.toFixed(1)}%
              </span>
            }
          />
        </li>
      </ul>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
        <li>
          <KpiCard
            title="Ganancia Neta Mes"
            value={`$${branch.ganancias_netas_mes.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-4 h-4" aria-hidden="true" />}
            highlight={branch.ganancias_netas_mes <= 0}
            subtitle="Bruta - Gastos Op."
          />
        </li>
        <li>
          <KpiCard
            title="Margen Neto Mes"
            value={`${branch.margen_neto_mes.toFixed(1)}%`}
            badge={
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${marginColor}`}>
                {branch.margen_neto_mes >= 10
                  ? 'Saludable (≥10%)'
                  : branch.margen_neto_mes > 0
                  ? 'Baja Rentabilidad (<10%)'
                  : 'Crítico (≤0%)'}
              </span>
            }
            subtitle="Objetivo: >= 10%"
            highlight={branch.margen_neto_mes < 10}
          />
        </li>
        <li>
          <KpiCard
            title="Ventas Acumuladas Año"
            value={`$${branch.ventas_anio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp className="w-4 h-4 text-blue-600" aria-hidden="true" />}
          />
        </li>
        <li>
          <KpiCard
            title="Ganancias Netas Año"
            value={`$${branch.ganancias_netas_anio.toLocaleString('es-AR', { minimumFractionDigits: 2 })}`}
            icon={<TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />}
          />
        </li>
      </ul>
    </section>
  );
};
