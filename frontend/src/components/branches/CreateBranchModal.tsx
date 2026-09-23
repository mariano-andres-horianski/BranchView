import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from '../common/Modal';
import { ManagerUser } from '../../types';
import { BranchGeneralFields } from './BranchGeneralFields';
import { BranchFinancialFields } from './BranchFinancialFields';
import { BranchModalFooter } from './BranchModalFooter';

export interface CreateBranchFormData {
  direccion: string;
  id_gerente: string | number;
  ventas_mes: number;
  ventas_anio: number;
  ganancias_netas_mes: number;
  ganancias_netas_anio: number;
}

const INITIAL_FORM_DATA: CreateBranchFormData = {
  direccion: '',
  id_gerente: '',
  ventas_mes: 0,
  ventas_anio: 0,
  ganancias_netas_mes: 0,
  ganancias_netas_anio: 0,
};

interface CreateBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: CreateBranchFormData) => Promise<void>;
  managers: ManagerUser[];
  isSubmitting: boolean;
}

export const CreateBranchModal: React.FC<CreateBranchModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  managers,
  isSubmitting,
}) => {
  const [formData, setFormData] = useState<CreateBranchFormData>(INITIAL_FORM_DATA);

  // Reiniciar estado al abrir el diálogo
  useEffect(() => {
    if (isOpen) {
      setFormData(INITIAL_FORM_DATA);
    }
  }, [isOpen]);

  const handleDireccionChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, direccion: value }));
  }, []);

  const handleIdGerenteChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, id_gerente: value }));
  }, []);

  const handleFinancialChange = useCallback(
    (
      field: 'ventas_mes' | 'ventas_anio' | 'ganancias_netas_mes' | 'ganancias_netas_anio',
      value: number
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.direccion.trim()) {
      return;
    }
    await onSubmit(formData);
  };

  const isSubmitDisabled = !formData.direccion.trim();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Crear Nueva Sucursal"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <header className="space-y-1">
          <p className="text-xs text-slate-500 m-0">
            Complete la ubicación y los parámetros financieros de apertura para incorporar la sucursal al sistema.
          </p>
        </header>

        <BranchGeneralFields
          direccion={formData.direccion}
          idGerente={formData.id_gerente}
          managers={managers}
          onDireccionChange={handleDireccionChange}
          onIdGerenteChange={handleIdGerenteChange}
        />

        <BranchFinancialFields
          ventasMes={formData.ventas_mes}
          ventasAnio={formData.ventas_anio}
          gananciasNetasMes={formData.ganancias_netas_mes}
          gananciasNetasAnio={formData.ganancias_netas_anio}
          onChange={handleFinancialChange}
        />

        <BranchModalFooter
          onClose={onClose}
          isSubmitting={isSubmitting}
          isSubmitDisabled={isSubmitDisabled}
        />
      </form>
    </Modal>
  );
};
