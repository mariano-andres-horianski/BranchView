import React from 'react';
import { Search, X, Filter, Package, TrendingDown, Wrench } from 'lucide-react';
import { CategoryFilterButton, ClearFiltersButton } from './AlertButtons';

export interface AlertFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterType: 'all' | 'stock' | 'financial' | 'manual';
  onFilterTypeChange: (type: 'all' | 'stock' | 'financial' | 'manual') => void;
  filterBranch: string;
  onFilterBranchChange: (branch: string) => void;
  uniqueBranches: string[];
  isSupervisor: boolean;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export const AlertFilters: React.FC<AlertFiltersProps> = ({
  searchQuery,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  filterBranch,
  onFilterBranchChange,
  uniqueBranches,
  isSupervisor,
  hasActiveFilters,
  onClearFilters,
}) => {
  return (
    <section
      aria-label="Search and filter controls"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4"
    >
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col md:flex-row gap-3"
      >
        {/* Text search */}
        <p className="flex-1 relative m-0">
          <label htmlFor="alerts-search-input" className="sr-only">
            Search alerts by reason, product, or branch
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="alerts-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by reason, product, branch, or reporter..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </p>

        {/* Branch selector (supervisor only when multiple branches exist) */}
        {isSupervisor && uniqueBranches.length > 1 && (
          <p className="w-full md:w-64 m-0">
            <label htmlFor="branch-filter-select" className="sr-only">
              Filter by branch
            </label>
            <select
              id="branch-filter-select"
              value={filterBranch}
              onChange={(e) => onFilterBranchChange(e.target.value)}
              className="w-full py-2 px-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/60 font-medium text-slate-700"
            >
              <option value="all">All branches</option>
              {uniqueBranches.map((addr) => (
                <option key={addr} value={addr}>
                  {addr}
                </option>
              ))}
            </select>
          </p>
        )}
      </form>

      {/* Category / Type filter navigation */}
      <nav
        aria-label="Filter by incident type"
        className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100"
      >
        <ul className="flex flex-wrap items-center gap-2 list-none p-0 m-0">
          <li className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Type:</span>
          </li>

          <li>
            <CategoryFilterButton
              label="All"
              isActive={filterType === 'all'}
              onClick={() => onFilterTypeChange('all')}
            />
          </li>

          <li>
            <CategoryFilterButton
              label="Supply Stock"
              isActive={filterType === 'stock'}
              icon={Package}
              onClick={() => onFilterTypeChange('stock')}
            />
          </li>

          <li>
            <CategoryFilterButton
              label="Financial Margin"
              isActive={filterType === 'financial'}
              icon={TrendingDown}
              onClick={() => onFilterTypeChange('financial')}
            />
          </li>

          <li>
            <CategoryFilterButton
              label="Operational Incidents"
              isActive={filterType === 'manual'}
              icon={Wrench}
              onClick={() => onFilterTypeChange('manual')}
            />
          </li>
        </ul>

        {hasActiveFilters && <ClearFiltersButton onClear={onClearFilters} />}
      </nav>
    </section>
  );
};
