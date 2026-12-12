export type RequestStatus = "open" | "in_progress" | "resolved";

export type FilterStatus = "all" | RequestStatus;

export type DataSourceMode = "cloud" | "live" | "demo";

export type ViewMode = "list" | "board";

export type SortOrder = "newest" | "oldest" | "priority";

export interface MaintenanceRequest {
  request_id: number;
  location: string;
  description: string;
  status: RequestStatus;
}

export interface CreateMaintenancePayload {
  location: string;
  description: string;
}

export interface HealthCheckResult {
  ok: boolean;
  message: string;
}

export const LOCATION_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 255;

export const ALLOWED_STATUSES: readonly RequestStatus[] = [
  "open",
  "in_progress",
  "resolved",
];

export interface StatusMeta {
  value: RequestStatus;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
  priority: number;
}

export const STATUS_META: Record<RequestStatus, StatusMeta> = {
  open: {
    value: "open",
    label: "Open",
    shortLabel: "Open",
    description: "Awaiting technician assignment",
    badgeClass:
      "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-400/25",
    dotClass: "bg-amber-500",
    priority: 1,
  },
  in_progress: {
    value: "in_progress",
    label: "In Progress",
    shortLabel: "In Progress",
    description: "Actively being serviced",
    badgeClass:
      "bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-600/20 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-400/25",
    dotClass: "bg-sky-500",
    priority: 2,
  },
  resolved: {
    value: "resolved",
    label: "Resolved",
    shortLabel: "Resolved",
    description: "Work completed and verified",
    badgeClass:
      "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-400/25",
    dotClass: "bg-emerald-500",
    priority: 3,
  },
};
