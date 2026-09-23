import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { ComparativeBranchTotal } from '../../types';

interface ComparativeMarginRankingChartsProps {
  branchTotals: ComparativeBranchTotal[];
  ranking: ComparativeBranchTotal[];
  selectedMonths: number;
}

export const ComparativeMarginRankingCharts: React.FC<ComparativeMarginRankingChartsProps> = ({
  branchTotals,
  ranking,
  selectedMonths,
}) => {
  return (
    <section aria-label="Márgenes promedio y ranking de sucursales">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart: Margins Comparison */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Comparación de Márgenes Promedio (%)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Margen Bruto vs. Margen Neto con línea crítica de rentabilidad del 10%
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label="Gráfico de barras de comparación entre margen bruto y neto por sucursal"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchTotals} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="direccion" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    `${Number(val).toFixed(1)}%`,
                    name === 'margen_bruto_promedio' || name === 'Margen Bruto %'
                      ? 'Margen Bruto %'
                      : 'Margen Neto %',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
                <ReferenceLine
                  y={10}
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  label={{
                    value: 'Límite Crítico 10%',
                    position: 'insideTopRight',
                    fill: '#ef4444',
                    fontSize: 10,
                  }}
                />
                <Bar
                  dataKey="margen_bruto_promedio"
                  name="Margen Bruto %"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="margen_neto_promedio"
                  name="Margen Neto %"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>

        {/* Chart: Horizontal Ranking Bar Chart */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Ranking de Sucursales por Ventas Totales
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Ordenadas de mayor a menor facturación en los últimos {selectedMonths} meses
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label={`Ranking de sucursales por ventas totales en los últimos ${selectedMonths} meses`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={ranking}
                margin={{ top: 10, right: 25, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <YAxis
                  type="category"
                  dataKey="direccion"
                  tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  width={90}
                />
                <Tooltip
                  formatter={(val: any) => [
                    `$${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                    'Ventas Acumuladas',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="ventas_total" name="Ventas Acumuladas" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>
    </section>
  );
};
