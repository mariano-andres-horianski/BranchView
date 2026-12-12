import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Toast, ToastMessage } from '../components/common/Toast';
import {
  BranchCard,
  BranchFilters,
  BranchFilterType,
  BranchSelectionBar,
  BranchEmptyState,
  CreateBranchModal,
  CreateBranchFormData,
} from '../components/branches';
import { apiService } from '../services/api';
import { Branch, ManagerUser } from '../types';

export const SupervisorDashboardPage: React.FC = () => {
  // Primary data and filters
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranchIds, setSelectedBranchIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<BranchFilterType>('operational');
  const [isLoading, setIsLoading] = useState(true);

  // Create branch modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [managers, setManagers] = useState<ManagerUser[]>([]);
  const [isSubmittingBranch, setIsSubmittingBranch] = useState(false);

  // Soft-delete confirmation dialog state
  const [branchToDelete, setBranchToDelete] = useState<Branch | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // User feedback toast
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const navigate = useNavigate();

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      setToast({ id: Date.now().toString(), type, message });
    },
    []
  );

  const loadBranches = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await apiService.branches.getAll({
        q: searchQuery,
        filter_type: filterType,
      });
      setBranches(data);
    } catch {
      showToast('Failed to load branches', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, filterType, showToast]);

  useEffect(() => {
    loadBranches();
  }, [filterType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadBranches();
  };

  const handleOpenAddModal = async () => {
    try {
      const managersList = await apiService.users.getManagers();
      setManagers(managersList);
      setIsAddModalOpen(true);
    } catch {
      showToast('Failed to load managers list', 'error');
    }
  };

  const handleCreateBranch = async (formData: CreateBranchFormData) => {
    if (!formData.address.trim()) {
      showToast('Please enter the branch address', 'error');
      return;
    }

    setIsSubmittingBranch(true);
    try {
      await apiService.branches.create({
        address: formData.address.trim(),
        manager_id: formData.manager_id ? Number(formData.manager_id) : null,
        monthly_sales: Number(formData.monthly_sales),
        annual_sales: Number(formData.annual_sales),
        monthly_net_profit: Number(formData.monthly_net_profit),
        annual_net_profit: Number(formData.annual_net_profit),
      });

      showToast('Branch created successfully');
      setIsAddModalOpen(false);
      await loadBranches();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to create branch', 'error');
    } finally {
      setIsSubmittingBranch(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!branchToDelete) return;

    setIsDeleting(true);
    try {
      await apiService.branches.delete(branchToDelete.id);
      showToast(`Branch ${branchToDelete.address} soft-deleted`);
      setBranchToDelete(null);
      setSelectedBranchIds((prev) => prev.filter((id) => id !== branchToDelete.id));
      await loadBranches();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to delete branch', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const toggleSelectBranch = (id: number) => {
    setSelectedBranchIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeBranches = useMemo(
    () => branches.filter((b) => b.is_active),
    [branches]
  );

  const isAllSelected = useMemo(
    () =>
      activeBranches.length > 0 &&
      selectedBranchIds.length === activeBranches.length,
    [activeBranches.length, selectedBranchIds.length]
  );

  const handleToggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedBranchIds([]);
    } else {
      setSelectedBranchIds(activeBranches.map((b) => b.id));
    }
  };

  const handleActionClick = () => {
    if (selectedBranchIds.length === 0) return;
    if (selectedBranchIds.length === 1) {
      navigate(`/branches/${selectedBranchIds[0]}`);
    } else {
      navigate(`/compare?ids=${selectedBranchIds.join(',')}`);
    }
  };

  return (
    <main className="min-h-screen pb-16">
      <Header
        title="Branch Management"
        subtitle="Network-wide supervision, auditing, and comparative analytics"
        actions={
          <button
            type="button"
            data-tour="add-branch"
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add Branch</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 mt-8 space-y-6">
        {/* Search bar and quick filters */}
        <BranchFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleSearchSubmit}
          onSearchClick={loadBranches}
          filterType={filterType}
          onFilterChange={setFilterType}
        />

        {/* Selection and comparison bar */}
        <BranchSelectionBar
          selectedCount={selectedBranchIds.length}
          activeBranchesCount={activeBranches.length}
          isAllSelected={isAllSelected}
          onToggleSelectAll={handleToggleSelectAll}
          onActionClick={handleActionClick}
        />

        {/* Branch grid */}
        <section aria-label="Branch directory">
          {isLoading ? (
            <p className="py-20 text-center text-sm text-slate-500">
              Loading branches...
            </p>
          ) : branches.length === 0 ? (
            <BranchEmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {branches.map((branch, index) => (
                <BranchCard
                  key={branch.id}
                  branch={branch}
                  isSelected={selectedBranchIds.includes(branch.id)}
                  onToggleSelect={toggleSelectBranch}
                  onDelete={setBranchToDelete}
                  onNavigate={(id) => navigate(`/branches/${id}`)}
                  isTourTarget={index === 0}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Modal: Add Branch */}
      <CreateBranchModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleCreateBranch}
        managers={managers}
        isSubmitting={isSubmittingBranch}
      />

      {/* Modal: Soft-Delete Confirmation */}
      <ConfirmDialog
        isOpen={!!branchToDelete}
        onClose={() => setBranchToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Branch"
        message={`Are you sure you want to delete branch "${branchToDelete?.address}"? This is a soft deletion and historical records will be preserved in the database.`}
        confirmText="Confirm Soft Delete"
        isLoading={isDeleting}
      />

      {/* Toast feedback */}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
};
