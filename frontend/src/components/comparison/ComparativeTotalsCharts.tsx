import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { ComparativeBranchTotal } from '../../types';

interface ComparativeTotalsChartsProps {
  branchTotals: ComparativeBranchTotal[];
  selectedMonths: number;
}

export const ComparativeTotalsCharts: React.FC<ComparativeTotalsChartsProps> = ({
  branchTotals,
  selectedMonths,
}) => {
  return (
    <section aria-label="Comparativa de totales de ventas y ganancias por sucursal">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart: Total Sales by Branch */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Ventas Totales por Sucursal ({selectedMonths}m)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Comparativa de facturación acumulada en el período seleccionado
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label={`Gráfico de barras de ventas totales por sucursal en ${selectedMonths} meses`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchTotals} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="direccion" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val: any) => [
                    `$${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                    'Ventas Totales',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="ventas_total" name="Ventas Totales" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>

        {/* Chart: Net Profit by Branch */}
        <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
          <figcaption className="mb-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Ganancias Netas por Sucursal ({selectedMonths}m)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Resultado neto acumulado después de costos y gastos operativos
            </p>
          </figcaption>

          <div
            className="h-64 w-full"
            role="img"
            aria-label={`Gráfico de barras de ganancias netas por sucursal en ${selectedMonths} meses`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={branchTotals} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="direccion" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(val: any) => [
                    `$${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                    'Ganancia Neta Total',
                  ]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="ganancias_netas_total"
                  name="Ganancia Neta Total"
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>
      </div>
    </section>
  );
};
