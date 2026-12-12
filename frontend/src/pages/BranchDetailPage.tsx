import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Toast, ToastMessage } from '../components/common/Toast';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import {
  BranchDetail,
  Employee,
  StockItem,
  BranchFinancialHistory,
  BranchFinances,
} from '../types';
import {
  BranchInfoBanner,
  BranchFinancialKpis,
  BranchHistorySection,
  BranchStockSection,
  BranchEmployeesSection,
  BranchAlertsSection,
  UpdateFinancesModal,
  FinanceFormData,
  UpdateStockModal,
  EmployeeFormModal,
  EmployeeFormData,
  CreateManualAlertModal,
  AlertFormData,
} from '../components/branch-detail';

const INITIAL_EMPLOYEE_FORM: EmployeeFormData = {
  name: '',
  national_id: '',
  role: '',
  salary: 600000,
  attendances: 20,
  absences: 0,
  seniority: 0,
  age: 25,
};

const INITIAL_ALERT_FORM: AlertFormData = {
  severity: 'yellow',
  message: '',
  detail: '',
};

export const BranchDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Branch data state
  const [branch, setBranch] = useState<BranchDetail | null>(null);
  const [extendedFinances, setExtendedFinances] = useState<BranchFinances | null>(null);
  const [financeHistory, setFinanceHistory] = useState<BranchFinancialHistory | null>(null);
  const [selectedMonths, setSelectedMonths] = useState<number>(12);
  const [isHistoryLoading, setIsHistoryLoading] = useState(false);
  const [isHistoryTableOpen, setIsHistoryTableOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isEmployeesExpanded, setIsEmployeesExpanded] = useState(false);

  // Modals state
  const [isFinanceModalOpen, setIsFinanceModalOpen] = useState(false);
  const [financeForm, setFinanceForm] = useState<FinanceFormData>({
    sales: 0,
    cost_of_sales: 0,
    operating_expenses: 0,
    annual_sales: 0,
  });

  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [selectedStockItem, setSelectedStockItem] = useState<StockItem | null>(null);
  const [newStockQty, setNewStockQty] = useState<number>(0);

  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [employeeForm, setEmployeeForm] = useState<EmployeeFormData>(INITIAL_EMPLOYEE_FORM);
  const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
  const [isDeletingEmployee, setIsDeletingEmployee] = useState(false);

  const [isManualAlertModalOpen, setIsManualAlertModalOpen] = useState(false);
  const [alertForm, setAlertForm] = useState<AlertFormData>(INITIAL_ALERT_FORM);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ id: Date.now().toString(), type, message });
  }, []);

  // Determine branch ID
  const effectiveBranchId =
    user?.role === 'manager' ? user.branch_id : id ? parseInt(id, 10) : null;

  const loadBranch = useCallback(async () => {
    if (!effectiveBranchId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const [branchData, finData, histData] = await Promise.all([
        apiService.branches.getById(effectiveBranchId),
        apiService.finances.getByBranch(effectiveBranchId),
        apiService.finances.getHistory(effectiveBranchId, selectedMonths),
      ]);
      setBranch(branchData);
      setExtendedFinances(finData);
      setFinanceHistory(histData);
      setFinanceForm({
        sales: finData.monthly_sales,
        cost_of_sales: finData.monthly_cost_of_sales,
        operating_expenses: finData.monthly_operating_expenses,
        annual_sales: finData.annual_sales,
      });
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to load branch data', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [effectiveBranchId, selectedMonths, showToast]);

  const handlePeriodChange = async (months: number) => {
    setSelectedMonths(months);
    if (!effectiveBranchId) return;
    try {
      setIsHistoryLoading(true);
      const histData = await apiService.finances.getHistory(effectiveBranchId, months);
      setFinanceHistory(histData);
    } catch {
      showToast('Failed to update historical period', 'error');
    } finally {
      setIsHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadBranch();
  }, [effectiveBranchId]);

  // Is current user the assigned manager?
  const isBranchManager = user?.role === 'manager' && branch?.manager_id === user.id;

  // Finance updates
  const handleUpdateFinances = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;

    try {
      await apiService.finances.updateCurrent(branch.id, {
        sales: financeForm.sales,
        cost_of_sales: financeForm.cost_of_sales,
        operating_expenses: financeForm.operating_expenses,
      });
      showToast('Finances updated successfully. Alerts recalculated.');
      setIsFinanceModalOpen(false);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to update finances', 'error');
    }
  };

  // Stock updates
  const handleOpenStockEdit = (item: StockItem) => {
    setSelectedStockItem(item);
    setNewStockQty(item.quantity);
    setIsStockModalOpen(true);
  };

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch || !selectedStockItem) return;

    try {
      await apiService.stock.updateQuantity(branch.id, selectedStockItem.id, newStockQty);
      showToast('Stock updated successfully. Alerts recalculated.');
      setIsStockModalOpen(false);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to update stock', 'error');
    }
  };

  // Employee creation/editing
  const handleOpenEmployeeCreate = () => {
    setEditingEmployee(null);
    setEmployeeForm(INITIAL_EMPLOYEE_FORM);
    setIsEmployeeModalOpen(true);
  };

  const handleOpenEmployeeEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setEmployeeForm({
      name: emp.name,
      national_id: emp.national_id,
      role: emp.role,
      salary: emp.salary,
      attendances: emp.attendances,
      absences: emp.absences,
      seniority: emp.seniority,
      age: emp.age,
    });
    setIsEmployeeModalOpen(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;

    try {
      if (editingEmployee) {
        await apiService.employees.update(editingEmployee.id, employeeForm);
        showToast('Employee updated successfully');
      } else {
        await apiService.employees.create(branch.id, employeeForm);
        showToast('Employee hired / registered successfully');
      }
      setIsEmployeeModalOpen(false);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to save employee', 'error');
    }
  };

  const handleDeleteEmployee = async () => {
    if (!employeeToDelete) return;

    setIsDeletingEmployee(true);
    try {
      await apiService.employees.delete(employeeToDelete.id);
      showToast(`Employee ${employeeToDelete.name} soft-deleted`);
      setEmployeeToDelete(null);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to deactivate employee', 'error');
    } finally {
      setIsDeletingEmployee(false);
    }
  };

  // Manual Alert
  const handleCreateManualAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertForm.message.trim() || !alertForm.detail.trim()) {
      showToast('Please enter both a message and details for the alert', 'error');
      return;
    }

    try {
      await apiService.alerts.createManual(alertForm);
      showToast('Manual alert created successfully');
      setIsManualAlertModalOpen(false);
      setAlertForm(INITIAL_ALERT_FORM);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to create manual alert', 'error');
    }
  };

  // Resolve alert
  const handleResolveAlert = async (alertId: number) => {
    try {
      await apiService.alerts.resolve(alertId);
      showToast('Alert resolved successfully');
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to resolve alert', 'error');
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen pb-16">
        <Header title="Loading branch..." />
        <section
          role="status"
          aria-live="polite"
          className="max-w-7xl mx-auto px-8 py-20 text-center text-sm text-slate-500"
        >
          Loading branch operational details...
        </section>
      </main>
    );
  }

  if (!branch) {
    return (
      <main className="min-h-screen pb-16">
        <Header title="Branch unavailable" />
        <section
          role="alert"
          className="max-w-7xl mx-auto px-8 py-20 text-center"
        >
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-800">Unable to access branch</h2>
          <p className="text-xs text-slate-500 mt-1">
            You do not have sufficient permissions or the branch does not exist.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-16">
      <Header
        title={branch.address}
        subtitle={`Assigned manager: ${branch.manager_name || 'Unassigned'}`}
        actions={
          user?.role === 'supervisor' ? (
            <button
              type="button"
              onClick={() => navigate('/branches')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Branches</span>
            </button>
          ) : undefined
        }
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 mt-8 space-y-8">
        {/* Branch Info Banner */}
        <BranchInfoBanner
          branch={branch}
          isBranchManager={isBranchManager}
          onOpenFinanceModal={() => setIsFinanceModalOpen(true)}
        />

        {/* Financial Executive KPIs */}
        <BranchFinancialKpis
          branch={branch}
          extendedFinances={extendedFinances}
        />

        {/* Historical Evolution & Interactive Charts */}
        <BranchHistorySection
          financeHistory={financeHistory}
          selectedMonths={selectedMonths}
          isHistoryLoading={isHistoryLoading}
          isHistoryTableOpen={isHistoryTableOpen}
          onPeriodChange={handlePeriodChange}
          onToggleHistoryTable={() => setIsHistoryTableOpen((prev) => !prev)}
        />

        {/* Stock Section */}
        <BranchStockSection
          stock={branch.stock}
          isBranchManager={isBranchManager}
          onOpenStockEdit={handleOpenStockEdit}
        />

        {/* Employees Section (COLLAPSED BY DEFAULT) */}
        <BranchEmployeesSection
          employees={branch.employees}
          isExpanded={isEmployeesExpanded}
          isBranchManager={isBranchManager}
          onToggleExpand={() => setIsEmployeesExpanded((prev) => !prev)}
          onOpenCreate={handleOpenEmployeeCreate}
          onOpenEdit={handleOpenEmployeeEdit}
          onSelectDelete={(emp) => setEmployeeToDelete(emp)}
        />

        {/* Branch Alerts Section */}
        <BranchAlertsSection
          alerts={branch.alerts}
          isBranchManager={isBranchManager}
          onOpenManualAlertModal={() => setIsManualAlertModalOpen(true)}
          onResolveAlert={handleResolveAlert}
        />
      </div>

      {/* Modals */}
      <UpdateFinancesModal
        isOpen={isFinanceModalOpen}
        onClose={() => setIsFinanceModalOpen(false)}
        form={financeForm}
        onChange={setFinanceForm}
        onSubmit={handleUpdateFinances}
      />

      <UpdateStockModal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        selectedItem={selectedStockItem}
        quantity={newStockQty}
        onQuantityChange={setNewStockQty}
        onSubmit={handleUpdateStock}
      />

      <EmployeeFormModal
        isOpen={isEmployeeModalOpen}
        onClose={() => setIsEmployeeModalOpen(false)}
        editingEmployee={editingEmployee}
        form={employeeForm}
        onChange={setEmployeeForm}
        onSubmit={handleSaveEmployee}
      />

      <ConfirmDialog
        isOpen={!!employeeToDelete}
        onClose={() => setEmployeeToDelete(null)}
        onConfirm={handleDeleteEmployee}
        title="Deactivate Employee"
        message={`Are you sure you want to deactivate employee ${employeeToDelete?.name} (ID ${employeeToDelete?.national_id})? This is a soft deletion and historical records will be preserved.`}
        confirmText="Confirm Soft Delete"
        isLoading={isDeletingEmployee}
      />

      <CreateManualAlertModal
        isOpen={isManualAlertModalOpen}
        onClose={() => setIsManualAlertModalOpen(false)}
        form={alertForm}
        onChange={setAlertForm}
        onSubmit={handleCreateManualAlert}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
};

export default BranchDetailPage;
