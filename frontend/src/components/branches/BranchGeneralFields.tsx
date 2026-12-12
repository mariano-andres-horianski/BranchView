import React from 'react';
import { MapPin, UserCheck } from 'lucide-react';
import { ManagerUser } from '../../types';

interface BranchGeneralFieldsProps {
  address: string;
  managerId: string | number;
  managers: ManagerUser[];
  onAddressChange: (value: string) => void;
  onManagerIdChange: (value: string) => void;
}

export const BranchGeneralFields: React.FC<BranchGeneralFieldsProps> = ({
  address,
  managerId,
  managers,
  onAddressChange,
  onManagerIdChange,
}) => {
  return (
    <fieldset className="space-y-4 border-0 p-0 m-0">
      <legend className="sr-only">General branch details</legend>

      <p className="m-0 space-y-1.5">
        <label
          htmlFor="branch-address"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider"
        >
          <MapPin className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>
            Branch Address <span className="text-red-500" aria-hidden="true">*</span>
          </span>
        </label>
        <input
          id="branch-address"
          name="address"
          type="text"
          required
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="e.g. 3400 Broadway Ave, Midtown"
          aria-required="true"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        />
      </p>

      <p className="m-0 space-y-1.5">
        <label
          htmlFor="branch-manager-select"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider"
        >
          <UserCheck className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Assigned Manager</span>
        </label>
        <select
          id="branch-manager-select"
          name="manager_id"
          value={managerId}
          onChange={(e) => onManagerIdChange(e.target.value)}
          aria-describedby="branch-manager-hint"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-colors"
        >
          <option value="">-- No manager assigned --</option>
          {managers.map((m) => (
            <option key={m.id} value={m.id} disabled={m.is_assigned}>
              {m.name} ({m.username}) {m.is_assigned ? '— [Already assigned]' : '— [Available]'}
            </option>
          ))}
        </select>
        <small id="branch-manager-hint" className="block text-xs text-slate-500">
          Optional. Each manager can lead only one active branch at a time.
        </small>
      </p>
    </fieldset>
  );
};
