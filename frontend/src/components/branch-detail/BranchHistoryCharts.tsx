import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { MonthlyFinance } from '../../types';

interface BranchHistoryChartsProps {
  history: MonthlyFinance[];
  selectedMonths: number;
}

export const BranchHistoryCharts: React.FC<BranchHistoryChartsProps> = ({
  history,
  selectedMonths,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Gráfico 1: Evolución de Ventas */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Evolución de Ventas Mensuales
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Trayectoria de ingresos en los últimos {selectedMonths} meses
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="mes_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val: any) => [
                  `$${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                  'Ventas',
                ]}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="ventas"
                stroke="#2563eb"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#2563eb' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      {/* Gráfico 2: Ventas vs Ganancias Netas */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Ventas vs. Ganancias Netas
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Comparación directa de facturación bruta y resultado neto final
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="mes_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val: any, name: any) => [
                  `$${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                  name === 'ventas' || name === 'Ventas' ? 'Ventas' : 'Ganancias Netas',
                ]}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
              <Line
                type="monotone"
                dataKey="ventas"
                name="Ventas"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="ganancias_netas"
                name="Ganancias Netas"
                stroke="#10b981"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      {/* Gráfico 3: Margen Neto (%) con Línea de 10% */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Margen Neto (%) y Umbral Crítico
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Alerta si cae por debajo del 10% (umbral de rentabilidad)
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="mes_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                unit="%"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(val: any) => [`${Number(val).toFixed(1)}%`, 'Margen Neto']}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <ReferenceLine
                y={10}
                stroke="#ef4444"
                strokeDasharray="4 4"
                label={{
                  value: 'Límite Crítico 10%',
                  position: 'insideTopRight',
                  fill: '#ef4444',
                  fontSize: 11,
                }}
              />
              <Line
                type="monotone"
                dataKey="margen_neto"
                name="Margen Neto %"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#8b5cf6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      {/* Gráfico 4: Costos y Gastos Operativos */}
      <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 flex flex-col m-0">
        <figcaption className="flex items-center justify-between mb-4">
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Estructura de Costos y Gastos
            </h4>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Costo de mercadería vs. Gastos operativos mensuales
            </p>
          </div>
        </figcaption>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={history} margin={{ top: 10, right: 15, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="mes_label" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(val: any, name: any) => [
                  `$${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2 })}`,
                  name === 'costo_ventas' || name === 'Costo de Ventas'
                    ? 'Costo de Ventas'
                    : 'Gastos Operativos',
                ]}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 6 }} />
              <Bar
                dataKey="costo_ventas"
                name="Costo de Ventas"
                fill="#f59e0b"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="gastos_operativos"
                name="Gastos Operativos"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  );
};
