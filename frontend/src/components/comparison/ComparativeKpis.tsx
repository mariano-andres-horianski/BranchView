import React from 'react';
import { Award, TrendingUp, Percent } from 'lucide-react';
import { ComparativeBranchTotal } from '../../types';

interface ComparativeKpisProps {
  salesLeader: ComparativeBranchTotal | null;
  profitLeader: ComparativeBranchTotal | null;
  marginLeader: ComparativeBranchTotal | null;
  groupTotalSales: number;
  groupTotalProfit: number;
  groupAvgMargin: number;
  selectedMonths: number;
}

export const ComparativeKpis: React.FC<ComparativeKpisProps> = ({
  salesLeader,
  profitLeader,
  marginLeader,
  groupTotalSales,
  groupTotalProfit,
  groupAvgMargin,
  selectedMonths,
}) => {
  return (
    <section aria-labelledby="group-kpis-heading">
      <h2 id="group-kpis-heading" className="sr-only">
        Indicadores Clave de Rendimiento del Grupo
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Líder en Ventas */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>Líder en Ventas</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Sucursal líder en ventas</dt>
            <dd className="text-sm font-bold text-slate-900 truncate m-0" title={salesLeader?.direccion}>
              {salesLeader?.direccion || '—'}
            </dd>
            <dt className="sr-only">Monto de ventas acumuladas</dt>
            <dd className="text-xs text-slate-600 font-semibold mt-0.5 m-0">
              ${salesLeader?.ventas_total.toLocaleString('es-AR') ?? '0'}
            </dd>
          </dl>
        </article>

        {/* Card 2: Líder Ganancia Neta */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>Líder Ganancia Neta</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Sucursal líder en ganancia neta</dt>
            <dd className="text-sm font-bold text-slate-900 truncate m-0" title={profitLeader?.direccion}>
              {profitLeader?.direccion || '—'}
            </dd>
            <dt className="sr-only">Monto de ganancia neta</dt>
            <dd className="text-xs text-emerald-700 font-semibold mt-0.5 m-0">
              ${profitLeader?.ganancias_netas_total.toLocaleString('es-AR') ?? '0'}
            </dd>
          </dl>
        </article>

        {/* Card 3: Mayor Margen Neto */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="flex items-center gap-1.5 text-[11px] font-semibold text-purple-600 uppercase tracking-wider">
            <Percent className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>Mayor Margen Neto</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Sucursal con mayor margen neto</dt>
            <dd className="text-sm font-bold text-slate-900 truncate m-0" title={marginLeader?.direccion}>
              {marginLeader?.direccion || '—'}
            </dd>
            <dt className="sr-only">Porcentaje de margen neto</dt>
            <dd className="text-xs text-purple-700 font-semibold mt-0.5 m-0">
              {marginLeader?.margen_neto_promedio.toFixed(1) ?? '0'}% prom.
            </dd>
          </dl>
        </article>

        {/* Card 4: Ventas Totales Grupo */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <h3>Ventas Totales Grupo</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Total de ventas del grupo</dt>
            <dd className="text-sm font-bold text-slate-900 m-0">
              ${groupTotalSales.toLocaleString('es-AR')}
            </dd>
            <dt className="sr-only">Período evaluado</dt>
            <dd className="text-[11px] text-slate-400 mt-0.5 m-0">
              En {selectedMonths} meses
            </dd>
          </dl>
        </article>

        {/* Card 5: Ganancia Neta Grupo */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <h3>Ganancia Neta Grupo</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Total de ganancias netas del grupo</dt>
            <dd className="text-sm font-bold text-slate-900 m-0">
              ${groupTotalProfit.toLocaleString('es-AR')}
            </dd>
            <dt className="sr-only">Período evaluado</dt>
            <dd className="text-[11px] text-slate-400 mt-0.5 m-0">
              En {selectedMonths} meses
            </dd>
          </dl>
        </article>

        {/* Card 6: Margen Grupo Promedio */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <h3>Margen Grupo Promedio</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Margen promedio del grupo</dt>
            <dd className="text-sm font-bold text-slate-900 m-0">
              {groupAvgMargin.toFixed(1)}%
            </dd>
            <dt className="sr-only">Descripción</dt>
            <dd className="text-[11px] text-slate-400 mt-0.5 m-0">
              Rentabilidad global
            </dd>
          </dl>
        </article>
      </div>
    </section>
  );
};
