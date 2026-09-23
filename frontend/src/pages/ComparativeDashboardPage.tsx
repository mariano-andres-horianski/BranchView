import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2 } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { Toast, ToastMessage } from '../components/common/Toast';
import { apiService } from '../services/api';
import { BranchDetail, ComparativeAnalytics } from '../types';
import {
  ComparativePeriodSelector,
  ComparativeKpis,
  ComparativeSalesChart,
  ComparativeTotalsCharts,
  ComparativeMarginRankingCharts,
  ComparativeDataTable,
  ComparativeEmployeesSection,
  ComparativeAlertsSection,
  AlertWithBranch,
} from '../components/comparison';

export const ComparativeDashboardPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [branches, setBranches] = useState<BranchDetail[]>([]);
  const [analytics, setAnalytics] = useState<ComparativeAnalytics | null>(null);
  const [selectedMonths, setSelectedMonths] = useState<number>(12);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyticsLoading, setIsAnalyticsLoading] = useState(false);
  const [isTableOpen, setIsTableOpen] = useState(false);
  const [expandedBranchEmployees, setExpandedBranchEmployees] = useState<{ [id: number]: boolean }>({});
  const [resolvingAlertId, setResolvingAlertId] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ id: Date.now().toString(), type, message });
  }, []);

  const idsParam = searchParams.get('ids') || '';

  const parsedIds = useMemo(() => {
    if (!idsParam) return [];
    return idsParam
      .split(',')
      .map((id) => parseInt(id.trim(), 10))
      .filter((id) => !isNaN(id));
  }, [idsParam]);

  const loadComparison = useCallback(async (months: number = selectedMonths) => {
    if (parsedIds.length === 0) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const [branchesData, analyticsData] = await Promise.all([
        apiService.branches.compare(parsedIds),
        apiService.branches.compareAnalytics(parsedIds, months),
      ]);
      setBranches(branchesData);
      setAnalytics(analyticsData);
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al cargar la comparación de sucursales', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [parsedIds, selectedMonths, showToast]);

  const handlePeriodChange = async (months: number) => {
    setSelectedMonths(months);
    if (parsedIds.length === 0) return;

    try {
      setIsAnalyticsLoading(true);
      const data = await apiService.branches.compareAnalytics(parsedIds, months);
      setAnalytics(data);
    } catch (err: any) {
      showToast('Error al actualizar datos comparativos del período', 'error');
    } finally {
      setIsAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    loadComparison();
  }, [idsParam]);

  const toggleEmployees = (branchId: number) => {
    setExpandedBranchEmployees((prev) => ({
      ...prev,
      [branchId]: !prev[branchId],
    }));
  };

  const handleResolveAlert = async (alertId: number) => {
    try {
      setResolvingAlertId(alertId);
      await apiService.alerts.resolve(alertId);
      showToast('Alerta resuelta con éxito');
      await loadComparison();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al resolver la alerta', 'error');
    } finally {
      setResolvingAlertId(null);
    }
  };

  // Formato legible del título con nombres de sucursales: ej. "Centro, Constitución y Güemes"
  const titleFormatted = useMemo(() => {
    const branchNames = branches.map((b) => b.direccion);
    if (branchNames.length === 0) return '';
    if (branchNames.length === 1) return branchNames[0];
    if (branchNames.length === 2) return `${branchNames[0]} y ${branchNames[1]}`;
    return `${branchNames.slice(0, -1).join(', ')} y ${branchNames[branchNames.length - 1]}`;
  }, [branches]);

  // Consolidación de todas las alertas activas con sucursal asociada
  const allAlertsWithBranch = useMemo<AlertWithBranch[]>(() => {
    const list: AlertWithBranch[] = [];
    branches.forEach((b) => {
      b.alertas.forEach((a) => {
        list.push({
          alert: a,
          branchDireccion: b.direccion,
        });
      });
    });
    return list;
  }, [branches]);

  // Métricas agregadas y líderes del grupo
  const salesLeader = analytics?.ranking && analytics.ranking.length > 0 ? analytics.ranking[0] : null;

  const profitLeader = useMemo(() => {
    if (!analytics?.branch_totals || analytics.branch_totals.length === 0) return null;
    return [...analytics.branch_totals].sort(
      (a, b) => b.ganancias_netas_total - a.ganancias_netas_total
    )[0];
  }, [analytics?.branch_totals]);

  const marginLeader = useMemo(() => {
    if (!analytics?.branch_totals || analytics.branch_totals.length === 0) return null;
    return [...analytics.branch_totals].sort(
      (a, b) => b.margen_neto_promedio - a.margen_neto_promedio
    )[0];
  }, [analytics?.branch_totals]);

  const groupTotalSales = useMemo(() => {
    if (!analytics?.branch_totals) return 0;
    return analytics.branch_totals.reduce((acc, b) => acc + b.ventas_total, 0);
  }, [analytics?.branch_totals]);

  const groupTotalProfit = useMemo(() => {
    if (!analytics?.branch_totals) return 0;
    return analytics.branch_totals.reduce((acc, b) => acc + b.ganancias_netas_total, 0);
  }, [analytics?.branch_totals]);

  const groupAvgMargin = groupTotalSales > 0 ? (groupTotalProfit / groupTotalSales) * 100 : 0;

  if (isLoading) {
    return (
      <main className="min-h-screen pb-16" role="status" aria-live="polite">
        <Header title="Comparando sucursales..." />
        <section className="max-w-7xl mx-auto px-8 py-20 text-center text-sm text-slate-500">
          Cargando métricas comparativas...
        </section>
      </main>
    );
  }

  if (branches.length === 0) {
    return (
      <main className="min-h-screen pb-16">
        <Header title="Comparativa no disponible" />
        <section className="max-w-7xl mx-auto px-8 py-20 text-center">
          <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-800">No se seleccionaron sucursales</h2>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Selecciona al menos dos sucursales desde la lista principal para compararlas.
          </p>
          <button
            type="button"
            onClick={() => navigate('/branches')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            Volver a Sucursales
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen pb-16">
      <Header
        title={`Comparación: ${titleFormatted}`}
        subtitle={`Análisis financiero y operativo de ${branches.length} sucursales seleccionadas`}
        actions={
          <button
            type="button"
            onClick={() => navigate('/branches')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver a Sucursales</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 mt-8 space-y-8">
        <ComparativePeriodSelector
          selectedMonths={selectedMonths}
          isLoading={isAnalyticsLoading}
          onPeriodChange={handlePeriodChange}
        />

        <ComparativeKpis
          salesLeader={salesLeader}
          profitLeader={profitLeader}
          marginLeader={marginLeader}
          groupTotalSales={groupTotalSales}
          groupTotalProfit={groupTotalProfit}
          groupAvgMargin={groupAvgMargin}
          selectedMonths={selectedMonths}
        />

        <section aria-label="Visualización gráfica y analítica comparativa" className="space-y-6">
          <ComparativeSalesChart
            data={analytics?.time_series_ventas || []}
            branches={branches}
            selectedMonths={selectedMonths}
          />

          <ComparativeTotalsCharts
            branchTotals={analytics?.branch_totals || []}
            selectedMonths={selectedMonths}
          />

          <ComparativeMarginRankingCharts
            branchTotals={analytics?.branch_totals || []}
            ranking={analytics?.ranking || []}
            selectedMonths={selectedMonths}
          />

          <ComparativeDataTable
            branches={branches}
            branchTotals={analytics?.branch_totals || []}
            selectedMonths={selectedMonths}
            isOpen={isTableOpen}
            onToggle={() => setIsTableOpen(!isTableOpen)}
          />
        </section>

        <ComparativeEmployeesSection
          branches={branches}
          expandedBranchEmployees={expandedBranchEmployees}
          onToggleEmployees={toggleEmployees}
        />

        <ComparativeAlertsSection
          alerts={allAlertsWithBranch}
          resolvingAlertId={resolvingAlertId}
          onResolveAlert={handleResolveAlert}
        />
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
};
