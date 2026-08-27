const RuleCard = ({ rule, onEdit, onDelete, onToggleActive }) => {
  const stepCount = rule?.steps?.length || 0;
  const intentCount =
    rule?.steps?.filter((step) => step.type === "intent").length || 0;
  const actionCount =
    rule?.steps?.filter((step) => step.type === "action").length || 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Status Badge */}
          <div className="mb-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                rule?.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {rule?.isActive ? "Active" : "Inactive"}
            </span>
          </div>

          {/* Rule Name */}
          <h3 className="text-xl font-bold text-gray-900 break-words">
            {rule?.ruleName || "Untitled Rule"}
          </h3>

          {/* Description */}
          <p className="text-gray-600 mt-2 break-words">
            {rule?.description || "No description provided"}
          </p>

          {/* Info Row */}
          <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-gray-100 text-sm text-gray-500">
            <span>🧩 {stepCount} steps</span>
            <span>🙋 {intentCount} intents</span>
            <span>🤖 {actionCount} actions</span>
            {rule?.updatedAt && (
              <span>📅 {new Date(rule.updatedAt).toLocaleDateString()}</span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onEdit(rule)}
            className="w-10 h-10 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 transition-colors"
            title="Edit Rule"
          >
            ✏️
          </button>

          <button
            onClick={() => onToggleActive(rule)}
            className={`w-10 h-10 rounded-lg border transition-colors ${
              rule?.isActive
                ? "border-yellow-200 text-yellow-600 hover:bg-yellow-50"
                : "border-green-200 text-green-600 hover:bg-green-50"
            }`}
            title={rule?.isActive ? "Deactivate Rule" : "Activate Rule"}
          >
            {rule?.isActive ? "🚫" : "✅"}
          </button>

          <button
            onClick={() => onDelete(rule._id)}
            className="w-10 h-10 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
            title="Delete Rule"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
};

export default RuleCard;