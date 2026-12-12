import {
  ALLOWED_STATUSES,
  CreateMaintenancePayload,
  DESCRIPTION_MAX_LENGTH,
  LOCATION_MAX_LENGTH,
  RequestStatus,
} from "@/types/maintenance";

export function validateMaintenanceInput(
  payload: Partial<CreateMaintenancePayload> | null | undefined
): string | null {
  if (!payload || typeof payload !== "object") {
    return "Invalid JSON data";
  }

  const location = payload.location;
  const description = payload.description;

  if (typeof location !== "string" || !location.trim()) {
    return "Location is required and must be text";
  }

  if (typeof description !== "string" || !description.trim()) {
    return "Description is required and must be text";
  }

  if (location.trim().length > LOCATION_MAX_LENGTH) {
    return `Location cannot exceed ${LOCATION_MAX_LENGTH} characters`;
  }

  if (description.trim().length > DESCRIPTION_MAX_LENGTH) {
    return `Description cannot exceed ${DESCRIPTION_MAX_LENGTH} characters`;
  }

  return null;
}

export function validateStatusValue(status: unknown): status is RequestStatus {
  return (
    typeof status === "string" &&
    (ALLOWED_STATUSES as readonly string[]).includes(status)
  );
}
