import React from 'react';
import { Loader2, Building2 } from 'lucide-react';

interface BranchModalFooterProps {
  onClose: () => void;
  isSubmitting: boolean;
  isSubmitDisabled?: boolean;
}

export const BranchModalFooter: React.FC<BranchModalFooterProps> = ({
  onClose,
  isSubmitting,
  isSubmitDisabled = false,
}) => {
  return (
    <footer className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
      <button
        type="button"
        onClick={onClose}
        disabled={isSubmitting}
        className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 disabled:opacity-50"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={isSubmitting || isSubmitDisabled}
        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs disabled:opacity-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Creando sucursal...</span>
          </>
        ) : (
          <>
            <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Crear Sucursal</span>
          </>
        )}
      </button>
    </footer>
  );
};
