import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock3,
} from "lucide-react";
import { FilterStatus, MaintenanceRequest } from "@/types/maintenance";

interface KpiStripProps {
  requests: MaintenanceRequest[];
  activeFilter: FilterStatus;
  onSelectFilter: (filter: FilterStatus) => void;
}

export function KpiStrip({
  requests,
  activeFilter,
  onSelectFilter,
}: KpiStripProps) {
  const total = requests.length;
  const openCount = requests.filter((r) => r.status === "open").length;
  const inProgressCount = requests.filter(
    (r) => r.status === "in_progress"
  ).length;
  const resolvedCount = requests.filter((r) => r.status === "resolved").length;
  const resolutionRate = total > 0 ? Math.round((resolvedCount / total) * 100) : 0;

  const cards = [
    {
      id: "all" as FilterStatus,
      label: "Total Requests",
      value: total,
      sublabel: `${resolutionRate}% resolved overall`,
      icon: ClipboardList,
      accentClass:
        "text-slate-700 bg-slate-100 dark:text-slate-200 dark:bg-slate-800",
      activeRing: "ring-2 ring-indigo-600 dark:ring-indigo-400",
      showProgress: true,
    },
    {
      id: "open" as FilterStatus,
      label: "Open",
      value: openCount,
      sublabel: "Needs triage & dispatch",
      icon: AlertCircle,
      accentClass:
        "text-amber-700 bg-amber-100 dark:text-amber-300 dark:bg-amber-950/60",
      activeRing: "ring-2 ring-amber-500",
      showProgress: false,
    },
    {
      id: "in_progress" as FilterStatus,
      label: "In Progress",
      value: inProgressCount,
      sublabel: "Technicians assigned",
      icon: Clock3,
      accentClass:
        "text-sky-700 bg-sky-100 dark:text-sky-300 dark:bg-sky-950/60",
      activeRing: "ring-2 ring-sky-500",
      showProgress: false,
    },
    {
      id: "resolved" as FilterStatus,
      label: "Resolved",
      value: resolvedCount,
      sublabel: "Completed work orders",
      icon: CheckCircle2,
      accentClass:
        "text-emerald-700 bg-emerald-100 dark:text-emerald-300 dark:bg-emerald-950/60",
      activeRing: "ring-2 ring-emerald-500",
      showProgress: false,
    },
  ];

  return (
    <section
      aria-label="Maintenance summary metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const isActive = activeFilter === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectFilter(card.id)}
            aria-pressed={isActive}
            className={`group text-left rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs transition-all hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isActive ? card.activeRing : ""
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-1.5 text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <span
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${card.accentClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>

            {card.showProgress ? (
              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Completion rate</span>
                  <span className="font-medium tabular-nums text-slate-700 dark:text-slate-200">
                    {resolutionRate}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-500"
                    style={{ width: `${resolutionRate}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                {card.sublabel}
              </p>
            )}
          </button>
        );
      })}
    </section>
  );
}
