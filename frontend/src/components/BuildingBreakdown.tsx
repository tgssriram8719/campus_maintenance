"use client";

import { useMemo } from "react";
import { Building, X } from "lucide-react";
import { MaintenanceRequest } from "@/types/maintenance";

interface BuildingBreakdownProps {
  requests: MaintenanceRequest[];
  selectedBuilding: string | null;
  onSelectBuilding: (building: string | null) => void;
}

export function extractBuildingName(location: string): string {
  const part = location.split(",")[0]?.trim();
  return part || location.trim();
}

export function BuildingBreakdown({
  requests,
  selectedBuilding,
  onSelectBuilding,
}: BuildingBreakdownProps) {
  const buildings = useMemo(() => {
    const map = new Map<
      string,
      { name: string; total: number; open: number; inProgress: number; resolved: number }
    >();

    for (const req of requests) {
      const name = extractBuildingName(req.location);
      const entry = map.get(name) ?? {
        name,
        total: 0,
        open: 0,
        inProgress: 0,
        resolved: 0,
      };
      entry.total += 1;
      if (req.status === "open") entry.open += 1;
      else if (req.status === "in_progress") entry.inProgress += 1;
      else entry.resolved += 1;
      map.set(name, entry);
    }

    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [requests]);

  if (buildings.length === 0) return null;

  return (
    <section
      aria-labelledby="building-breakdown-heading"
      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Building className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <h2
            id="building-breakdown-heading"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            Workload by Campus Building
          </h2>
        </div>

        {selectedBuilding && (
          <button
            type="button"
            onClick={() => onSelectBuilding(null)}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
          >
            <span>Filtering: {selectedBuilding}</span>
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {buildings.map((b) => {
          const isSelected = selectedBuilding === b.name;
          const openPct = (b.open / b.total) * 100;
          const progressPct = (b.inProgress / b.total) * 100;
          const resolvedPct = (b.resolved / b.total) * 100;

          return (
            <button
              key={b.name}
              type="button"
              onClick={() => onSelectBuilding(isSelected ? null : b.name)}
              aria-pressed={isSelected}
              className={`rounded-xl border p-3 text-left transition ${
                isSelected
                  ? "border-indigo-600 bg-indigo-50/60 dark:border-indigo-400 dark:bg-indigo-950/30"
                  : "border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                  {b.name}
                </span>
                <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                  {b.total} {b.total === 1 ? "ticket" : "tickets"}
                </span>
              </div>

              <div className="mt-2 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                {openPct > 0 && (
                  <div
                    className="bg-amber-500"
                    style={{ width: `${openPct}%` }}
                  />
                )}
                {progressPct > 0 && (
                  <div
                    className="bg-sky-500"
                    style={{ width: `${progressPct}%` }}
                  />
                )}
                {resolvedPct > 0 && (
                  <div
                    className="bg-emerald-500"
                    style={{ width: `${resolvedPct}%` }}
                  />
                )}
              </div>

              <div className="mt-1.5 flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 tabular-nums">
                <span>{b.open} open</span>
                <span>{b.inProgress} active</span>
                <span>{b.resolved} done</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
