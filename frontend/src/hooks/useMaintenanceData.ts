"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CreateMaintenancePayload,
  DataSourceMode,
  FilterStatus,
  MaintenanceRequest,
  RequestStatus,
  STATUS_META,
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

const MY_TICKETS_STORAGE_KEY = "campus_maintenance_my_ticket_ids_v1";

export interface ToastMessage {
  id: number;
  type: "success" | "error";
  text: string;
}

export function resolveApiBaseUrl(
  mode: DataSourceMode,
  customApiUrl: string
): string {
  return mode === "cloud" ? CLOUD_API_BASE : customApiUrl;
}

function readMyTicketIds(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(MY_TICKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is number => typeof id === "number")
      : [];
  } catch {
    return [];
  }
}

function saveMyTicketId(requestId: number): number[] {
  const existing = readMyTicketIds();
  if (existing.includes(requestId)) return existing;
  const next = [...existing, requestId];
  if (typeof window !== "undefined") {
    window.localStorage.setItem(MY_TICKETS_STORAGE_KEY, JSON.stringify(next));
  }
  return next;
}

export function useMaintenanceData() {
  const [mode, setMode] = useState<DataSourceMode>("demo");
  const [apiUrl, setApiUrl] = useState<string>("");
  const [healthMessage, setHealthMessage] = useState<string>("Initializing...");
  const [isBackendHealthy, setIsBackendHealthy] = useState<boolean>(false);

  const [allRequests, setAllRequests] = useState<MaintenanceRequest[]>([]);
  const [myTicketIds, setMyTicketIds] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    const id = Date.now();
    setToast({ id, type, text });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 4000);
  }, []);

  const loadData = useCallback(
    async (targetMode: DataSourceMode, targetUrl: string) => {
      setIsLoading(true);
      setConnectionError(null);

      if (targetMode === "demo") {
        setAllRequests(fetchDemoRequests());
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
        const all = await fetchLiveRequests(activeBaseUrl);
        setAllRequests(all);
      } catch (err) {
        setConnectionError(
          err instanceof Error ? err.message : "Failed to load requests"
        );
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const init = async () => {
      const savedIds = readMyTicketIds();
      const savedMode = getSavedMode();
      const defaultUrl = getDefaultApiUrl();
      const envUrl = getEnvApiUrl();
      setApiUrl(defaultUrl);
      setMyTicketIds(savedIds);

      if (savedMode === "demo") {
        setMode("demo");
        await loadData("demo", defaultUrl);
        return;
      }

      if (savedMode === "cloud") {
        setMode("cloud");
        await loadData("cloud", defaultUrl);
        return;
      }

      if (savedMode === "live" && defaultUrl) {
        setMode("live");
        await loadData("live", defaultUrl);
        return;
      }

      const cloudProbe = await checkBackendHealth(CLOUD_API_BASE);
      if (cloudProbe.ok) {
        setMode("cloud");
        await loadData("cloud", defaultUrl);
        return;
      }

      if (envUrl || isLocalHostname()) {
        const liveProbe = await checkBackendHealth(defaultUrl);
        if (liveProbe.ok) {
          setMode("live");
          await loadData("live", defaultUrl);
          return;
        }
      }

      setMode("demo");
      await loadData("demo", defaultUrl);
    };

    void init();
  }, [loadData]);

  const refresh = useCallback(() => {
    void loadData(mode, apiUrl);
  }, [loadData, mode, apiUrl]);

  const createRequest = useCallback(
    async (payload: CreateMaintenancePayload) => {
      setIsSubmitting(true);
      try {
        const created =
          mode === "demo"
            ? createDemoRequest(payload)
            : await createLiveRequest(
                resolveApiBaseUrl(mode, apiUrl),
                payload
              );

        setAllRequests((prev) => [...prev, created]);
        setMyTicketIds(saveMyTicketId(created.request_id));
        showToast(
          "success",
          `Ticket #${created.request_id} submitted for ${created.location}`
        );
        return created;
      } finally {
        setIsSubmitting(false);
      }
    },
    [mode, apiUrl, showToast]
  );

  const updateStatus = useCallback(
    async (requestId: number, nextStatus: RequestStatus) => {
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

        showToast(
          "success",
          `Ticket #${requestId} updated to ${STATUS_META[nextStatus].label}`
        );
        return updated;
      } catch (err) {
        showToast(
          "error",
          err instanceof Error ? err.message : "Failed to update request status"
        );
        return null;
      } finally {
        setUpdatingId(null);
      }
    },
    [mode, apiUrl, showToast]
  );

  const applySettings = useCallback(
    async (nextMode: DataSourceMode, nextApiUrl: string) => {
      setMode(nextMode);
      setApiUrl(nextApiUrl);
      saveMode(nextMode);
      saveCustomApiUrl(nextApiUrl);
      await loadData(nextMode, nextApiUrl);
      const label =
        nextMode === "cloud"
          ? "Neon Cloud Postgres"
          : nextMode === "live"
            ? "Live Flask API"
            : "Interactive Demo";
      showToast("success", `Switched to ${label} mode`);
    },
    [loadData, showToast]
  );

  const resetDemoData = useCallback(() => {
    const seed = resetDemoStore();
    if (mode === "demo") {
      setAllRequests(seed);
    }
    showToast("success", "Demo maintenance tickets restored to default");
  }, [mode, showToast]);

  const countsByStatus = useMemo<Record<FilterStatus, number>>(() => {
    return {
      all: allRequests.length,
      open: allRequests.filter((r) => r.status === "open").length,
      in_progress: allRequests.filter((r) => r.status === "in_progress").length,
      resolved: allRequests.filter((r) => r.status === "resolved").length,
    };
  }, [allRequests]);

  return {
    mode,
    apiUrl,
    healthMessage,
    isBackendHealthy,
    allRequests,
    myTicketIds,
    countsByStatus,
    isLoading,
    isSubmitting,
    updatingId,
    connectionError,
    toast,
    dismissToast: () => setToast(null),
    refresh,
    createRequest,
    updateStatus,
    applySettings,
    resetDemoData,
  };
}
