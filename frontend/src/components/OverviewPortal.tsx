"use client";

import Link from "next/link";
import {
  ArrowRight,
  Columns3,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useMaintenanceData } from "@/hooks/useMaintenanceData";
import { DashboardShell } from "@/components/DashboardShell";
import { KpiStrip } from "@/components/KpiStrip";
import { StatusBadge } from "@/components/StatusBadge";
import { useState } from "react";
import { FilterStatus } from "@/types/maintenance";

export function OverviewPortal() {
  const data = useMaintenanceData();
  const [filter, setFilter] = useState<FilterStatus>("all");

  const recentRequests = [...data.allRequests]
    .filter((r) => filter === "all" || r.status === filter)
    .sort((a, b) => b.request_id - a.request_id)
    .slice(0, 6);

  return (
    <DashboardShell data={data}>
      {/* Role Selector Hero */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            No Login Required · Instant Role Access
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Choose Your Workspace
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Jump straight into the Student/Staff reporting portal or the Facilities Admin dispatch board.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* User Dashboard Card */}
          <Link
            href="/user"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                  <UserCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                  {data.countsByStatus.open + data.countsByStatus.in_progress} active
                </span>
              </div>

              <h3 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">
                User Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Report broken lights, plumbing, HVAC, or lab issues with one-tap location &amp; issue templates, and follow live 3-step repair progress.
              </p>

              <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Wrench className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Quick issue templates &amp; building presets</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                  <span>Filter &ldquo;My Reports&rdquo; vs All Campus tickets</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              <span>Open User Dashboard</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>

          {/* Admin Dashboard Card */}
          <Link
            href="/admin"
            className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-amber-50 dark:bg-amber-950/50 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300 tabular-nums">
                  {data.countsByStatus.open} awaiting triage
                </span>
              </div>

              <h3 className="mt-5 text-xl font-semibold text-slate-900 dark:text-white">
                Admin Dashboard
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Manage campus work orders using the drag-and-drop Kanban board, building workload analytics, and instant status dispatch controls.
              </p>

              <ul className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <Columns3 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Drag-and-drop Kanban + List triage views</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Click-to-filter building workload bars</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              <span>Open Admin Dashboard</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </Link>
        </div>
      </section>

      {/* Live Campus Snapshot */}
      <KpiStrip
        requests={data.allRequests}
        activeFilter={filter}
        onSelectFilter={setFilter}
      />

      {/* Recent Activity Preview */}
      <section className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Live Campus Feed
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click a KPI card above to filter, or open either dashboard for full controls.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/user"
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Report Issue
            </Link>
            <Link
              href="/admin"
              className="rounded-lg bg-slate-900 dark:bg-white px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 hover:opacity-90"
            >
              Manage Queue
            </Link>
          </div>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {recentRequests.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs text-slate-400">
              No maintenance tickets match this filter.
            </p>
          ) : (
            recentRequests.map((req) => (
              <div
                key={req.request_id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      #{req.request_id}
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {req.location}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 truncate">
                    {req.description}
                  </p>
                </div>
                <StatusBadge status={req.status} size="sm" />
              </div>
            ))
          )}
        </div>
      </section>
    </DashboardShell>
  );
}
