import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  Navigation,
  Wrench,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { EquipmentByTypeCard } from '../components/EquipmentByTypeCard';
import { EquipmentModal } from '../components/EquipmentModal';
import { EquipmentTable } from '../components/EquipmentTable';
import { FilterBar } from '../components/FilterBar';
import { FleetDonutCard } from '../components/FleetDonutCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { RecentActivityCard } from '../components/RecentActivityCard';
import { StatCard } from '../components/StatCard';
import { useEquipment } from '../hooks/useEquipment';
import { useToast } from '../hooks/useToast';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { VIEW_CONFIG } from '../utils/constants';
import { exportEquipmentToCsv } from '../utils/exportCsv';
import { getErrorMessage } from '../utils/validation';

const PAGE_SIZE = 6;

const buildSparkSeries = (items, seedCount = 0) => {
  const buckets = [0, 0, 0, 0, 0, 0, 0, 0];
  if (items.length === 0) {
    return [1, 1, 1, 1, 1, 1, 1, 1];
  }

  const now = Date.now();
  const maxAgeMs = 7 * 24 * 60 * 60 * 1000;

  items.forEach((item, index) => {
    const ts = new Date(item.updatedAt || item.createdAt || now).getTime();
    const age = Math.max(0, Math.min(maxAgeMs, now - ts));
    // Spread records smoothly if all share nearly the same timestamp
    const ratio = age > 60_000 ? 1 - age / maxAgeMs : (index % 8) / 7;
    const bucketIdx = Math.min(7, Math.max(0, Math.floor(ratio * 8)));
    buckets[bucketIdx] += 1;
  });

  // Convert to cumulative-ish smoothed curve so sparklines rise gently like telemetry
  let running = Math.max(1, Math.floor(seedCount * 0.25));
  return buckets.map((count) => {
    running += count;
    return running;
  });
};

