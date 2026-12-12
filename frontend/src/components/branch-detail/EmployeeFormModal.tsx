import React, { useId } from 'react';
import { Modal } from '../common/Modal';
import { Employee } from '../../types';

export interface EmployeeFormData {
  name: string;
  national_id: string;
  role: string;
  salary: number;
  attendances: number;
  absences: number;
  seniority: number;
  age: number;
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
  const nameId = useId();
  const nationalIdFieldId = useId();
  const roleId = useId();
  const salaryId = useId();
  const attendancesId = useId();
  const absencesId = useId();
  const seniorityId = useId();
  const ageId = useId();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingEmployee ? 'Edit Employee Details' : 'Hire / Register Employee'}
      maxWidth="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-0 p-0 m-0">
          <legend className="sr-only">Employee registration and editing form</legend>

          <div>
            <label htmlFor={nameId} className="block text-xs font-semibold text-slate-700 mb-1">
              Full Name *
            </label>
            <input
              id={nameId}
              type="text"
              required
              value={form.name}
              onChange={(e) => onChange({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={nationalIdFieldId} className="block text-xs font-semibold text-slate-700 mb-1">
              ID Number *
            </label>
            <input
              id={nationalIdFieldId}
              type="text"
              required
              value={form.national_id}
              onChange={(e) => onChange({ ...form, national_id: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={roleId} className="block text-xs font-semibold text-slate-700 mb-1">
              Role / Position *
            </label>
            <input
              id={roleId}
              type="text"
              required
              placeholder="e.g. Barista, Shift Lead, Cashier"
              value={form.role}
              onChange={(e) => onChange({ ...form, role: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={salaryId} className="block text-xs font-semibold text-slate-700 mb-1">
              Salary ($) *
            </label>
            <input
              id={salaryId}
              type="number"
              min="0"
              step="any"
              required
              value={form.salary}
              onChange={(e) =>
                onChange({ ...form, salary: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={attendancesId} className="block text-xs font-semibold text-slate-700 mb-1">
              Attendances
            </label>
            <input
              id={attendancesId}
              type="number"
              min="0"
              value={form.attendances}
              onChange={(e) =>
                onChange({ ...form, attendances: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={absencesId} className="block text-xs font-semibold text-slate-700 mb-1">
              Absences
            </label>
            <input
              id={absencesId}
              type="number"
              min="0"
              value={form.absences}
              onChange={(e) =>
                onChange({ ...form, absences: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={seniorityId} className="block text-xs font-semibold text-slate-700 mb-1">
              Seniority (years)
            </label>
            <input
              id={seniorityId}
              type="number"
              min="0"
              value={form.seniority}
              onChange={(e) =>
                onChange({ ...form, seniority: parseInt(e.target.value, 10) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={ageId} className="block text-xs font-semibold text-slate-700 mb-1">
              Age
            </label>
            <input
              id={ageId}
              type="number"
              min="16"
              max="99"
              value={form.age}
              onChange={(e) =>
                onChange({ ...form, age: parseInt(e.target.value, 10) || 18 })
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
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
          >
            {editingEmployee ? 'Save Changes' : 'Register Employee'}
          </button>
        </footer>
      </form>
    </Modal>
  );
};
