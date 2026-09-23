import React from 'react';
import { Users, ChevronDown, ChevronUp } from 'lucide-react';
import { BranchDetail } from '../../types';

interface ComparativeEmployeesSectionProps {
  branches: BranchDetail[];
  expandedBranchEmployees: { [id: number]: boolean };
  onToggleEmployees: (branchId: number) => void;
}

export const ComparativeEmployeesSection: React.FC<ComparativeEmployeesSectionProps> = ({
  branches,
  expandedBranchEmployees,
  onToggleEmployees,
}) => {
  return (
    <section
      aria-labelledby="employees-section-title"
      className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4"
    >
      <header className="border-b border-slate-100 pb-3">
        <h3 id="employees-section-title" className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Nómina de Empleados por Sucursal
        </h3>
        <p className="text-xs text-slate-500">
          Las nóminas están cerradas por defecto. Puedes expandir cada sucursal de forma independiente.
        </p>
      </header>

      <div className="space-y-3">
        {branches.map((b) => {
          const isExpanded = !!expandedBranchEmployees[b.id];
          const tableId = `employees-table-${b.id}`;

          return (
            <article key={b.id} className="border border-slate-200 rounded-lg overflow-hidden">
              <header>
                <button
                  type="button"
                  onClick={() => onToggleEmployees(b.id)}
                  aria-expanded={isExpanded}
                  aria-controls={tableId}
                  className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/80 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    <span className="font-bold text-xs text-slate-900">
                      Sucursal {b.direccion}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      ({b.empleados.length} empleados activos)
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-xs font-semibold text-blue-600">
                    <span>{isExpanded ? 'Ocultar empleados' : 'Ver empleados'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                    )}
                  </div>
                </button>
              </header>

              {isExpanded && (
                <div id={tableId} className="border-t border-slate-200 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <caption className="sr-only">
                      Nómina de empleados activos de la sucursal {b.direccion}
                    </caption>
                    <thead className="bg-white text-slate-600 uppercase font-semibold border-b border-slate-100">
                      <tr>
                        <th scope="col" className="px-6 py-2.5">Nombre</th>
                        <th scope="col" className="px-6 py-2.5">DNI</th>
                        <th scope="col" className="px-6 py-2.5">Rol</th>
                        <th scope="col" className="px-6 py-2.5 text-right">Sueldo</th>
                        <th scope="col" className="px-6 py-2.5 text-center">Asistencias / Faltas</th>
                        <th scope="col" className="px-6 py-2.5 text-center">Antigüedad</th>
                        <th scope="col" className="px-6 py-2.5 text-center">Edad</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {b.empleados.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-6 py-4 text-center text-slate-400">
                            Sin empleados registrados en esta sucursal.
                          </td>
                        </tr>
                      ) : (
                        b.empleados.map((emp) => (
                          <tr key={emp.id} className="hover:bg-slate-50/50">
                            <td className="px-6 py-2.5 font-semibold text-slate-900">
                              {emp.nombre}
                            </td>
                            <td className="px-6 py-2.5 font-mono text-slate-600">{emp.dni}</td>
                            <td className="px-6 py-2.5 text-slate-700">{emp.rol}</td>
                            <td className="px-6 py-2.5 text-right font-medium text-slate-800">
                              ${emp.sueldo.toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-6 py-2.5 text-center text-slate-600">
                              <span className="text-emerald-700 font-medium">
                                {emp.asistencias}
                              </span>{' '}
                              / <span className="text-red-600 font-medium">{emp.faltas}</span>
                            </td>
                            <td className="px-6 py-2.5 text-center text-slate-600">
                              {emp.antiguedad} años
                            </td>
                            <td className="px-6 py-2.5 text-center text-slate-600">
                              {emp.edad} años
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
};
