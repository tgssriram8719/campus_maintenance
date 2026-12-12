"use client";

import { useMemo, useState } from "react";
import { Plus, ShieldCheck, X } from "lucide-react";
import { useMaintenanceData } from "@/hooks/useMaintenanceData";
import { DashboardShell } from "@/components/DashboardShell";
import { KpiStrip } from "@/components/KpiStrip";
import {
  BuildingBreakdown,
  extractBuildingName,
} from "@/components/BuildingBreakdown";
import { RequestQueue } from "@/components/RequestQueue";
import { CreateRequestForm } from "@/components/CreateRequestForm";
import { TicketDetailDrawer } from "@/components/TicketDetailDrawer";
import {
  FilterStatus,
  MaintenanceRequest,
  SortOrder,
  ViewMode,
} from "@/types/maintenance";

export function AdminDashboard() {
  const data = useMaintenanceData();
  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("board");
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);

  const displayedRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = data.allRequests.filter((item) => {
      if (activeFilter !== "all" && item.status !== activeFilter) return false;
      if (
        selectedBuilding &&
        extractBuildingName(item.location) !== selectedBuilding
      ) {
        return false;
      }
      if (query) {
        return (
          String(item.request_id).includes(query) ||
          item.location.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query)
        );
      }
      return true;
    });

    const sorted = [...filtered];
    if (sortOrder === "newest") {
      sorted.sort((a, b) => b.request_id - a.request_id);
    } else if (sortOrder === "oldest") {
      sorted.sort((a, b) => a.request_id - b.request_id);
    } else {
      sorted.sort((a, b) => {
        const order = { open: 1, in_progress: 2, resolved: 3 };
        return (
          order[a.status] - order[b.status] || b.request_id - a.request_id
        );
      });
    }
    return sorted;
  }, [
    data.allRequests,
    activeFilter,
    selectedBuilding,
    searchQuery,
    sortOrder,
  ]);

  const selectedTicket: MaintenanceRequest | null = useMemo(() => {
    if (selectedTicketId === null) return null;
    return (
      data.allRequests.find((r) => r.request_id === selectedTicketId) ?? null
    );
  }, [data.allRequests, selectedTicketId]);

  return (
    <DashboardShell data={data}>
      {/* Admin Hero Bar */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Admin Dashboard · Facilities Dispatch
          </span>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Operations Control &amp; Status Triage
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Filter by building, drag cards across Kanban columns, or click any ticket to update repair progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsQuickAddOpen(true)}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Log Walk-in Request</span>
        </button>
      </section>

      {/* Interactive KPI Cards */}
      <KpiStrip
        requests={data.allRequests}
        activeFilter={activeFilter}
        onSelectFilter={setActiveFilter}
      />

      {/* Interactive Building Breakdown */}
      <BuildingBreakdown
        requests={data.allRequests}
        selectedBuilding={selectedBuilding}
        onSelectBuilding={setSelectedBuilding}
      />

      {/* Dispatch Queue (List + Drag-and-Drop Kanban) */}
      <RequestQueue
        requests={displayedRequests}
        allRequestsCount={data.countsByStatus}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        updatingId={data.updatingId}
        onUpdateStatus={data.updateStatus}
        onSelectRequest={(req) => setSelectedTicketId(req.request_id)}
        onRefresh={data.refresh}
        isLoading={data.isLoading}
      />

      {/* Admin Ticket Inspector Drawer */}
      <TicketDetailDrawer
        request={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        allowStatusEdit={true}
        isUpdating={
          selectedTicket !== null &&
          data.updatingId === selectedTicket.request_id
        }
        onUpdateStatus={data.updateStatus}
      />

      {/* Quick Log Modal for Admins */}
      {isQuickAddOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Log maintenance request"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-lg">
            <button
              type="button"
              onClick={() => setIsQuickAddOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 z-10 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
            <CreateRequestForm
              title="Log Walk-in / Phone Request"
              subtitle="Add a maintenance ticket directly to the dispatch board."
              isSubmitting={data.isSubmitting}
              onSubmit={async (payload) => {
                const created = await data.createRequest(payload);
                setIsQuickAddOpen(false);
                return created;
              }}
            />
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
