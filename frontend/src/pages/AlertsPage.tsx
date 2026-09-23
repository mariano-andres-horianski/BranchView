import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from '../components/layout/Header';
import { Toast, ToastMessage } from '../components/common/Toast';
import {
  AlertStats,
  AlertFilters,
  AlertList,
  RefreshAlertsButton,
} from '../components/alerts';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../types';

export const AlertsPage: React.FC = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [resolvingId, setResolvingId] = useState<number | null>(null);

  // Filtros activos
  const [filterSeverity, setFilterSeverity] = useState<'todas' | 'roja' | 'naranja' | 'amarilla'>('todas');
  const [filterType, setFilterType] = useState<'todos' | 'stock' | 'financiera' | 'manual'>('todos');
  const [filterBranch, setFilterBranch] = useState<string>('todas');
  const [searchQuery, setSearchQuery] = useState('');

  const { user } = useAuth();

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ id: Date.now().toString(), type, message });
  }, []);

  const loadAlerts = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await apiService.alerts.getAll();
      setAlerts(data);
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al cargar las alertas', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const handleResolveAlert = useCallback(async (alertId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setResolvingId(alertId);
      await apiService.alerts.resolve(alertId);
      showToast('Alerta resuelta con éxito');
      await loadAlerts();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Error al resolver la alerta', 'error');
    } finally {
      setResolvingId(null);
    }
  }, [loadAlerts, showToast]);

  // Contadores memorizados por gravedad
  const redCount = useMemo(
    () => alerts.filter((a) => a.gravedad === 'roja').length,
    [alerts]
  );
  const orangeCount = useMemo(
    () => alerts.filter((a) => a.gravedad === 'naranja').length,
    [alerts]
  );
  const yellowCount = useMemo(
    () => alerts.filter((a) => a.gravedad === 'amarilla').length,
    [alerts]
  );

  // Lista única de sucursales presentes en las alertas
  const uniqueBranches = useMemo(() => {
    const set = new Set<string>();
    alerts.forEach((a) => {
      a.sucursales.forEach((s) => {
        if (s.direccion) set.add(s.direccion);
      });
    });
    return Array.from(set).sort();
  }, [alerts]);

  // Filtrado reactivo de alertas
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (filterSeverity !== 'todas' && alert.gravedad !== filterSeverity) {
        return false;
      }
      if (filterType !== 'todos' && alert.tipo !== filterType) {
        return false;
      }
      if (filterBranch !== 'todas') {
        const hasBranch = alert.sucursales.some((s) => s.direccion === filterBranch);
        if (!hasBranch) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inMsg = alert.mensaje.toLowerCase().includes(q);
        const inDet = alert.detalle.toLowerCase().includes(q);
        const inBranch = alert.sucursales.some((s) => s.direccion.toLowerCase().includes(q));
        const inUser = (alert.usuario_nombre || '').toLowerCase().includes(q);
        if (!inMsg && !inDet && !inBranch && !inUser) return false;
      }
      return true;
    });
  }, [alerts, filterSeverity, filterType, filterBranch, searchQuery]);

  const hasActiveFilters =
    filterSeverity !== 'todas' ||
    filterType !== 'todos' ||
    filterBranch !== 'todas' ||
    searchQuery.trim() !== '';

  const clearFilters = useCallback(() => {
    setFilterSeverity('todas');
    setFilterType('todos');
    setFilterBranch('todas');
    setSearchQuery('');
  }, []);

  return (
    <main className="min-h-screen pb-20 bg-slate-50/50">
      <Header
        title="Centro de Alertas Operativas"
        subtitle={
          user?.rol === 'supervisor'
            ? 'Monitoreo consolidado de incidentes críticos, advertencias de stock y rentabilidad'
            : 'Alertas activas correspondientes a su sucursal asignada'
        }
        actions={
          <RefreshAlertsButton isLoading={isLoading} onRefresh={loadAlerts} />
        }
      />

      <section
        aria-label="Centro de monitoreo de alertas"
        className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-7"
      >
        {/* Métricas y filtros por gravedad */}
        <AlertStats
          totalCount={alerts.length}
          redCount={redCount}
          orangeCount={orangeCount}
          yellowCount={yellowCount}
          activeSeverity={filterSeverity}
          onSelectSeverity={setFilterSeverity}
        />

        {/* Buscador y filtros de categoría y sucursal */}
        <AlertFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterType={filterType}
          onFilterTypeChange={setFilterType}
          filterBranch={filterBranch}
          onFilterBranchChange={setFilterBranch}
          uniqueBranches={uniqueBranches}
          isSupervisor={user?.rol === 'supervisor'}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {/* Listado reactivo de alertas */}
        <AlertList
          alerts={filteredAlerts}
          isLoading={isLoading}
          resolvingId={resolvingId}
          onResolveAlert={handleResolveAlert}
          hasActiveFilters={hasActiveFilters}
          totalAlertsCount={alerts.length}
          onClearFilters={clearFilters}
        />
      </section>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
};
