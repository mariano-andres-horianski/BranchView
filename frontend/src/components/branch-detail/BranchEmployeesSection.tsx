import React from 'react';
import { Users, Plus, ChevronDown, ChevronUp, Edit2, Trash2 } from 'lucide-react';
import { Employee } from '../../types';

interface BranchEmployeesSectionProps {
  employees: Employee[];
  isExpanded: boolean;
  isBranchManager: boolean;
  onToggleExpand: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (employee: Employee) => void;
  onSelectDelete: (employee: Employee) => void;
}

export const BranchEmployeesSection: React.FC<BranchEmployeesSectionProps> = ({
  employees,
  isExpanded,
  isBranchManager,
  onToggleExpand,
  onOpenCreate,
  onOpenEdit,
  onSelectDelete,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleExpand();
    }
  };

  return (
    <section
      aria-labelledby="employees-section-heading"
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
    >
      <header
        role="button"
        tabIndex={0}
        onClick={onToggleExpand}
        onKeyDown={handleKeyDown}
        aria-expanded={isExpanded}
        aria-controls="employees-table-container"
        className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/60 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
      >
        <div className="flex items-center gap-3">
          <figure
            className="p-2 rounded-lg bg-slate-100 text-slate-600 m-0"
            aria-hidden="true"
          >
            <Users className="w-4 h-4" />
          </figure>
          <div>
            <h3 id="employees-section-heading" className="text-sm font-bold text-slate-900">
              Nómina de Empleados ({employees.length} activos)
            </h3>
            <p className="text-xs text-slate-500">
              {isExpanded
                ? 'Haz clic para colapsar la nómina'
                : 'Sección colapsada por defecto. Haz clic para expandir y consultar.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isBranchManager && isExpanded && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCreate();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Contratar Empleado</span>
            </button>
          )}
          <span className="p-1 rounded-md text-slate-400">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-5 h-5" aria-hidden="true" />
            )}
          </span>
        </div>
      </header>

      {isExpanded && (
        <div id="employees-table-container" className="border-t border-slate-100 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Nómina activa de empleados de la sucursal</caption>
            <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th scope="col" className="px-6 py-3">Nombre</th>
                <th scope="col" className="px-6 py-3">DNI</th>
                <th scope="col" className="px-6 py-3">Rol</th>
                <th scope="col" className="px-6 py-3">Sueldo</th>
                <th scope="col" className="px-6 py-3">Asistencias / Faltas</th>
                <th scope="col" className="px-6 py-3">Antigüedad</th>
                <th scope="col" className="px-6 py-3">Edad</th>
                {isBranchManager && (
                  <th scope="col" className="px-6 py-3 text-right">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={isBranchManager ? 8 : 7} className="px-6 py-6 text-center text-slate-400">
                    No hay empleados activos en esta sucursal.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-3 font-semibold text-slate-900">{emp.nombre}</td>
                    <td className="px-6 py-3 font-mono text-slate-600">{emp.dni}</td>
                    <td className="px-6 py-3 text-slate-700">{emp.rol}</td>
                    <td className="px-6 py-3 font-medium text-slate-800">
                      ${emp.sueldo.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-3 text-slate-600">
                      <span className="text-emerald-700 font-medium">{emp.asistencias}</span> /{' '}
                      <span className="text-red-600 font-medium">{emp.faltas}</span>
                    </td>
                    <td className="px-6 py-3 text-slate-600">{emp.antiguedad} años</td>
                    <td className="px-6 py-3 text-slate-600">{emp.edad} años</td>
                    {isBranchManager && (
                      <td className="px-6 py-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(emp)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                          title={`Editar empleado ${emp.nombre}`}
                          aria-label={`Editar empleado ${emp.nombre}`}
                        >
                          <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectDelete(emp)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title={`Dar de baja lógicamente a ${emp.nombre}`}
                          aria-label={`Dar de baja lógicamente a ${emp.nombre}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
