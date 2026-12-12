import React from 'react';
import { Package, Edit2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { StockItem } from '../../types';

interface BranchStockSectionProps {
  stock: StockItem[];
  isBranchManager: boolean;
  onOpenStockEdit: (item: StockItem) => void;
}

export const BranchStockSection: React.FC<BranchStockSectionProps> = ({
  stock,
  isBranchManager,
  onOpenStockEdit,
}) => {
  return (
    <section
      aria-labelledby="stock-section-heading"
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden"
    >
      <header className="p-5 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-blue-600" aria-hidden="true" />
          <h3 id="stock-section-heading" className="text-sm font-bold text-slate-900">
            Inventory Control
          </h3>
        </div>
        <span className="text-xs text-slate-500 font-medium">
          Dynamically computed statuses
        </span>
      </header>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Product inventory and dynamic stock status</caption>
          <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
            <tr>
              <th scope="col" className="px-6 py-3">Product</th>
              <th scope="col" className="px-6 py-3">Current Quantity</th>
              <th scope="col" className="px-6 py-3">Safety Stock</th>
              <th scope="col" className="px-6 py-3">Computed Status</th>
              {isBranchManager && <th scope="col" className="px-6 py-3 text-right">Action</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {stock.length === 0 ? (
              <tr>
                <td colSpan={isBranchManager ? 5 : 4} className="px-6 py-6 text-center text-slate-400">
                  No products registered in this branch.
                </td>
              </tr>
            ) : (
              stock.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-3.5 font-medium text-slate-900">
                    {item.product_name}
                  </td>
                  <td className="px-6 py-3.5 font-bold text-slate-800">
                    {item.quantity} units
                  </td>
                  <td className="px-6 py-3.5 text-slate-500">
                    {item.safety_stock} units
                  </td>
                  <td className="px-6 py-3.5">
                    <StatusBadge type={item.status} />
                  </td>
                  {isBranchManager && (
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenStockEdit(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Update</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
