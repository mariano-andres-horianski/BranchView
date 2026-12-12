import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from '../common/Modal';
import { ManagerUser } from '../../types';
import { BranchGeneralFields } from './BranchGeneralFields';
import { BranchFinancialFields } from './BranchFinancialFields';
import { BranchModalFooter } from './BranchModalFooter';

export interface CreateBranchFormData {
  address: string;
  manager_id: string | number;
  monthly_sales: number;
  annual_sales: number;
  monthly_net_profit: number;
  annual_net_profit: number;
}

const INITIAL_FORM_DATA: CreateBranchFormData = {
  address: '',
  manager_id: '',
  monthly_sales: 0,
  annual_sales: 0,
  monthly_net_profit: 0,
  annual_net_profit: 0,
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

  // Reset form state when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData(INITIAL_FORM_DATA);
    }
  }, [isOpen]);

  const handleAddressChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, address: value }));
  }, []);

  const handleManagerIdChange = useCallback((value: string) => {
    setFormData((prev) => ({ ...prev, manager_id: value }));
  }, []);

  const handleFinancialChange = useCallback(
    (
      field: 'monthly_sales' | 'annual_sales' | 'monthly_net_profit' | 'annual_net_profit',
      value: number
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.address.trim()) {
      return;
    }
    await onSubmit(formData);
  };

  const isSubmitDisabled = !formData.address.trim();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Branch"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <header className="space-y-1">
          <p className="text-xs text-slate-500 m-0">
            Enter the location and opening financial parameters to add the branch to the network.
          </p>
        </header>

        <BranchGeneralFields
          address={formData.address}
          managerId={formData.manager_id}
          managers={managers}
          onAddressChange={handleAddressChange}
          onManagerIdChange={handleManagerIdChange}
        />

        <BranchFinancialFields
          monthlySales={formData.monthly_sales}
          annualSales={formData.annual_sales}
          monthlyNetProfit={formData.monthly_net_profit}
          annualNetProfit={formData.annual_net_profit}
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
