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
  nombre: '',
  dni: '',
  rol: '',
  sueldo: 600000,
  asistencias: 20,
  faltas: 0,
  antiguedad: 0,
  edad: 25,
};

const INITIAL_ALERT_FORM: AlertFormData = {
  gravedad: 'amarilla',
  mensaje: '',
  detalle: '',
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
    ventas: 0,
    costo_ventas: 0,
    gastos_operativos: 0,
    ventas_anio: 0,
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
    user?.rol === 'gerente' ? user.sucursal_id : id ? parseInt(id, 10) : null;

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
        ventas: finData.ventas_mes,
        costo_ventas: finData.costo_ventas_mes,
        gastos_operativos: finData.gastos_operativos_mes,
        ventas_anio: finData.ventas_anio,
      });
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al cargar los datos de la sucursal', 'error');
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
    } catch (err: any) {
      showToast('Error al actualizar período histórico', 'error');
    } finally {
      setIsHistoryLoading(false);
    }
  };

  useEffect(() => {
    loadBranch();
  }, [effectiveBranchId]);

  // Is current user the assigned manager?
  const isBranchManager = user?.rol === 'gerente' && branch?.id_gerente === user.id;

  // Finance updates
  const handleUpdateFinances = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;

    try {
      await apiService.finances.updateCurrent(branch.id, {
        ventas: financeForm.ventas,
        costo_ventas: financeForm.costo_ventas,
        gastos_operativos: financeForm.gastos_operativos,
      });
      showToast('Finanzas actualizadas correctamente. Alertas recalculadas.');
      setIsFinanceModalOpen(false);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al actualizar finanzas', 'error');
    }
  };

  // Stock updates
  const handleOpenStockEdit = (item: StockItem) => {
    setSelectedStockItem(item);
    setNewStockQty(item.cantidad);
    setIsStockModalOpen(true);
  };

  const handleUpdateStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch || !selectedStockItem) return;

    try {
      await apiService.stock.updateQuantity(branch.id, selectedStockItem.id, newStockQty);
      showToast('Stock actualizado correctamente. Alertas recalculadas.');
      setIsStockModalOpen(false);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al actualizar stock', 'error');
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
      nombre: emp.nombre,
      dni: emp.dni,
      rol: emp.rol,
      sueldo: emp.sueldo,
      asistencias: emp.asistencias,
      faltas: emp.faltas,
      antiguedad: emp.antiguedad,
      edad: emp.edad,
    });
    setIsEmployeeModalOpen(true);
  };

  const handleSaveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branch) return;

    try {
      if (editingEmployee) {
        await apiService.employees.update(editingEmployee.id, employeeForm);
        showToast('Empleado actualizado correctamente');
      } else {
        await apiService.employees.create(branch.id, employeeForm);
        showToast('Empleado contratado / registrado correctamente');
      }
      setIsEmployeeModalOpen(false);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al guardar empleado', 'error');
    }
  };

  const handleDeleteEmployee = async () => {
    if (!employeeToDelete) return;

    setIsDeletingEmployee(true);
    try {
      await apiService.employees.delete(employeeToDelete.id);
      showToast(`Empleado ${employeeToDelete.nombre} dado de baja lógicamente`);
      setEmployeeToDelete(null);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al dar de baja al empleado', 'error');
    } finally {
      setIsDeletingEmployee(false);
    }
  };

  // Manual Alert
  const handleCreateManualAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertForm.mensaje.trim() || !alertForm.detalle.trim()) {
      showToast('Por favor ingrese mensaje y detalle para la alerta', 'error');
      return;
    }

    try {
      await apiService.alerts.createManual(alertForm);
      showToast('Alerta manual creada correctamente');
      setIsManualAlertModalOpen(false);
      setAlertForm(INITIAL_ALERT_FORM);
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al crear alerta manual', 'error');
    }
  };

  // Resolve alert
  const handleResolveAlert = async (alertId: number) => {
    try {
      await apiService.alerts.resolve(alertId);
      showToast('Alerta resuelta con éxito');
      loadBranch();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al resolver la alerta', 'error');
    }
  };

  if (isLoading) {
    return (
      <main className="min-h-screen pb-16">
        <Header title="Cargando sucursal..." />
        <section
          role="status"
          aria-live="polite"
          className="max-w-7xl mx-auto px-8 py-20 text-center text-sm text-slate-500"
        >
          Cargando detalles operativos de la sucursal...
        </section>
      </main>
    );
  }

  if (!branch) {
    return (
      <main className="min-h-screen pb-16">
        <Header title="Sucursal no disponible" />
        <section
          role="alert"
          className="max-w-7xl mx-auto px-8 py-20 text-center"
        >
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-800">No se pudo acceder a la sucursal</h2>
          <p className="text-xs text-slate-500 mt-1">
            No tienes permisos suficientes o la sucursal no existe.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-16">
      <Header
        title={branch.direccion}
        subtitle={`Gerente responsable: ${branch.gerente_nombre || 'Sin asignar'}`}
        actions={
          user?.rol === 'supervisor' ? (
            <button
              type="button"
              onClick={() => navigate('/branches')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver a Sucursales</span>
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
          employees={branch.empleados}
          isExpanded={isEmployeesExpanded}
          isBranchManager={isBranchManager}
          onToggleExpand={() => setIsEmployeesExpanded((prev) => !prev)}
          onOpenCreate={handleOpenEmployeeCreate}
          onOpenEdit={handleOpenEmployeeEdit}
          onSelectDelete={(emp) => setEmployeeToDelete(emp)}
        />

        {/* Branch Alerts Section */}
        <BranchAlertsSection
          alerts={branch.alertas}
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
        title="Dar de Baja a Empleado"
        message={`¿Seguro que deseas dar de baja al empleado ${employeeToDelete?.nombre} (DNI ${employeeToDelete?.dni})? La baja será lógica y se mantendrá en el registro histórico.`}
        confirmText="Confirmar Baja Lógica"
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
