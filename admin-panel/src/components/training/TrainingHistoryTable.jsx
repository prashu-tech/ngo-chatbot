"use client";

import SectionCard from "./SectionCard";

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

export default function TrainingHistoryTable({ history = [] }) {
  return (
    <SectionCard
      title="Training history"
      subtitle="Past runs, durations, outcomes, and failure messages."
    >
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="px-3 py-3 font-medium">Version</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Triggered by</th>
              <th className="px-3 py-3 font-medium">Started</th>
              <th className="px-3 py-3 font-medium">Completed</th>
              <th className="px-3 py-3 font-medium">Duration</th>
              <th className="px-3 py-3 font-medium">Message</th>
            </tr>
          </thead>

          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-slate-500">
                  No training history found.
                </td>
              </tr>
            ) : (
              history.map((item) => (
                <tr key={item._id} className="border-b border-slate-100 align-top">
                  <td className="px-3 py-4 font-medium text-slate-900">{item.version || "-"}</td>
                  <td className="px-3 py-4">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusClass(
                        item.status
                      )}`}
                    >
                      {item.status || "unknown"}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-slate-700">
                    {item.triggeredBy?.email || item.triggeredBy?.name || "-"}
                  </td>
                  <td className="px-3 py-4 text-slate-700">{formatDateTime(item.startedAt)}</td>
                  <td className="px-3 py-4 text-slate-700">{formatDateTime(item.completedAt)}</td>
                  <td className="px-3 py-4 text-slate-700">
                    {getDuration(item.startedAt, item.completedAt)}
                  </td>
                  <td className="max-w-md px-3 py-4 text-slate-600">
                    <div className="line-clamp-3">{item.error || item.logs || "-"}</div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}