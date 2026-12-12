"use client";

import { useState } from "react";
import {
  ALLOWED_STATUSES,
  FilterStatus,
  MaintenanceRequest,
  RequestStatus,
  STATUS_META,
  SortOrder,
  ViewMode,
} from "@/types/maintenance";
import { StatusBadge } from "@/components/StatusBadge";
import {
  ArrowUpDown,
  Columns3,
  GripVertical,
  Inbox,
  List,
  Loader2,
  MapPin,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

interface RequestQueueProps {
  requests: MaintenanceRequest[];
  allRequestsCount: Record<FilterStatus, number>;
  activeFilter: FilterStatus;
  onFilterChange: (filter: FilterStatus) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortOrder: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  updatingId: number | null;
  onUpdateStatus: (
    requestId: number,
    status: RequestStatus
  ) => Promise<MaintenanceRequest | null | void>;
  onSelectRequest?: (request: MaintenanceRequest) => void;
  onRefresh: () => void;
  isLoading: boolean;
}

const FILTER_TABS: { id: FilterStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In Progress" },
  { id: "resolved", label: "Resolved" },
];

function StatusSelector({
  request,
  isUpdating,
  onUpdateStatus,
}: {
  request: MaintenanceRequest;
  isUpdating: boolean;
  onUpdateStatus: (
    requestId: number,
    status: RequestStatus
  ) => Promise<MaintenanceRequest | null | void>;
}) {
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-950/70 p-1"
    >
      {ALLOWED_STATUSES.map((statusOption) => {
        const meta = STATUS_META[statusOption];
        const isCurrent = request.status === statusOption;

        return (
          <button
            key={statusOption}
            type="button"
            disabled={isUpdating || isCurrent}
            onClick={() => void onUpdateStatus(request.request_id, statusOption)}
            title={`Set status to ${meta.label}`}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isCurrent
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800/50"
            } disabled:cursor-default`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isCurrent ? meta.dotClass : "bg-slate-300 dark:bg-slate-600"
              }`}
              aria-hidden="true"
            />
            <span>{meta.shortLabel}</span>
          </button>
        );
      })}
      {isUpdating && (
        <Loader2
          className="ml-1 mr-1 h-3.5 w-3.5 animate-spin text-indigo-600 dark:text-indigo-400"
          aria-label="Updating status"
        />
      )}
    </div>
  );
}

