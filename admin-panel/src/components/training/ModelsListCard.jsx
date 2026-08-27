"use client";

import SectionCard from "./SectionCard";

export default function ModelsListCard({ models = [], loading = false }) {
  return (
    <SectionCard
      title="Available models"
      subtitle="Recently generated model files."
    >
      <div className="max-h-[490px] min-h-0 overflow-y-auto pr-1 space-y-3">
        {loading ? (
          <>
            <div className="h-20 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            <div className="h-20 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
            <div className="h-20 rounded-2xl border border-slate-200 bg-slate-50 animate-pulse" />
          </>
        ) : models.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
            No trained model files found.
          </div>
        ) : (
          models.map((model) => (
            <div
              key={model.name || model.path}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="font-medium text-slate-900">{model.name || "-"}</p>
              <p className="mt-1 break-all text-sm leading-6 text-slate-500">
                {model.path || "-"}
              </p>
            </div>
          ))
        )}
      </div>
    </SectionCard>
  );
}