import React from 'react';
import { MapPin, UserCheck } from 'lucide-react';
import { ManagerUser } from '../../types';

interface BranchGeneralFieldsProps {
  direccion: string;
  idGerente: string | number;
  managers: ManagerUser[];
  onDireccionChange: (value: string) => void;
  onIdGerenteChange: (value: string) => void;
}

export const BranchGeneralFields: React.FC<BranchGeneralFieldsProps> = ({
  direccion,
  idGerente,
  managers,
  onDireccionChange,
  onIdGerenteChange,
}) => {
  return (
    <fieldset className="space-y-4 border-0 p-0 m-0">
      <legend className="sr-only">Datos generales de la sucursal</legend>

      <p className="m-0 space-y-1.5">
        <label
          htmlFor="branch-address"
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 uppercase tracking-wider"
        >
          <MapPin className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>
            Dirección de la Sucursal <span className="text-red-500" aria-hidden="true">*</span>
          </span>
        </label>
        <input
          id="branch-address"
          name="direccion"
          type="text"
          required
          value={direccion}
          onChange={(e) => onDireccionChange(e.target.value)}
          placeholder="Ej: Av. San Juan 3400, CABA"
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
          <span>Gerente Asignado</span>
        </label>
        <select
          id="branch-manager-select"
          name="id_gerente"
          value={idGerente}
          onChange={(e) => onIdGerenteChange(e.target.value)}
          aria-describedby="branch-manager-hint"
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-colors"
        >
          <option value="">-- Sin gerente asignado --</option>
          {managers.map((m) => (
            <option key={m.id} value={m.id} disabled={m.is_assigned}>
              {m.nombre} ({m.username}) {m.is_assigned ? '— [Ya asignado]' : '— [Disponible]'}
            </option>
          ))}
        </select>
        <small id="branch-manager-hint" className="block text-xs text-slate-500">
          Opcional. Cada gerente puede liderar únicamente una sucursal activa simultáneamente.
        </small>
      </p>
    </fieldset>
  );
};
