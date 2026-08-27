"use client";

import ActionButton from "./ActionButton";

const statusMap = {
  "in-progress": {
    label: "Training in progress",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  running: {
    label: "Training in progress",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  completed: {
    label: "Last run completed",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  failed: {
    label: "Last run failed",
    className: "border-red-200 bg-red-50 text-red-700",
  },
  default: {
    label: "No active run",
    className: "border-slate-200 bg-slate-100 text-slate-700",
  },
};

function getStatusMeta(status) {
  return statusMap[status] || statusMap.default;
}

export default function TrainingPageHeader({
  onRefresh,
  onStartTraining,
  pageLoading = false,
  actionLoading = false,
  canStartTraining = true,
  success = "",
  error = "",
  latestStatus = "",
}) {
  const statusMeta = getStatusMeta(latestStatus);
  const isTrainingActive =
    latestStatus === "in-progress" || latestStatus === "running";

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-slate-50 px-6 py-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                Training management
              </p>

              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
              >
                {statusMeta.label}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Rasa training control center
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Sync chatbot content into Rasa files, start a training run, and
              monitor model generation from one clean admin workspace.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <ActionButton
              variant="ghost"
              onClick={onRefresh}
              loading={pageLoading}
              disabled={actionLoading}
              className="min-w-[130px]"
            >
              Refresh data
            </ActionButton>

            <ActionButton
              variant="secondary"
              onClick={onStartTraining}
              loading={actionLoading}
              disabled={!canStartTraining || isTrainingActive || pageLoading}
              className="min-w-[150px]"
            >
              {isTrainingActive ? "Training running" : "Start training"}
            </ActionButton>
          </div>
        </div>
      </div>

      <div className="px-6 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2 text-xs font-medium text-slate-500">
            <span className="rounded-full bg-slate-100 px-3 py-1">
              Sync files before training
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">
              Polling runs every 5 seconds while active
            </span>
            {!canStartTraining ? (
              <span className="rounded-full bg-red-50 px-3 py-1 text-red-700">
                Rasa must be installed before training can start
              </span>
            ) : null}
          </div>

          {(pageLoading || actionLoading) && !success && !error ? (
            <p className="text-sm font-medium text-slate-500">
              {actionLoading ? "Processing request..." : "Loading dashboard..."}
            </p>
          ) : null}
        </div>

        {success ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {success}
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}
      </div>
    </section>
  );
}