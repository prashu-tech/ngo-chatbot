"use client";

import SectionCard from "./SectionCard";
import StatMini from "./StatMini";

const statusColors = {
  "in-progress": "bg-amber-100 text-amber-700 border-amber-200",
  running: "bg-amber-100 text-amber-700 border-amber-200",
  completed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  failed: "bg-red-100 text-red-700 border-red-200",
  default: "bg-slate-100 text-slate-700 border-slate-200",
};

function getStatusClass(status) {
  return statusColors[status] || statusColors.default;
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-IN");
}

function getDuration(startedAt, completedAt) {
  if (!startedAt || !completedAt) return "-";
  const start = new Date(startedAt).getTime();
  const end = new Date(completedAt).getTime();
  if (!start || !end || end < start) return "-";

  const totalSec = Math.floor((end - start) / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min}m ${sec}s` : `${sec}s`;
}

export default function LatestTrainingCard({ training, loading = false }) {
  const status = training?.status || "unknown";
  const logs = training?.logs || training?.error || "-";

  return (
    <SectionCard
      title="Latest training"
      subtitle="Current or most recent training run."
      right={
        <span
          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClass(
            status
          )}`}
        >
          {status}
        </span>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <StatMini label="Version" value={training?.version || "-"} loading={loading} />
        <StatMini
          label="Triggered by"
          value={training?.triggeredBy?.email || training?.triggeredBy?.name || "-"}
          loading={loading}
        />
        <StatMini
          label="Started at"
          value={formatDateTime(training?.startedAt)}
          loading={loading}
        />
        <StatMini
          label="Completed at"
          value={formatDateTime(training?.completedAt)}
          loading={loading}
        />
        <StatMini
          label="Duration"
          value={getDuration(training?.startedAt, training?.completedAt)}
          loading={loading}
        />
        <StatMini
          label="Model path"
          value={training?.modelPath || "-"}
          loading={loading}
        />
      </div>

    </SectionCard>
  );
}