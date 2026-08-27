"use client";

import ActionButton from "./ActionButton";

export default function SyncActionCard({
  title,
  description,
  buttonText,
  onClick,
  loading = false,
  summary,
  highlighted = false,
  disabled = false,
}) {
  const wrapperClass = highlighted
    ? "border border-blue-200 bg-blue-50/60"
    : "border border-slate-200 bg-white";

  return (
    <div className={`rounded-2xl p-4 shadow-sm ${wrapperClass}`}>
      <div className="flex h-full flex-col">
        <div>
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold text-slate-900">{title}</p>

            {highlighted ? (
              <span className="rounded-full bg-blue-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-blue-700">
                Recommended
              </span>
            ) : null}
          </div>

          <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
        </div>

        <div className="mt-4">
          <ActionButton
            onClick={onClick}
            loading={loading}
            disabled={disabled}
            variant={highlighted ? "secondary" : "primary"}
            fullWidth
          >
            {buttonText}
          </ActionButton>
        </div>

        <div className="mt-3 min-h-[44px] rounded-xl bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
          {summary?.message ? summary.message : "No sync run yet."}
        </div>
      </div>
    </div>
  );
}