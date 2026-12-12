"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Inbox,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import { useMaintenanceData } from "@/hooks/useMaintenanceData";
import { DashboardShell } from "@/components/DashboardShell";
import { CreateRequestForm } from "@/components/CreateRequestForm";
import { StatusBadge } from "@/components/StatusBadge";
import { TicketDetailDrawer } from "@/components/TicketDetailDrawer";
import { extractBuildingName } from "@/components/BuildingBreakdown";
import {
  FilterStatus,
  MaintenanceRequest,
  STATUS_META,
} from "@/types/maintenance";

const USER_FILTERS: { id: FilterStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "open", label: "Reported" },
  { id: "in_progress", label: "Being Fixed" },
  { id: "resolved", label: "Resolved" },
];

export function UserDashboard() {
  const data = useMaintenanceData();
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null);

  const buildings = useMemo(() => {
    const counts = new Map<string, number>();
    for (const req of data.allRequests) {
      const name = extractBuildingName(req.location);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [data.allRequests]);

  const filteredRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...data.allRequests]
      .filter((item) => {
        if (scope === "mine" && !data.myTicketIds.includes(item.request_id)) {
          return false;
        }
        if (statusFilter !== "all" && item.status !== statusFilter) {
          return false;
        }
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
      })
      .sort((a, b) => b.request_id - a.request_id);
  }, [
    data.allRequests,
    data.myTicketIds,
    scope,
    statusFilter,
    selectedBuilding,
    searchQuery,
  ]);

  const selectedTicket: MaintenanceRequest | null = useMemo(() => {
    if (selectedTicketId === null) return null;
    return (
      data.allRequests.find((r) => r.request_id === selectedTicketId) ?? null
    );
  }, [data.allRequests, selectedTicketId]);

  const myCount = useMemo(
    () =>
      data.allRequests.filter((r) => data.myTicketIds.includes(r.request_id))
        .length,
    [data.allRequests, data.myTicketIds]
  );

  return (
    <DashboardShell data={data}>
      {/* User Hero Banner */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-white via-white to-indigo-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/30 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              User Dashboard · Student &amp; Staff Portal
            </span>
            <h2 className="mt-2.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Report Issues &amp; Track Live Repair Status
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Submit a maintenance ticket in seconds and click any ticket to view its step-by-step repair progress.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/60 px-3.5 py-2 text-center">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Active Repairs
              </p>
              <p className="text-lg font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                {data.countsByStatus.open + data.countsByStatus.in_progress}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-950/60 px-3.5 py-2 text-center">
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Completed
              </p>
              <p className="text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {data.countsByStatus.resolved}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-22">
          <CreateRequestForm
            onSubmit={data.createRequest}
            isSubmitting={data.isSubmitting}
            title="Submit a Maintenance Request"
            subtitle="Tap a campus location & issue template below, or write your own description."
          />
        </div>

        <section
          aria-labelledby="user-tracker-heading"
          className="lg:col-span-7 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden"
        >
          <div className="border-b border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="user-tracker-heading"
                  className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
                >
                  Live Ticket Tracker
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any ticket card to inspect its real-time repair timeline.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div
                  role="group"
                  aria-label="Ticket scope"
                  className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-1"
                >
                  <button
                    type="button"
                    onClick={() => setScope("all")}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      scope === "all"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    All Campus ({data.allRequests.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope("mine")}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      scope === "mine"
                        ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    My Reports ({myCount})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={data.refresh}
                  disabled={data.isLoading}
                  aria-label="Refresh tickets"
                  className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${data.isLoading ? "animate-spin" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Search + Status Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-1.5">
                {USER_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                      statusFilter === f.id
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="relative sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search location or #ID..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 pl-8 pr-7 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Building Quick Chips */}
            {buildings.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-medium text-slate-400 mr-1">
                  Buildings:
                </span>
                {buildings.map(([name, count]) => {
                  const active = selectedBuilding === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() =>
                        setSelectedBuilding(active ? null : name)
                      }
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition ${
                        active
                          ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/50 dark:text-indigo-300"
                          : "border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300"
                      }`}
                    >
                      {name} ({count})
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Ticket Cards */}
          {data.isLoading && filteredRequests.length === 0 ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60"
                />
              ))}
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <Inbox className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                {scope === "mine"
                  ? "You haven't submitted any tickets from this browser yet"
                  : "No matching maintenance tickets"}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {scope === "mine"
                  ? "Use the form on the left to submit one, or switch back to All Campus."
                  : "Try clearing filters or submit a new campus issue."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {filteredRequests.map((req) => {
                const isMine = data.myTicketIds.includes(req.request_id);
                const stepPct =
                  req.status === "open"
                    ? 33
                    : req.status === "in_progress"
                      ? 66
                      : 100;

                return (
                  <button
                    key={req.request_id}
                    type="button"
                    onClick={() => setSelectedTicketId(req.request_id)}
                    className="w-full text-left p-4 sm:p-5 transition hover:bg-slate-50/80 dark:hover:bg-slate-800/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                          #{req.request_id}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 dark:text-white">
                          <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                          <span>{req.location}</span>
                        </span>
                        {isMine && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                            <Sparkles className="h-2.5 w-2.5" />
                            Submitted by you
                          </span>
                        )}
                      </div>
                      <StatusBadge status={req.status} size="sm" />
                    </div>

                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {req.description}
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            req.status === "resolved"
                              ? "bg-emerald-500"
                              : req.status === "in_progress"
                                ? "bg-sky-500"
                                : "bg-amber-500"
                          }`}
                          style={{ width: `${stepPct}%` }}
                        />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {req.status === "resolved" ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Clock3 className="h-3 w-3 text-slate-400" />
                        )}
                        <span>{STATUS_META[req.status].description}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <TicketDetailDrawer
        request={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        allowStatusEdit={false}
      />
    </DashboardShell>
  );
}
