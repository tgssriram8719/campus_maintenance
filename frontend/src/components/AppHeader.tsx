"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Cloud,
  Database,
  LayoutGrid,
  Settings2,
  ShieldCheck,
  UserCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import { DataSourceMode } from "@/types/maintenance";

interface AppHeaderProps {
  mode: DataSourceMode;
  isBackendHealthy: boolean;
  onOpenSettings: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: LayoutGrid },
  { href: "/user", label: "User Dashboard", icon: UserCheck },
  { href: "/admin", label: "Admin Dashboard", icon: ShieldCheck },
] as const;

export function AppHeader({
  mode,
  isBackendHealthy,
  onOpenSettings,
}: AppHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-2.5 min-h-16">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs transition hover:bg-indigo-500"
          >
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="truncate text-base font-semibold tracking-tight text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                Campus Maintenance Tracker
              </Link>
            </div>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              Instant User Reporting &amp; Admin Dispatch
            </p>
          </div>
        </div>

        {/* Role Navigation Switcher */}
        <nav
          aria-label="Dashboard switcher"
          className="order-3 sm:order-2 flex w-full sm:w-auto items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-950/70 p-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  isActive
                    ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Connection Pill */}
        <div className="order-2 sm:order-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 shadow-2xs transition hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {mode === "demo" ? (
              <>
                <Database className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span className="hidden md:inline">Demo Mode</span>
              </>
            ) : mode === "cloud" && isBackendHealthy ? (
              <>
                <Cloud className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden md:inline">Live DB (Neon)</span>
              </>
            ) : isBackendHealthy ? (
              <>
                <Wifi className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden md:inline">Live Flask API</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5 text-rose-500" />
                <span className="hidden md:inline">DB Offline</span>
              </>
            )}
            <Settings2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
