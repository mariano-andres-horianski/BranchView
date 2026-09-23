import React, { useId } from 'react';
import { Modal } from '../common/Modal';

export interface AlertFormData {
  gravedad: 'roja' | 'naranja' | 'amarilla';
  mensaje: string;
  detalle: string;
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
  const gravedadId = useId();
  const mensajeId = useId();
  const detalleId = useId();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crear Alerta Operativa Manual"
      maxWidth="lg"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <fieldset className="space-y-4 border-0 p-0 m-0">
          <legend className="sr-only">Formulario de registro de alerta operativa</legend>

          <div>
            <label htmlFor={gravedadId} className="block text-xs font-semibold text-slate-700 mb-1.5">
              Gravedad *
            </label>
            <select
              id={gravedadId}
              value={form.gravedad}
              onChange={(e) =>
                onChange({
                  ...form,
                  gravedad: e.target.value as 'roja' | 'naranja' | 'amarilla',
                })
              }
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="amarilla">Amarilla — Advertencia / Mantenimiento preventivo</option>
              <option value="naranja">Naranja — Importante / Afectación parcial de servicio</option>
              <option value="roja">Roja — Crítica / Emergencia operativa (robo, rotura caño, etc.)</option>
            </select>
          </div>

          <div>
            <label htmlFor={mensajeId} className="block text-xs font-semibold text-slate-700 mb-1">
              Título o Mensaje Resumido *
            </label>
            <input
              id={mensajeId}
              type="text"
              required
              placeholder="Ej: Rotura de cañería en barra de cocina"
              value={form.mensaje}
              onChange={(e) => onChange({ ...form, mensaje: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor={detalleId} className="block text-xs font-semibold text-slate-700 mb-1">
              Detalle Extenso del Incidente *
            </label>
            <textarea
              id={detalleId}
              required
              rows={4}
              placeholder="Describa con precisión lo ocurrido, medidas inmediatas adoptadas y seguimiento requerido..."
              value={form.detalle}
              onChange={(e) => onChange({ ...form, detalle: e.target.value })}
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
            Publicar Alerta Manual
          </button>
        </footer>
      </form>
    </Modal>
  );
};
