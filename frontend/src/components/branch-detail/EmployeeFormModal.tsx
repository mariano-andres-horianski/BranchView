import React, { useId } from 'react';
import { Modal } from '../common/Modal';
import { Employee } from '../../types';

export interface EmployeeFormData {
  nombre: string;
  dni: string;
  rol: string;
  sueldo: number;
  asistencias: number;
  faltas: number;
  antiguedad: number;
  edad: number;
}

interface EmployeeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingEmployee: Employee | null;
  form: EmployeeFormData;
  onChange: (form: EmployeeFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
  isOpen,
  onClose,
  editingEmployee,
  form,
  onChange,
  onSubmit,
}) => {
  const nombreId = useId();
  const dniId = useId();
  const rolId = useId();
  const sueldoId = useId();
  const asistenciasId = useId();
  const faltasId = useId();
  const antiguedadId = useId();
  const edadId = useId();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingEmployee ? 'Editar Datos de Empleado' : 'Contratar / Registrar Empleado'}
      maxWidth="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-0 p-0 m-0">
          <legend className="sr-only">Formulario de registro y edición de empleado</legend>

          <div>
            <label htmlFor={nombreId} className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre Completo *
            </label>
            <input
              id={nombreId}
              type="text"
              required
              value={form.nombre}
              onChange={(e) => onChange({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={dniId} className="block text-xs font-semibold text-slate-700 mb-1">
              DNI *
            </label>
            <input
              id={dniId}
              type="text"
              required
              value={form.dni}
              onChange={(e) => onChange({ ...form, dni: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={rolId} className="block text-xs font-semibold text-slate-700 mb-1">
              Rol / Puesto *
            </label>
            <input
              id={rolId}
              type="text"
              required
              placeholder="Ej. Barista, Encargado, Cajero"
              value={form.rol}
              onChange={(e) => onChange({ ...form, rol: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={sueldoId} className="block text-xs font-semibold text-slate-700 mb-1">
              Sueldo ($) *
            </label>
            <input
              id={sueldoId}
              type="number"
              min="0"
              step="any"
              required
              value={form.sueldo}
              onChange={(e) =>
                onChange({ ...form, sueldo: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={asistenciasId} className="block text-xs font-semibold text-slate-700 mb-1">
              Asistencias
            </label>
            <input
              id={asistenciasId}
              type="number"
              min="0"
              value={form.asistencias}
              onChange={(e) =>
                onChange({ ...form, asistencias: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={faltasId} className="block text-xs font-semibold text-slate-700 mb-1">
              Faltas
            </label>
            <input
              id={faltasId}
              type="number"
              min="0"
              value={form.faltas}
              onChange={(e) =>
                onChange({ ...form, faltas: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={antiguedadId} className="block text-xs font-semibold text-slate-700 mb-1">
              Antigüedad (años)
            </label>
            <input
              id={antiguedadId}
              type="number"
              min="0"
              value={form.antiguedad}
              onChange={(e) =>
                onChange({ ...form, antiguedad: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={edadId} className="block text-xs font-semibold text-slate-700 mb-1">
              Edad
            </label>
            <input
              id={edadId}
              type="number"
              min="16"
              max="99"
              value={form.edad}
              onChange={(e) =>
                onChange({ ...form, edad: parseInt(e.target.value, 10) || 18 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
        </fieldset>

        <footer className="pt-4 flex justify-end gap-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
          >
            {editingEmployee ? 'Guardar Cambios' : 'Registrar Empleado'}
          </button>
        </footer>
      </form>
    </Modal>
  );
};
