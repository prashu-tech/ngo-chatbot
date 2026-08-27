"use client";

export default function StatMini({ label, value, hint, loading = false }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">
        {label}
      </p>

      <p className="mt-2 break-words text-base font-semibold text-slate-900 sm:text-lg">
        {loading ? "Checking..." : value}
      </p>

      {hint ? <p className="mt-1 text-xs leading-5 text-slate-500">{hint}</p> : null}
    </div>
  );
}