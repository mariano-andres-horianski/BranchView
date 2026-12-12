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

  // Active filters
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'red' | 'orange' | 'yellow'>('all');
  const [filterType, setFilterType] = useState<'all' | 'stock' | 'financial' | 'manual'>('all');
  const [filterBranch, setFilterBranch] = useState<string>('all');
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
      showToast(err.response?.data?.detail || 'Failed to load alerts', 'error');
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
      showToast('Alert resolved successfully');
      await loadAlerts();
    } catch (err: any) {
      showToast(err.response?.data?.detail || 'Failed to resolve alert', 'error');
    } finally {
      setResolvingId(null);
    }
  }, [loadAlerts, showToast]);

  // Memoized counts by severity
  const redCount = useMemo(
    () => alerts.filter((a) => a.severity === 'red').length,
    [alerts]
  );
  const orangeCount = useMemo(
    () => alerts.filter((a) => a.severity === 'orange').length,
    [alerts]
  );
  const yellowCount = useMemo(
    () => alerts.filter((a) => a.severity === 'yellow').length,
    [alerts]
  );

  // Unique branch list present in alerts
  const uniqueBranches = useMemo(() => {
    const set = new Set<string>();
    alerts.forEach((a) => {
      a.branches.forEach((b) => {
        if (b.address) set.add(b.address);
      });
    });
    return Array.from(set).sort();
  }, [alerts]);

  // Reactive alert filtering
  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      if (filterSeverity !== 'all' && alert.severity !== filterSeverity) {
        return false;
      }
      if (filterType !== 'all' && alert.type !== filterType) {
        return false;
      }
      if (filterBranch !== 'all') {
        const hasBranch = alert.branches.some((b) => b.address === filterBranch);
        if (!hasBranch) return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inMsg = alert.message.toLowerCase().includes(q);
        const inDet = alert.detail.toLowerCase().includes(q);
        const inBranch = alert.branches.some((b) => b.address.toLowerCase().includes(q));
        const inUser = (alert.user_name || '').toLowerCase().includes(q);
        if (!inMsg && !inDet && !inBranch && !inUser) return false;
      }
      return true;
    });
  }, [alerts, filterSeverity, filterType, filterBranch, searchQuery]);

  const hasActiveFilters =
    filterSeverity !== 'all' ||
    filterType !== 'all' ||
    filterBranch !== 'all' ||
    searchQuery.trim() !== '';

  const clearFilters = useCallback(() => {
    setFilterSeverity('all');
    setFilterType('all');
    setFilterBranch('all');
    setSearchQuery('');
  }, []);

  return (
    <main className="min-h-screen pb-20 bg-slate-50/50">
      <Header
        title="Operational Alerts Center"
        subtitle={
          user?.role === 'supervisor'
            ? 'Consolidated monitoring of critical incidents, stock warnings, and profitability'
            : 'Active alerts for your assigned branch'
        }
        actions={
          <RefreshAlertsButton isLoading={isLoading} onRefresh={loadAlerts} />
        }
      />

      <section
        aria-label="Alerts monitoring center"
        className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 space-y-7"
      >
        {/* Metrics and severity filters */}
        <AlertStats
          totalCount={alerts.length}
          redCount={redCount}
          orangeCount={orangeCount}
          yellowCount={yellowCount}
          activeSeverity={filterSeverity}
          onSelectSeverity={setFilterSeverity}
        />

        {/* Search and category/branch filters */}
        <AlertFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterType={filterType}
          onFilterTypeChange={setFilterType}
          filterBranch={filterBranch}
          onFilterBranchChange={setFilterBranch}
          uniqueBranches={uniqueBranches}
          isSupervisor={user?.role === 'supervisor'}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {/* Reactive alert list */}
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
