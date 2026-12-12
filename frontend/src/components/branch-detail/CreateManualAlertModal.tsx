import React, { useId } from 'react';
import { Modal } from '../common/Modal';

export interface AlertFormData {
  severity: 'red' | 'orange' | 'yellow';
  message: string;
  detail: string;
}

interface CreateManualAlertModalProps {
  isOpen: boolean;
  onClose: () => void;
  form: AlertFormData;
  onChange: (form: AlertFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const CreateManualAlertModal: React.FC<CreateManualAlertModalProps> = ({
  isOpen,
  onClose,
  form,
  onChange,
  onSubmit,
}) => {
  const severityId = useId();
  const messageId = useId();
  const detailId = useId();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Manual Operational Alert"
      maxWidth="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="space-y-4 border-0 p-0 m-0">
          <legend className="sr-only">Operational alert registration form</legend>

          <div>
            <label htmlFor={severityId} className="block text-xs font-semibold text-slate-700 mb-1.5">
              Severity *
            </label>
            <select
              id={severityId}
              value={form.severity}
              onChange={(e) =>
                onChange({
                  ...form,
                  severity: e.target.value as 'red' | 'orange' | 'yellow',
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="yellow">Yellow — Warning / Preventive maintenance</option>
              <option value="orange">Orange — High / Partial service disruption</option>
              <option value="red">Red — Critical / Operational emergency (breakage, outage, security)</option>
            </select>
          </div>

          <div>
            <label htmlFor={messageId} className="block text-xs font-semibold text-slate-700 mb-1">
              Summary Title or Message *
            </label>
            <input
              id={messageId}
              type="text"
              required
              placeholder="e.g. Broken water pipe at kitchen bar"
              value={form.message}
              onChange={(e) => onChange({ ...form, message: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={detailId} className="block text-xs font-semibold text-slate-700 mb-1">
              Full Incident Details *
            </label>
            <textarea
              id={detailId}
              required
              rows={4}
              placeholder="Describe accurately what happened, immediate actions taken, and required follow-up..."
              value={form.detail}
              onChange={(e) => onChange({ ...form, detail: e.target.value })}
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
            Publish Manual Alert
          </button>
        </footer>
      </form>
    </Modal>
  );
};
