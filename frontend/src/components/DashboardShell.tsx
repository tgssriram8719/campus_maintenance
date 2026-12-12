"use client";

import { ReactNode, useState } from "react";
import { CheckCircle2, Info, Server, X } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { BackendSettingsModal } from "@/components/BackendSettingsModal";
import { CLOUD_API_BASE } from "@/lib/maintenanceApi";
import { useMaintenanceData } from "@/hooks/useMaintenanceData";

interface DashboardShellProps {
  data: ReturnType<typeof useMaintenanceData>;
  children: ReactNode;
}

export function DashboardShell({ data, children }: DashboardShellProps) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <AppHeader
        mode={data.mode}
        isBackendHealthy={data.isBackendHealthy}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {data.mode === "demo" ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30 px-4 py-3 text-xs text-indigo-950 dark:text-indigo-200">
            <div className="flex items-start sm:items-center gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 mt-0.5 sm:mt-0" />
              <p>
                Running in <strong>Interactive Demo Mode</strong> (persisted in your browser).
                Connect <strong>Neon Cloud</strong> or your <strong>Flask + MySQL</strong> API anytime.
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
        ) : data.connectionError ? (
          <div
            role="alert"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs text-rose-900 dark:text-rose-200"
          >
            <div className="flex items-start sm:items-center gap-2.5">
              <Server className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5 sm:mt-0" />
              <p>
                Could not reach{" "}
                <code className="font-mono font-semibold">
                  {data.mode === "cloud" ? CLOUD_API_BASE : data.apiUrl || "(unset)"}
                </code>
                : {data.connectionError}.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={data.refresh}
                className="rounded-lg border border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-50"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => void data.applySettings("demo", data.apiUrl)}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
              >
                Use Demo Mode
              </button>
            </div>
          </div>
        ) : null}

        {children}
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/40">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 sm:px-6 lg:px-8 py-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            Campus Maintenance Tracker ·{" "}
            {data.mode === "cloud"
              ? `Neon Cloud Postgres (${data.healthMessage})`
              : data.mode === "live"
                ? `Flask API (${data.healthMessage})`
                : "Interactive Demo Mode"}
          </span>
          <span className="font-mono text-[11px]">
            User Portal (/user) · Admin Dispatch (/admin)
          </span>
        </div>
      </footer>

      {isSettingsOpen && (
        <BackendSettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          mode={data.mode}
          apiUrl={data.apiUrl}
          onApplySettings={data.applySettings}
          onResetDemoData={data.resetDemoData}
        />
      )}

      {data.toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium shadow-lg transition-all ${
            data.toast.type === "success"
              ? "border-emerald-200 bg-white text-slate-900 dark:border-emerald-900 dark:bg-slate-900 dark:text-white"
              : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
          }`}
        >
          <CheckCircle2
            className={`h-4 w-4 shrink-0 ${
              data.toast.type === "success" ? "text-emerald-600" : "text-rose-600"
            }`}
            aria-hidden="true"
          />
          <span>{data.toast.text}</span>
          <button
            type="button"
            onClick={data.dismissToast}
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
