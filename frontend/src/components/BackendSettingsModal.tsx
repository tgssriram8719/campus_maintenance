"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Cloud,
  Database,
  Globe,
  RotateCcw,
  Server,
  X,
  XCircle,
} from "lucide-react";
import { DataSourceMode, HealthCheckResult } from "@/types/maintenance";
import {
  CLOUD_API_BASE,
  checkBackendHealth,
  normalizeBaseUrl,
} from "@/lib/maintenanceApi";

interface BackendSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: DataSourceMode;
  apiUrl: string;
  onApplySettings: (nextMode: DataSourceMode, nextApiUrl: string) => Promise<void>;
  onResetDemoData: () => void;
}

export function BackendSettingsModal({
  isOpen,
  onClose,
  mode,
  apiUrl,
  onApplySettings,
  onResetDemoData,
}: BackendSettingsModalProps) {
  const [draftMode, setDraftMode] = useState<DataSourceMode>(mode);
  const [draftUrl, setDraftUrl] = useState(apiUrl || "http://127.0.0.1:5000");
  const [testResult, setTestResult] = useState<HealthCheckResult | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleTest = async (targetUrl: string) => {
    setIsTesting(true);
    setTestResult(null);
    const result = await checkBackendHealth(targetUrl);
    setTestResult(result);
    setIsTesting(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    await onApplySettings(draftMode, normalizeBaseUrl(draftUrl));
    setIsSaving(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backend-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
              <Server className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="backend-settings-title"
                className="text-base font-semibold text-slate-900 dark:text-white"
              >
                Database & Backend Connection
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose Neon Cloud Postgres, local/custom Flask + MySQL, or Demo Mode
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close backend settings"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Mode Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => {
                setDraftMode("cloud");
                setTestResult(null);
              }}
              className={`rounded-xl border p-3.5 text-left transition ${
                draftMode === "cloud"
                  ? "border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Cloud className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                <span>Neon Cloud</span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Built-in <code className="font-mono">/api</code> connected to Neon Postgres.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setDraftMode("live");
                setTestResult(null);
              }}
              className={`rounded-xl border p-3.5 text-left transition ${
                draftMode === "live"
                  ? "border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Globe className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>Flask API</span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Connects to local or hosted Flask + MySQL server.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setDraftMode("demo");
                setTestResult(null);
              }}
              className={`rounded-xl border p-3.5 text-left transition ${
                draftMode === "demo"
                  ? "border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/40"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Database className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>Demo Mode</span>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Sample &amp; new tickets saved locally in your browser.
              </p>
            </button>
          </div>

          {draftMode === "cloud" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5">
                <div>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Vercel Serverless API + Neon Postgres
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Uses <code className="font-mono">/api/health</code> and{" "}
                    <code className="font-mono">/api/requests</code> backed by{" "}
                    <code className="font-mono">DATABASE_URL</code>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleTest(CLOUD_API_BASE)}
                  disabled={isTesting}
                  className="shrink-0 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
                >
                  {isTesting ? "Testing..." : "Test /api/health"}
                </button>
              </div>
            </div>
          )}

          {draftMode === "live" && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="api-base-url"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Flask API Base URL
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="api-base-url"
                    type="url"
                    value={draftUrl}
                    onChange={(e) => {
                      setDraftUrl(e.target.value);
                      setTestResult(null);
                    }}
                    placeholder="http://127.0.0.1:5000"
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => void handleTest(draftUrl)}
                    disabled={isTesting}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
                  >
                    {isTesting ? "Testing..." : "Test /health"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {draftMode === "demo" && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3.5">
              <div>
                <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                  Reset Sample Tickets
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Restore the 6 default campus maintenance seed records.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          )}

          {testResult && (
            <div
              className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                testResult.ok
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {isSaving ? "Applying..." : "Apply Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
