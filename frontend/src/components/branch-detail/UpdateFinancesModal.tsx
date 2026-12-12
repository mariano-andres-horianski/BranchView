import React, { useId } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Modal } from '../common/Modal';

export interface FinanceFormData {
  sales: number;
  cost_of_sales: number;
  operating_expenses: number;
  annual_sales?: number;
}

interface UpdateFinancesModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: FinanceFormData;
  onChange: (form: FinanceFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const UpdateFinancesModal: React.FC<UpdateFinancesModalProps> = ({
  isOpen,
  onClose,
  form,
  onChange,
  onSubmit,
}) => {
  const salesId = useId();
  const costOfSalesId = useId();
  const operatingExpensesId = useId();

  const s = form.sales;
  const c = form.cost_of_sales;
  const op = form.operating_expenses;
  const gp = s - c;
  const np = gp - op;
  const gm = s > 0 ? (gp / s) * 100 : 0;
  const nm = s > 0 ? (np / s) * 100 : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Current Month Financials"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="space-y-4 border-0 p-0 m-0">
          <legend className="sr-only">Financial update form</legend>

          <div>
            <label htmlFor={salesId} className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly Sales ($) *
            </label>
            <input
              id={salesId}
              type="number"
              step="any"
              min="0"
              required
              value={form.sales}
              onChange={(e) =>
                onChange({ ...form, sales: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={costOfSalesId} className="block text-xs font-semibold text-slate-700 mb-1">
              Cost of Sales ($) *
            </label>
            <input
              id={costOfSalesId}
              type="number"
              step="any"
              min="0"
              required
              value={form.cost_of_sales}
              onChange={(e) =>
                onChange({ ...form, cost_of_sales: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Direct cost of goods sold or ingredients consumed.
            </p>
          </div>

          <div>
            <label htmlFor={operatingExpensesId} className="block text-xs font-semibold text-slate-700 mb-1">
              Operating Expenses ($) *
            </label>
            <input
              id={operatingExpensesId}
              type="number"
              step="any"
              min="0"
              required
              value={form.operating_expenses}
              onChange={(e) =>
                onChange({ ...form, operating_expenses: parseFloat(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Running costs: rent, utilities, payroll, and maintenance.
            </p>
          </div>
        </fieldset>

        {/* Live derived preview */}
        <section
          aria-live="polite"
          className="bg-slate-50 rounded-xl p-4 border border-slate-200 text-xs space-y-2.5 mt-3"
        >
          <header className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
            Automatically Derived Calculations (Preview)
          </header>
          <output
            htmlFor={`${salesId} ${costOfSalesId} ${operatingExpensesId}`}
            className="grid grid-cols-2 gap-3 text-slate-600 block"
          >
            <div>
              <span className="text-[11px] text-slate-500 block">Gross Profit:</span>
              <strong className={`text-sm ${gp < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                ${gp.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Gross Margin:</span>
              <strong className={`text-sm ${gm < 0 ? 'text-red-600' : 'text-slate-900'}`}>
                {gm.toFixed(1)}%
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Net Profit:</span>
              <strong className={`text-sm ${np <= 0 ? 'text-red-600' : 'text-emerald-700'}`}>
                ${np.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </strong>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block">Net Margin:</span>
              <strong className={`text-sm ${nm < 10 ? 'text-amber-600' : 'text-emerald-700'}`}>
                {nm.toFixed(1)}%
              </strong>
            </div>
          </output>

          {nm < 10 && (
            <div
              role="alert"
              className="text-[11px] flex items-center gap-2 text-amber-800 bg-amber-50 p-2.5 rounded-lg border border-amber-200 mt-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" aria-hidden="true" />
              <span>
                {nm <= 0
                  ? 'Will trigger a RED ALERT (Zero or negative net profit)'
                  : 'Will trigger an ORANGE ALERT (Net margin < 10%)'}
              </span>
            </div>
          )}
        </section>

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
            Save & Recalculate
          </button>
        </footer>
      </form>
    </Modal>
  );
};
