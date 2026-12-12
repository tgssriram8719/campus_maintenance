import {
  ALLOWED_STATUSES,
  CreateMaintenancePayload,
  DESCRIPTION_MAX_LENGTH,
  HealthCheckResult,
  LOCATION_MAX_LENGTH,
  MaintenanceRequest,
  RequestStatus,
} from "@/types/maintenance";

const DEMO_STORAGE_KEY = "campus_maintenance_demo_requests_v1";
const API_URL_STORAGE_KEY = "campus_maintenance_api_url";
const MODE_STORAGE_KEY = "campus_maintenance_mode";

export const DEMO_SEED_REQUESTS: MaintenanceRequest[] = [
  {
    request_id: 1,
    location: "Library, 2nd Floor",
    description: "Flickering overhead LED panel near the quiet study carrels",
    status: "open",
  },
  {
    request_id: 2,
    location: "Science Block, Lab 304",
    description: "Fume hood exhaust fan making loud vibration noise during operation",
    status: "in_progress",
  },
  {
    request_id: 3,
    location: "Hostel A, North Wing",
    description: "Hot water dispenser valve leaking near ground floor corridor",
    status: "open",
  },
  {
    request_id: 4,
    location: "Main Auditorium",
    description: "HVAC thermostat unresponsive on stage-left control panel",
    status: "resolved",
  },
  {
    request_id: 5,
    location: "Engineering Annex, Room 112",
    description: "Projector HDMI wall port loose and intermittently losing signal",
    status: "in_progress",
  },
  {
    request_id: 6,
    location: "Admin Building, Reception",
    description: "Automatic glass entrance door sensor sticking in open position",
    status: "resolved",
  },
];

export function normalizeBaseUrl(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function getEnvApiUrl(): string {
  return normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL ?? "");
}

export function isLocalHostname(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

export function getDefaultApiUrl(): string {
  if (typeof window !== "undefined") {
    const saved = window.localStorage.getItem(API_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      return normalizeBaseUrl(saved);
    }
  }
  const envUrl = getEnvApiUrl();
  if (envUrl) return envUrl;
  if (isLocalHostname()) return "http://127.0.0.1:5000";
  return "";
}

export function saveCustomApiUrl(url: string): void {
  if (typeof window === "undefined") return;
  const normalized = normalizeBaseUrl(url);
  if (normalized) {
    window.localStorage.setItem(API_URL_STORAGE_KEY, normalized);
  } else {
    window.localStorage.removeItem(API_URL_STORAGE_KEY);
  }
}

export function getSavedMode(): "live" | "demo" | null {
  if (typeof window === "undefined") return null;
  const mode = window.localStorage.getItem(MODE_STORAGE_KEY);
  return mode === "live" || mode === "demo" ? mode : null;
}

export function saveMode(mode: "live" | "demo"): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MODE_STORAGE_KEY, mode);
}

export function validateRequestInput(
  payload: CreateMaintenancePayload
): string | null {
  const location = payload.location.trim();
  const description = payload.description.trim();

  if (!location) {
    return "Location is required and must be text";
  }
  if (!description) {
    return "Description is required and must be text";
  }
  if (location.length > LOCATION_MAX_LENGTH) {
    return `Location cannot exceed ${LOCATION_MAX_LENGTH} characters`;
  }
  if (description.length > DESCRIPTION_MAX_LENGTH) {
    return `Description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters`;
  }
  return null;
}

