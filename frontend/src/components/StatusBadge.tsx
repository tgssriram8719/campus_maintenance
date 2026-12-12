import { CheckCircle2, Clock3, AlertCircle } from "lucide-react";
import { RequestStatus, STATUS_META } from "@/types/maintenance";

interface StatusBadgeProps {
  status: RequestStatus;
  size?: "sm" | "md";
}

const STATUS_ICONS = {
  open: AlertCircle,
  in_progress: Clock3,
  resolved: CheckCircle2,
} as const;

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  const Icon = STATUS_ICONS[status];
  const sizeClasses =
    size === "sm" ? "px-2 py-0.5 text-[11px] gap-1" : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full whitespace-nowrap ${sizeClasses} ${meta.badgeClass}`}
    >
      <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
