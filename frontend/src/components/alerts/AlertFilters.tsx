import React from 'react';
import { Search, X, Filter, Package, TrendingDown, Wrench } from 'lucide-react';
import { CategoryFilterButton, ClearFiltersButton } from './AlertButtons';

export interface AlertFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterType: 'todos' | 'stock' | 'financiera' | 'manual';
  onFilterTypeChange: (type: 'todos' | 'stock' | 'financiera' | 'manual') => void;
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
      aria-label="Controles de búsqueda y filtros"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4"
    >
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col md:flex-row gap-3"
      >
        {/* Buscador de texto */}
        <p className="flex-1 relative m-0">
          <label htmlFor="alerts-search-input" className="sr-only">
            Buscar alertas por motivo, producto o sucursal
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
            placeholder="Buscar por motivo, producto, sucursal o reporte..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Borrar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </p>

        {/* Selector de Sucursal (exclusivo supervisor si hay sucursales múltiples) */}
        {isSupervisor && uniqueBranches.length > 1 && (
          <p className="w-full md:w-64 m-0">
            <label htmlFor="branch-filter-select" className="sr-only">
              Filtrar por sucursal
            </label>
            <select
              id="branch-filter-select"
              value={filterBranch}
              onChange={(e) => onFilterBranchChange(e.target.value)}
              className="w-full py-2 px-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/60 font-medium text-slate-700"
            >
              <option value="todas">Todas las sucursales</option>
              {uniqueBranches.map((dir) => (
                <option key={dir} value={dir}>
                  {dir}
                </option>
              ))}
            </select>
          </p>
        )}
      </form>

      {/* Navegación y filtro por Categoría / Tipo */}
      <nav
        aria-label="Filtro por tipo de incidente"
        className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100"
      >
        <ul className="flex flex-wrap items-center gap-2 list-none p-0 m-0">
          <li className="text-xs font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Tipo:</span>
          </li>

          <li>
            <CategoryFilterButton
              label="Todos"
              isActive={filterType === 'todos'}
              onClick={() => onFilterTypeChange('todos')}
            />
          </li>

          <li>
            <CategoryFilterButton
              label="Stock de Insumos"
              isActive={filterType === 'stock'}
              icon={Package}
              onClick={() => onFilterTypeChange('stock')}
            />
          </li>

          <li>
            <CategoryFilterButton
              label="Rentabilidad Financiera"
              isActive={filterType === 'financiera'}
              icon={TrendingDown}
              onClick={() => onFilterTypeChange('financiera')}
            />
          </li>

          <li>
            <CategoryFilterButton
              label="Incidentes Operativos"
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
