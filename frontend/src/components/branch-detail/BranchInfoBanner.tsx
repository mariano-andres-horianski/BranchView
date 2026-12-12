import React from 'react';
import { Store, Edit2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { BranchDetail } from '../../types';

interface BranchInfoBannerProps {
  branch: BranchDetail;
  isBranchManager: boolean;
  onOpenFinanceModal: () => void;
}

export const BranchInfoBanner: React.FC<BranchInfoBannerProps> = ({
  branch,
  isBranchManager,
  onOpenFinanceModal,
}) => {
  return (
    <section
      aria-labelledby="branch-banner-heading"
      className="bg-white rounded-xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <header className="flex items-center gap-4">
        <figure
          className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0 m-0"
          aria-hidden="true"
        >
          <Store className="w-6 h-6" />
        </figure>
        <div>
          <div className="flex items-center gap-2.5">
            <h2 id="branch-banner-heading" className="text-lg font-bold text-slate-900">
              {branch.address}
            </h2>
            {branch.is_active ? (
              <StatusBadge type="active" label="Operational" />
            ) : (
              <StatusBadge type="inactive" label="Inactive" />
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Branch ID #{branch.id} • Manager:{' '}
            <strong className="font-semibold text-slate-700">
              {branch.manager_name || 'Unassigned'}
            </strong>
          </p>
        </div>
      </header>

      {isBranchManager && (
        <aside className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenFinanceModal}
            className="flex items-center gap-2 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Update Finances</span>
          </button>
        </aside>
      )}
    </section>
  );
};