async function parseJsonResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorMessage =
      body && typeof body === "object" && "error" in body
        ? String(body.error)
        : `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return body as T;
}

export async function checkBackendHealth(
  baseUrl: string
): Promise<HealthCheckResult> {
  const normalized = normalizeBaseUrl(baseUrl);
  if (!normalized) {
    return { ok: false, message: "No backend URL configured" };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const response = await fetch(`${normalized}/health`, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    const data = await parseJsonResponse<{ message?: string }>(response);
    return {
      ok: true,
      message: data?.message ?? "MySQL connected successfully",
    };
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Connection timed out after 4.5s"
        : err instanceof Error
          ? err.message
          : "Unable to reach Flask API";
    return { ok: false, message };
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchLiveRequests(
  baseUrl: string,
  status?: RequestStatus
): Promise<MaintenanceRequest[]> {
  const normalized = normalizeBaseUrl(baseUrl);
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const response = await fetch(`${normalized}/requests${query}`, {
    method: "GET",
    cache: "no-store",
  });
  return parseJsonResponse<MaintenanceRequest[]>(response);
}

export async function createLiveRequest(
  baseUrl: string,
  payload: CreateMaintenancePayload
): Promise<MaintenanceRequest> {
  const validationError = validateRequestInput(payload);
  if (validationError) {
    throw new Error(validationError);
  }

  const normalized = normalizeBaseUrl(baseUrl);
  const response = await fetch(`${normalized}/requests`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      location: payload.location.trim(),
      description: payload.description.trim(),
    }),
  });
  return parseJsonResponse<MaintenanceRequest>(response);
}

export async function updateLiveRequestStatus(
  baseUrl: string,
  requestId: number,
  status: RequestStatus
): Promise<MaintenanceRequest> {
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new Error("Invalid status. Use open, in_progress or resolved");
  }

  const normalized = normalizeBaseUrl(baseUrl);
  const response = await fetch(
    `${normalized}/requests/${requestId}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }
  );
  return parseJsonResponse<MaintenanceRequest>(response);
}

// --- Demo Mode (localStorage) adapter ---

function readDemoStore(): MaintenanceRequest[] {
  if (typeof window === "undefined") return [...DEMO_SEED_REQUESTS];
  const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(
      DEMO_STORAGE_KEY,
      JSON.stringify(DEMO_SEED_REQUESTS)
    );
    return [...DEMO_SEED_REQUESTS];
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as MaintenanceRequest[];
    }
  } catch {
    // Fall back to seed data if storage is corrupted
  }
  window.localStorage.setItem(
    DEMO_STORAGE_KEY,
    JSON.stringify(DEMO_SEED_REQUESTS)
  );
  return [...DEMO_SEED_REQUESTS];
}

function writeDemoStore(items: MaintenanceRequest[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
}

export function fetchDemoRequests(
  status?: RequestStatus
): MaintenanceRequest[] {
  const items = readDemoStore().sort((a, b) => a.request_id - b.request_id);
  if (!status) return items;
  return items.filter((item) => item.status === status);
}

export function createDemoRequest(
  payload: CreateMaintenancePayload
): MaintenanceRequest {
  const validationError = validateRequestInput(payload);
  if (validationError) {
    throw new Error(validationError);
  }

  const items = readDemoStore();
  const nextId =
    items.reduce((max, item) => Math.max(max, item.request_id), 0) + 1;

  const created: MaintenanceRequest = {
    request_id: nextId,
    location: payload.location.trim(),
    description: payload.description.trim(),
    status: "open",
  };

  writeDemoStore([...items, created]);
  return created;
}

export function updateDemoRequestStatus(
  requestId: number,
  status: RequestStatus
): MaintenanceRequest {
  if (!ALLOWED_STATUSES.includes(status)) {
    throw new Error("Invalid status. Use open, in_progress or resolved");
  }

  const items = readDemoStore();
  const index = items.findIndex((item) => item.request_id === requestId);
  if (index === -1) {
    throw new Error("Maintenance request not found");
  }

  const updated: MaintenanceRequest = {
    ...items[index],
    status,
  };
  const nextItems = [...items];
  nextItems[index] = updated;
  writeDemoStore(nextItems);
  return updated;
}

export function resetDemoStore(): MaintenanceRequest[] {
  writeDemoStore(DEMO_SEED_REQUESTS);
  return [...DEMO_SEED_REQUESTS];
}
