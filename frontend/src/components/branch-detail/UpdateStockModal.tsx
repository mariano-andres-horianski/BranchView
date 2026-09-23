import React, { useId } from 'react';
import { Modal } from '../common/Modal';
import { StockItem } from '../../types';

interface UpdateStockModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItem: StockItem | null;
  quantity: number;
  onQuantityChange: (qty: number) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const UpdateStockModal: React.FC<UpdateStockModalProps> = ({
  isOpen,
  onClose,
  selectedItem,
  quantity,
  onQuantityChange,
  onSubmit,
}) => {
  const quantityInputId = useId();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Actualizar Stock: ${selectedItem?.nombre_producto || ''}`}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="space-y-3 border-0 p-0 m-0">
          <legend className="sr-only">Actualización de unidades físicas</legend>
          <p className="text-xs text-slate-600">
            Stock de seguridad configurado:{' '}
            <strong className="font-semibold text-slate-900">
              {selectedItem?.stock_seguridad} unidades
            </strong>
            .
          </p>
          <div>
            <label
              htmlFor={quantityInputId}
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Nueva Cantidad Disponible *
            </label>
            <input
              id={quantityInputId}
              type="number"
              min="0"
              required
              value={quantity}
              onChange={(e) => onQuantityChange(parseInt(e.target.value, 10) || 0)}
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
            Guardar Stock
          </button>
        </footer>
      </form>
    </Modal>
  );
};
