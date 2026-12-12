"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Cloud,
  Database,
  Info,
  Server,
  Settings2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import {
  CreateMaintenancePayload,
  DataSourceMode,
  FilterStatus,
  MaintenanceRequest,
  RequestStatus,
  STATUS_META,
  SortOrder,
  ViewMode,
} from "@/types/maintenance";
import {
  CLOUD_API_BASE,
  checkBackendHealth,
  createDemoRequest,
  createLiveRequest,
  fetchDemoRequests,
  fetchLiveRequests,
  getDefaultApiUrl,
  getEnvApiUrl,
  getSavedMode,
  isLocalHostname,
  resetDemoStore,
  saveCustomApiUrl,
  saveMode,
  updateDemoRequestStatus,
  updateLiveRequestStatus,
} from "@/lib/maintenanceApi";
import { KpiStrip } from "@/components/KpiStrip";
import { CreateRequestForm } from "@/components/CreateRequestForm";
import { RequestQueue } from "@/components/RequestQueue";
import { BackendSettingsModal } from "@/components/BackendSettingsModal";

interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

function resolveApiBaseUrl(
  mode: DataSourceMode,
  customApiUrl: string
): string {
  return mode === "cloud" ? CLOUD_API_BASE : customApiUrl;
}

export function MaintenanceDashboard() {
  const [mode, setMode] = useState<DataSourceMode>("demo");
  const [apiUrl, setApiUrl] = useState<string>("");
  const [healthMessage, setHealthMessage] = useState<string>("Initializing...");
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean>(false);

  const [allRequests, setAllRequests] = useState<MaintenanceRequest[]>([]);
  const [visibleRequests, setVisibleRequests] = useState<MaintenanceRequest[]>([]);

  const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    const id = Date.now();
    setToast({ id, type, text });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  }, []);

  const loadData = useCallback(
    async (
      targetMode: DataSourceMode,
      targetUrl: string,
      filter: FilterStatus
    ) => {
      setIsLoading(true);
      setConnectionError(null);

      if (targetMode === "demo") {
        const all = fetchDemoRequests();
        const filtered = filter === "all" ? all : fetchDemoRequests(filter);
        setAllRequests(all);
        setVisibleRequests(filtered);
        setIsBackendHealthy(true);
        setHealthMessage("Browser Demo Store");
        setIsLoading(false);
        return;
      }

      const activeBaseUrl = resolveApiBaseUrl(targetMode, targetUrl);
      const health = await checkBackendHealth(activeBaseUrl);
      setIsBackendHealthy(health.ok);
      setHealthMessage(health.message);

      if (!health.ok) {
        setConnectionError(health.message);
        setIsLoading(false);
        return;
      }

      try {
        const [all, filtered] = await Promise.all([
          fetchLiveRequests(activeBaseUrl),
          filter === "all"
            ? Promise.resolve(null)
            : fetchLiveRequests(activeBaseUrl, filter),
        ]);
        setAllRequests(all);
        setVisibleRequests(filtered ?? all);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to load requests";
        setConnectionError(msg);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Initialize connection mode on client mount
  useEffect(() => {
    const init = async () => {
      const savedMode = getSavedMode();
      const defaultUrl = getDefaultApiUrl();
      const envUrl = getEnvApiUrl();
      setApiUrl(defaultUrl);

      if (savedMode === "demo") {
        setMode("demo");
        await loadData("demo", defaultUrl, "all");
        return;
      }

      if (savedMode === "cloud") {
        setMode("cloud");
        await loadData("cloud", defaultUrl, "all");
        return;
      }

      if (savedMode === "live" && defaultUrl) {
        setMode("live");
        await loadData("live", defaultUrl, "all");
        return;
      }

      // 1. Prefer built-in Neon Postgres (/api/health) when provisioned
      const cloudProbe = await checkBackendHealth(CLOUD_API_BASE);
      if (cloudProbe.ok) {
        setMode("cloud");
        await loadData("cloud", defaultUrl, "all");
        return;
      }

      // 2. Otherwise check configured or local Flask API
      if (envUrl || isLocalHostname()) {
        const liveProbe = await checkBackendHealth(defaultUrl);
        if (liveProbe.ok) {
          setMode("live");
          await loadData("live", defaultUrl, "all");
          return;
        }
      }

      // 3. Fall back cleanly to Interactive Demo Mode
      setMode("demo");
      await loadData("demo", defaultUrl, "all");
    };

    void init();
  }, [loadData]);

  const handleFilterChange = async (nextFilter: FilterStatus) => {
    setActiveFilter(nextFilter);
    await loadData(mode, apiUrl, nextFilter);
  };

  const handleRefresh = () => {
    void loadData(mode, apiUrl, activeFilter);
  };

  const handleCreateRequest = async (payload: CreateMaintenancePayload) => {
    setIsSubmitting(true);
    try {
      const created =
        mode === "demo"
          ? createDemoRequest(payload)
          : await createLiveRequest(resolveApiBaseUrl(mode, apiUrl), payload);

      setAllRequests((prev) => [...prev, created]);
      if (activeFilter === "all" || activeFilter === created.status) {
        setVisibleRequests((prev) => [...prev, created]);
      }
      showToast(
        "success",
        `Ticket #${created.request_id} created for ${created.location}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (
    requestId: number,
    nextStatus: RequestStatus
  ) => {
    setUpdatingId(requestId);
    try {
      const updated =
        mode === "demo"
          ? updateDemoRequestStatus(requestId, nextStatus)
          : await updateLiveRequestStatus(
              resolveApiBaseUrl(mode, apiUrl),
              requestId,
              nextStatus
            );

      setAllRequests((prev) =>
        prev.map((item) => (item.request_id === requestId ? updated : item))
      );

      setVisibleRequests((prev) => {
        if (activeFilter !== "all" && updated.status !== activeFilter) {
          return prev.filter((item) => item.request_id !== requestId);
        }
        return prev.map((item) =>
          item.request_id === requestId ? updated : item
        );
      });

      showToast(
        "success",
        `Ticket #${requestId} moved to ${STATUS_META[nextStatus].label}`
      );
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to update request status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleApplySettings = async (
    nextMode: DataSourceMode,
    nextApiUrl: string
  ) => {
    setMode(nextMode);
    setApiUrl(nextApiUrl);
    saveMode(nextMode);
    saveCustomApiUrl(nextApiUrl);
    await loadData(nextMode, nextApiUrl, activeFilter);
    const label =
      nextMode === "cloud"
        ? "Neon Cloud Postgres"
        : nextMode === "live"
          ? "Live Flask API"
          : "Interactive Demo";
    showToast("success", `Switched to ${label} mode`);
  };

  const handleResetDemoData = () => {
    const seed = resetDemoStore();
    if (mode === "demo") {
      setAllRequests(seed);
      setVisibleRequests(
        activeFilter === "all"
          ? seed
          : seed.filter((item) => item.status === activeFilter)
      );
    }
    showToast("success", "Demo maintenance tickets restored to default");
  };

  const countsByStatus = useMemo<Record<FilterStatus, number>>(() => {
    return {
      all: allRequests.length,
      open: allRequests.filter((r) => r.status === "open").length,
      in_progress: allRequests.filter((r) => r.status === "in_progress").length,
      resolved: allRequests.filter((r) => r.status === "resolved").length,
    };
  }, [allRequests]);

  const displayedRequests = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? visibleRequests.filter(
          (item) =>
            String(item.request_id).includes(query) ||
            item.location.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)
        )
      : visibleRequests;

    const sorted = [...filtered];
    if (sortOrder === "newest") {
      sorted.sort((a, b) => b.request_id - a.request_id);
    } else if (sortOrder === "oldest") {
      sorted.sort((a, b) => a.request_id - b.request_id);
    } else {
      sorted.sort(
        (a, b) =>
          STATUS_META[a.status].priority - STATUS_META[b.status].priority ||
          b.request_id - a.request_id
      );
    }
    return sorted;
  }, [visibleRequests, searchQuery, sortOrder]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                  Campus Maintenance Tracker
                </h1>
                <span className="hidden md:inline-flex items-center rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  Facilities Ops
                </span>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                Real-time campus issue reporting & repair dispatch
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-2xs transition hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {mode === "demo" ? (
                <>
                  <Database className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span className="hidden sm:inline">Demo Mode</span>
                </>
              ) : mode === "cloud" && isBackendHealthy ? (
                <>
                  <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Live DB (Neon)</span>
                </>
              ) : isBackendHealthy ? (
                <>
                  <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="hidden sm:inline">Live Flask API</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3.5 w-3.5 text-rose-500" />
                  <span className="hidden sm:inline">Database Offline</span>
                </>
              )}
              <Settings2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Connection Context Banner */}
        {mode === "demo" ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-3 text-xs text-indigo-950 dark:text-indigo-200">
            <div className="flex items-start sm:items-center gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5 sm:mt-0" />
              <p>
                Running in <strong>Interactive Demo Mode</strong> (persisted in your browser).
                Switch to <strong>Neon Cloud</strong> or your <strong>Flask + MySQL</strong> API anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="self-start sm:self-auto shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              Connect Database
            </button>
          </div>
        ) : connectionError ? (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs text-rose-900 dark:text-rose-200"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <Server className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5 sm:mt-0" />
              <p>
                Could not reach{" "}
                <code className="font-mono font-semibold">
                  {mode === "cloud" ? CLOUD_API_BASE : apiUrl || "(unset)"}
                </code>
                : {connectionError}.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRefresh}
                className="rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => handleApplySettings("demo", apiUrl)}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
              >
                Use Demo Mode
              </button>
            </div>
          </div>
        ) : null}

        {/* KPI Cards */}
        <KpiStrip
          requests={allRequests}
          activeFilter={activeFilter}
          onSelectFilter={(filter) => void handleFilterChange(filter)}
        />

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-22">
            <CreateRequestForm
              onSubmit={handleCreateRequest}
              isSubmitting={isSubmitting}
            />
          </div>

          <div className="lg:col-span-8">
            <RequestQueue
              requests={displayedRequests}
              allRequestsCount={countsByStatus}
              activeFilter={activeFilter}
              onFilterChange={(filter) => void handleFilterChange(filter)}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              updatingId={updatingId}
              onUpdateStatus={handleUpdateStatus}
              onRefresh={handleRefresh}
              isLoading={isLoading}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Campus Maintenance Tracker ·{" "}
            {mode === "cloud"
              ? `Neon Cloud Postgres (${healthMessage})`
              : mode === "live"
                ? `Flask API (${healthMessage})`
                : "Interactive Demo Mode"}
          </span>
          <span className="font-mono text-[11px]">
            Endpoints: GET /requests · POST /requests · PATCH /requests/:id/status
          </span>
        </div>
      </footer>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <BackendSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          mode={mode}
          apiUrl={apiUrl}
          onApplySettings={handleApplySettings}
          onResetDemoData={handleResetDemoData}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg transition-all ${
            toast.type === "success"
              ? "border-emerald-200 bg-white text-slate-900 dark:border-emerald-900 dark:bg-slate-900 dark:text-white"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${
              toast.type === "success" ? "text-emerald-600" : "text-rose-600"
            }`}
            aria-hidden="true"
          />
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 rounded p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