export const DashboardPage = ({ view = 'dashboard' }) => {
  const {
    equipment,
    stats,
    availableTypes,
    loading,
    error,
    highlightedRows,
    recentActivity,
    fetchEquipment,
    addEquipment,
    updateEquipment,
    deleteEquipment,
  } = useEquipment();
  const { toast } = useToast();

  const viewMeta = VIEW_CONFIG[view] || VIEW_CONFIG.dashboard;

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState(viewMeta.statusPreset);
  const [page, setPage] = useState(1);

  // Sync status filter when user navigates between sidebar routes
  useEffect(() => {
    setStatusFilter(viewMeta.statusPreset);
    setPage(1);
  }, [viewMeta.statusPreset]);

  // Reset pagination whenever filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, typeFilter, statusFilter]);

  // Modal & confirmation states
  const [modalState, setModalState] = useState({
    isOpen: false,
    mode: 'create',
    item: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState(null);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || typeFilter !== 'All' || statusFilter !== 'All';

  const filteredEquipment = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return equipment.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query);

      const matchesType =
        typeFilter === 'All' ||
        item.type.toLowerCase() === typeFilter.toLowerCase();

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [equipment, searchQuery, typeFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredEquipment.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedEquipment = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredEquipment.slice(start, start + PAGE_SIZE);
  }, [filteredEquipment, safePage]);

  const sparklines = useMemo(() => {
    const available = equipment.filter((i) => i.status === 'Available');
    const inUse = equipment.filter((i) => i.status === 'In Use');
    const maintenance = equipment.filter((i) => i.status === 'Maintenance');

    return {
      total: buildSparkSeries(equipment, stats.total),
      available: buildSparkSeries(available, stats.available),
      inUse: buildSparkSeries(inUse, stats.inUse),
      maintenance: buildSparkSeries(maintenance, stats.maintenance),
    };
  }, [equipment, stats]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setTypeFilter('All');
    setStatusFilter('All');
    setPage(1);
  };

  const openCreateModal = () => {
    setModalState({ isOpen: true, mode: 'create', item: null });
  };

  const openEditModal = (item) => {
    setModalState({ isOpen: true, mode: 'edit', item });
  };

  const closeModal = () => {
    setModalState((prev) => ({ ...prev, isOpen: false, item: null }));
  };

  const handleModalSubmit = async (payload) => {
    if (modalState.mode === 'edit' && modalState.item) {
      await updateEquipment(modalState.item._id, payload);
    } else {
      await addEquipment(payload);
    }
  };

  const handleQuickStatusChange = async (item, nextStatus) => {
    if (!nextStatus || nextStatus === item.status) return;
    setUpdatingStatusId(item._id);
    try {
      await updateEquipment(item._id, { status: nextStatus });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update equipment status.'));
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEquipment(deleteTarget._id, deleteTarget.name);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete equipment record.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    const exported = exportEquipmentToCsv(filteredEquipment);
    if (exported) {
      toast.success(
        `Exported ${filteredEquipment.length} ${
          filteredEquipment.length === 1 ? 'record' : 'records'
        } to CSV.`,
        'CSV Exported'
      );
    } else {
      toast.warning(
        'No equipment records available to export.',
        'Nothing to Export'
      );
    }
  };

  const tableHeading =
    view === 'available'
      ? 'Available Equipment'
      : view === 'in-use'
      ? 'Equipment In Use'
      : view === 'maintenance'
      ? 'Under Maintenance'
      : 'All Equipment';

  const isDashboardView = view === 'dashboard';

  return (
    <DashboardLayout
      title={viewMeta.title}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      {isDashboardView && (
        <>
          {/* Row 1: KPI Statistics Cards with Sparklines (always from complete MongoDB dataset) */}
          <section
            aria-label="Equipment statistics"
            className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              id="total"
              title="Total Equipment"
              value={stats.total}
              subtitle="All records in database"
              icon={Boxes}
              accentClass="bg-blue-50 text-blue-600"
              strokeColor="#3B82F6"
              sparkData={sparklines.total}
              active={statusFilter === 'All'}
              onClick={() => setStatusFilter('All')}
            />
            <StatCard
              id="available"
              title="Available"
              value={stats.available}
              subtitle="Ready for deployment"
              icon={CheckCircle2}
              accentClass="bg-emerald-50 text-emerald-600"
              strokeColor="#10B981"
              sparkData={sparklines.available}
              active={statusFilter === 'Available'}
              onClick={() => setStatusFilter('Available')}
            />
            <StatCard
              id="in-use"
              title="In Use"
              value={stats.inUse}
              subtitle="Active field operations"
              icon={Navigation}
              accentClass="bg-indigo-50 text-blue-600"
              strokeColor="#2563EB"
              sparkData={sparklines.inUse}
              active={statusFilter === 'In Use'}
              onClick={() => setStatusFilter('In Use')}
            />
            <StatCard
              id="maintenance"
              title="Maintenance"
              value={stats.maintenance}
              subtitle="Scheduled inspection / repair"
              icon={Wrench}
              accentClass="bg-amber-50 text-amber-600"
              strokeColor="#F59E0B"
              sparkData={sparklines.maintenance}
              active={statusFilter === 'Maintenance'}
              onClick={() => setStatusFilter('Maintenance')}
            />
          </section>

          {/* Row 2: 3-Column Analytics Row */}
          <section
            aria-label="Fleet analytics"
            className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3"
          >
            <FleetDonutCard
              stats={stats}
              activeStatus={statusFilter}
              onSelectStatus={setStatusFilter}
            />
            <RecentActivityCard items={recentActivity} />
            <EquipmentByTypeCard
              equipment={equipment}
              activeType={typeFilter}
              onSelectType={setTypeFilter}
            />
          </section>
        </>
      )}

      {/* Error banner */}
      {error && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchEquipment()}
            className="shrink-0 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100/60"
          >
            Retry
          </button>
        </div>
      )}

      {/* Row 3: Unified Equipment Table Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
        <FilterBar
          tableTitle={tableHeading}
          searchQuery={searchQuery}
          typeFilter={typeFilter}
          statusFilter={statusFilter}
          availableTypes={availableTypes}
          hasActiveFilters={hasActiveFilters}
          filteredCount={filteredEquipment.length}
          onSearchChange={setSearchQuery}
          onTypeChange={setTypeFilter}
          onStatusChange={setStatusFilter}
          onClearFilters={handleClearFilters}
          onExportCsv={handleExportCsv}
          onAddClick={openCreateModal}
        />

        {loading && equipment.length === 0 ? (
          <LoadingSpinner label="Loading equipment records..." />
        ) : filteredEquipment.length === 0 ? (
          <EmptyState
            hasFilters={hasActiveFilters}
            onAddClick={openCreateModal}
            onClearFilters={handleClearFilters}
          />
        ) : (
          <EquipmentTable
            items={paginatedEquipment}
            totalFilteredCount={filteredEquipment.length}
            page={safePage}
            pageSize={PAGE_SIZE}
            highlightedRows={highlightedRows}
            updatingStatusId={updatingStatusId}
            onPageChange={setPage}
            onEdit={openEditModal}
            onDelete={setDeleteTarget}
            onQuickStatusChange={handleQuickStatusChange}
          />
        )}
      </section>

      {/* Add / Edit Modal */}
      <EquipmentModal
        isOpen={modalState.isOpen}
        mode={modalState.mode}
        initialData={modalState.item}
        existingTypes={availableTypes}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Equipment Record"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.name}" (${deleteTarget.type})? This action will sync across all open tabs and cannot be undone.`
            : ''
        }
        confirmLabel="Delete Equipment"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </DashboardLayout>
  );
};
