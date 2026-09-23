import React from 'react';
import { LineChart as LineChartIcon } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { BranchDetail } from '../../types';
import { BRANCH_COLORS } from './constants';

interface ComparativeSalesChartProps {
  data: Record<string, any>[];
  branches: BranchDetail[];
  selectedMonths: number;
}

export const ComparativeSalesChart: React.FC<ComparativeSalesChartProps> = ({
  data,
  branches,
  selectedMonths,
}) => {
  return (
    <figure className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 m-0">
      <figcaption className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <LineChartIcon className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <span>Evolución Temporal Comparativa de Ventas</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Comparación mes a mes de cada sucursal a lo largo de los últimos {selectedMonths} meses
          </p>
        </div>
      </figcaption>

      <div
        className="h-80 w-full"
        role="img"
        aria-label={`Gráfico de líneas comparativo de evolución temporal de ventas de ${branches.length} sucursales en los últimos ${selectedMonths} meses`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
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
                name,
              ]}
              contentStyle={{
                backgroundColor: '#ffffff',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
            {branches.map((b, idx) => (
              <Line
                key={b.id}
                type="monotone"
                dataKey={b.direccion}
                name={b.direccion}
                stroke={BRANCH_COLORS[idx % BRANCH_COLORS.length]}
                strokeWidth={2.5}
                dot={{ r: 2 }}
                activeDot={{ r: 5 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
};
