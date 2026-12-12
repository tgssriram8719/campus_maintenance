"use client";

import { FormEvent, useState } from "react";
import { MapPin, Plus, Sparkles, AlertTriangle } from "lucide-react";
import {
  CreateMaintenancePayload,
  DESCRIPTION_MAX_LENGTH,
  LOCATION_MAX_LENGTH,
  MaintenanceRequest,
} from "@/types/maintenance";
import { validateRequestInput } from "@/lib/maintenanceApi";

interface CreateRequestFormProps {
  onSubmit: (
    payload: CreateMaintenancePayload
  ) => Promise<MaintenanceRequest | void>;
  isSubmitting: boolean;
  title?: string;
  subtitle?: string;
}

const LOCATION_PRESETS = [
  "Library, 2nd Floor",
  "Science Block, Lab",
  "Hostel A, Wing",
  "Main Auditorium",
  "Engineering Annex",
  "Admin Office",
];

const ISSUE_TEMPLATES = [
  {
    label: "Lighting / Power",
    template: "Flickering or non-working ceiling lights / power outlet",
  },
  {
    label: "Water / Plumbing",
    template: "Water leakage or blocked sink / dispenser valve issue",
  },
  {
    label: "HVAC / Cooling",
    template: "Air conditioning not cooling or thermostat unresponsive",
  },
  {
    label: "Projector / Lab",
    template: "Projector display / lab equipment connection fault",
  },
];

export function CreateRequestForm({
  onSubmit,
  isSubmitting,
  title = "Report a Campus Issue",
  subtitle = "Pick a location and issue type or type your own details.",
}: CreateRequestFormProps) {
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateRequestInput({ location, description });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    try {
      await onSubmit({
        location: location.trim(),
        description: description.trim(),
      });
      setLocation("");
      setDescription("");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to submit maintenance request"
      );
    }
  };

  return (
    <section
      aria-labelledby="create-request-heading"
      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          New Work Order
        </span>
        <h2
          id="create-request-heading"
          className="mt-2 text-lg font-semibold tracking-tight text-slate-900 dark:text-white"
        >
          {title}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="location-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Location
            </label>
            <span
              className={`text-xs tabular-nums ${
                location.length > LOCATION_MAX_LENGTH
                  ? "text-rose-600 font-medium"
                  : "text-slate-400"
              }`}
            >
              {location.length}/{LOCATION_MAX_LENGTH}
            </span>
          </div>
          <div className="relative mt-1.5">
            <MapPin
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="location-input"
              type="text"
              value={location}
              maxLength={LOCATION_MAX_LENGTH}
              onChange={(e) => {
                setLocation(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. Library, 2nd floor"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 pl-9 pr-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {LOCATION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setLocation(preset);
                  if (formError) setFormError(null);
                }}
                className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                  location === preset
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-950/50 dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="description-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Issue Description
            </label>
            <span
              className={`text-xs tabular-nums ${
                description.length > DESCRIPTION_MAX_LENGTH
                  ? "text-rose-600 font-medium"
                  : "text-slate-400"
              }`}
            >
              {description.length}/{DESCRIPTION_MAX_LENGTH}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {ISSUE_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() => {
                  setDescription(tpl.template);
                  if (formError) setFormError(null);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 transition hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
              >
                + {tpl.label}
              </button>
            ))}
          </div>

          <textarea
            id="description-input"
            rows={4}
            value={description}
            maxLength={DESCRIPTION_MAX_LENGTH}
            onChange={(e) => {
              setDescription(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Describe what needs repair, exact room/landmark, and urgency..."
            className="mt-2 w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        {formError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-3 py-2.5 text-xs text-rose-700 dark:text-rose-300"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>
            {isSubmitting ? "Submitting Ticket..." : "Submit Maintenance Request"}
          </span>
        </button>
      </form>
    </section>
  );
}