export function RequestQueue({
  requests,
  allRequestsCount,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  sortOrder,
  onSortChange,
  viewMode,
  onViewModeChange,
  updatingId,
  onUpdateStatus,
  onSelectRequest,
  onRefresh,
  isLoading,
}: RequestQueueProps) {
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<RequestStatus | null>(
    null
  );

  const handleDropOnColumn = async (targetStatus: RequestStatus) => {
    if (draggedId === null) return;
    const item = requests.find((r) => r.request_id === draggedId);
    setDraggedId(null);
    setDragOverColumn(null);
    if (item && item.status !== targetStatus) {
      await onUpdateStatus(item.request_id, targetStatus);
    }
  };

  return (
    <section
      aria-labelledby="work-order-queue-heading"
      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden"
    >
      {/* Toolbar Header */}
      <div className="border-b border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="work-order-queue-heading"
              className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
            >
              Admin Dispatch Queue
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {viewMode === "board"
                ? "Drag and drop cards between columns or click a ticket to inspect."
                : "Click a ticket to inspect progress, or update statuses directly."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Queue layout view"
              className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-1"
            >
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                aria-pressed={viewMode === "list"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === "list"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("board")}
                aria-pressed={viewMode === "board"}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === "board"
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kanban</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              disabled={isLoading}
              aria-label="Refresh maintenance requests"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Filter Tabs + Search + Sort */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter requests by status"
            className="flex flex-wrap items-center gap-1.5"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onFilterChange(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                      : "bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums ${
                      isActive
                        ? "bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {allRequestsCount[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search ID, location, issue..."
                aria-label="Search maintenance requests"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 pl-8 pr-8 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="relative">
              <ArrowUpDown
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <select
                value={sortOrder}
                onChange={(e) => onSortChange(e.target.value as SortOrder)}
                aria-label="Sort requests"
                className="w-full sm:w-auto appearance-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 pl-8 pr-7 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="priority">Status priority</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      {isLoading && requests.length === 0 ? (
        <div className="p-10 space-y-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-white">
            No matching maintenance requests
          </h3>
          <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
            {searchQuery || activeFilter !== "all"
              ? "Try clearing your search query or switching to the All filter tab."
              : "Work orders submitted from the User Dashboard will appear here."}
          </p>
          {(searchQuery || activeFilter !== "all") && (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                onFilterChange("all");
              }}
              className="mt-4 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Reset filters
            </button>
          )}
        </div>
      ) : viewMode === "list" ? (
        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {requests.map((req) => (
            <article
              key={req.request_id}
              onClick={() => onSelectRequest?.(req)}
              className="flex flex-col gap-3 p-4 sm:p-5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/30 cursor-pointer"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                      #{req.request_id}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white">
                      <MapPin
                        className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                        aria-hidden="true"
                      />
                      <span className="truncate">{req.location}</span>
                    </span>
                    <StatusBadge status={req.status} size="sm" />
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {req.description}
                  </p>
                </div>

                <div className="shrink-0">
                  <StatusSelector
                    request={req}
                    isUpdating={updatingId === req.request_id}
                    onUpdateStatus={onUpdateStatus}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-slate-50/50 dark:bg-slate-950/30">
          {ALLOWED_STATUSES.map((columnStatus) => {
            const meta = STATUS_META[columnStatus];
            const columnItems = requests.filter(
              (item) => item.status === columnStatus
            );
            const isOver = dragOverColumn === columnStatus;

            return (
              <div
                key={columnStatus}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverColumn(columnStatus);
                }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleDropOnColumn(columnStatus);
                }}
                className={`flex flex-col rounded-2xl border p-3.5 transition ${
                  isOver
                    ? "border-indigo-500 bg-indigo-50/40 dark:border-indigo-400 dark:bg-indigo-950/30 ring-2 ring-indigo-500/20"
                    : "border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80"
                }`}
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 rounded-full ${meta.dotClass}`}
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      {meta.label}
                    </h3>
                  </div>
                  <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
                    {columnItems.length}
                  </span>
                </div>

                <div className="mt-3 space-y-2.5 flex-1 min-h-32">
                  {columnItems.length === 0 ? (
                    <p className="py-8 text-center text-xs text-slate-400">
                      Drop a ticket here to mark {meta.label.toLowerCase()}
                    </p>
                  ) : (
                    columnItems.map((req) => (
                      <article
                        key={req.request_id}
                        draggable={updatingId !== req.request_id}
                        onDragStart={() => setDraggedId(req.request_id)}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setDragOverColumn(null);
                        }}
                        onClick={() => onSelectRequest?.(req)}
                        className={`rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3 space-y-2.5 cursor-grab active:cursor-grabbing transition hover:border-indigo-300 dark:hover:border-indigo-700 ${
                          draggedId === req.request_id ? "opacity-50" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <GripVertical
                              className="h-3.5 w-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                              #{req.request_id}
                            </span>
                          </div>
                          <StatusBadge status={req.status} size="sm" />
                        </div>

                        <p className="flex items-start gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                          <MapPin
                            className="h-3.5 w-3.5 shrink-0 mt-0.5 text-indigo-600 dark:text-indigo-400"
                            aria-hidden="true"
                          />
                          <span>{req.location}</span>
                        </p>

                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {req.description}
                        </p>

                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="pt-1 flex flex-wrap gap-1"
                        >
                          {ALLOWED_STATUSES.filter((s) => s !== req.status).map(
                            (targetStatus) => (
                              <button
                                key={targetStatus}
                                type="button"
                                disabled={updatingId === req.request_id}
                                onClick={() =>
                                  void onUpdateStatus(req.request_id, targetStatus)
                                }
                                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 transition hover:border-indigo-300 hover:text-indigo-700 dark:hover:border-indigo-700 dark:hover:text-indigo-300 disabled:opacity-50"
                              >
                                Move to {STATUS_META[targetStatus].shortLabel}
                              </button>
                            )
                          )}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
