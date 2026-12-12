"use client";

import {
  ALLOWED_STATUSES,
  MaintenanceRequest,
  RequestStatus,
  STATUS_META,
} from "@/types/maintenance";
import { StatusBadge } from "@/components/StatusBadge";
import {
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Wrench,
  X,
} from "lucide-react";

interface TicketDetailDrawerProps {
  request: MaintenanceRequest | null;
  onClose: () => void;
  allowStatusEdit: boolean;
  isUpdating?: boolean;
  onUpdateStatus?: (
    requestId: number,
    status: RequestStatus
  ) => Promise<MaintenanceRequest | null | void>;
}

const PROGRESS_STEPS: {
  status: RequestStatus;
  title: string;
  subtitle: string;
}[] = [
  {
    status: "open",
    title: "Issue Reported",
    subtitle: "Ticket logged in the campus maintenance queue.",
  },
  {
    status: "in_progress",
    title: "Technician Dispatched",
    subtitle: "Facilities crew is inspecting and repairing the issue.",
  },
  {
    status: "resolved",
    title: "Resolved & Verified",
    subtitle: "Repair completed and work order closed.",
  },
];

export function TicketDetailDrawer({
  request,
  onClose,
  allowStatusEdit,
  isUpdating = false,
  onUpdateStatus,
}: TicketDetailDrawerProps) {
  if (!request) return null;

  const currentPriority = STATUS_META[request.status].priority;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
              #{request.request_id}
            </span>
            <StatusBadge status={request.status} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket details"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Campus Location
            </p>
            <h2
              id="ticket-drawer-title"
              className="mt-1 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white"
            >
              <MapPin
                className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
                aria-hidden="true"
              />
              <span>{request.location}</span>
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Issue Description
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
              {request.description}
            </p>
          </div>

          {/* 3-Step Live Progress Stepper */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Resolution Progress
            </p>
            <ol className="mt-3 space-y-4">
              {PROGRESS_STEPS.map((step, index) => {
                const stepPriority = STATUS_META[step.status].priority;
                const isCompleted = currentPriority > stepPriority;
                const isCurrent = currentPriority === stepPriority;

                return (
                  <li key={step.status} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                        isCompleted || (isCurrent && step.status === "resolved")
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : isCurrent
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-400"
                      }`}
                    >
                      {isCompleted || (isCurrent && step.status === "resolved") ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : isCurrent ? (
                        <Clock3 className="h-4 w-4" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-medium ${
                          isCurrent || isCompleted
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {step.subtitle}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Admin Status Update Controls */}
          {allowStatusEdit && onUpdateStatus && (
            <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
                  <Wrench className="h-3.5 w-3.5" />
                  Admin Dispatch Action
                </p>
                {isUpdating && (
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                {ALLOWED_STATUSES.map((statusOption) => {
                  const meta = STATUS_META[statusOption];
                  const isCurrent = request.status === statusOption;

                  return (
                    <button
                      key={statusOption}
                      type="button"
                      disabled={isUpdating || isCurrent}
                      onClick={() => void onUpdateStatus(request.request_id, statusOption)}
                      className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition ${
                        isCurrent
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-400"
                      } disabled:cursor-default`}
                    >
                      {meta.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
