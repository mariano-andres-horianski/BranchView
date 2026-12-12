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
        Group Key Performance Indicators
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Card 1: Sales Leader */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600 uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>Sales Leader</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Top branch by sales</dt>
            <dd className="text-sm font-bold text-slate-900 truncate m-0" title={salesLeader?.address}>
              {salesLeader?.address || '—'}
            </dd>
            <dt className="sr-only">Cumulative sales amount</dt>
            <dd className="text-xs text-slate-600 font-semibold mt-0.5 m-0">
              ${salesLeader?.total_sales.toLocaleString('en-US') ?? '0'}
            </dd>
          </dl>
        </article>

        {/* Card 2: Net Profit Leader */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>Net Profit Leader</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Top branch by net profit</dt>
            <dd className="text-sm font-bold text-slate-900 truncate m-0" title={profitLeader?.address}>
              {profitLeader?.address || '—'}
            </dd>
            <dt className="sr-only">Cumulative net profit amount</dt>
            <dd className="text-xs text-emerald-700 font-semibold mt-0.5 m-0">
              ${profitLeader?.total_net_profit.toLocaleString('en-US') ?? '0'}
            </dd>
          </dl>
        </article>

        {/* Card 3: Highest Net Margin */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="flex items-center gap-1.5 text-[11px] font-semibold text-purple-600 uppercase tracking-wider">
            <Percent className="w-3.5 h-3.5" aria-hidden="true" />
            <h3>Top Net Margin</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Branch with highest net margin</dt>
            <dd className="text-sm font-bold text-slate-900 truncate m-0" title={marginLeader?.address}>
              {marginLeader?.address || '—'}
            </dd>
            <dt className="sr-only">Average net margin percentage</dt>
            <dd className="text-xs text-purple-700 font-semibold mt-0.5 m-0">
              {marginLeader?.average_net_margin.toFixed(1) ?? '0'}% avg.
            </dd>
          </dl>
        </article>

        {/* Card 4: Group Total Sales */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <h3>Group Total Sales</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Total group sales</dt>
            <dd className="text-sm font-bold text-slate-900 m-0">
              ${groupTotalSales.toLocaleString('en-US')}
            </dd>
            <dt className="sr-only">Evaluated period</dt>
            <dd className="text-[11px] text-slate-400 mt-0.5 m-0">
              Over {selectedMonths} months
            </dd>
          </dl>
        </article>

        {/* Card 5: Group Net Profit */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <h3>Group Net Profit</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Total group net profit</dt>
            <dd className="text-sm font-bold text-slate-900 m-0">
              ${groupTotalProfit.toLocaleString('en-US')}
            </dd>
            <dt className="sr-only">Evaluated period</dt>
            <dd className="text-[11px] text-slate-400 mt-0.5 m-0">
              Over {selectedMonths} months
            </dd>
          </dl>
        </article>

        {/* Card 6: Group Avg Margin */}
        <article className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <header className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <h3>Group Avg. Margin</h3>
          </header>
          <dl className="mt-1.5 m-0">
            <dt className="sr-only">Group average net margin</dt>
            <dd className="text-sm font-bold text-slate-900 m-0">
              {groupAvgMargin.toFixed(1)}%
            </dd>
            <dt className="sr-only">Description</dt>
            <dd className="text-[11px] text-slate-400 mt-0.5 m-0">
              Overall profitability
            </dd>
          </dl>
        </article>
      </div>
    </section>
  );
};
