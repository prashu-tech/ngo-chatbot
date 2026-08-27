import RuleCard from "./RuleCard";

const RuleList = ({
  rules,
  loading,
  onEdit,
  onDelete,
  onToggleActive,
  onCreateRule,
}) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 animate-pulse"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="h-6 w-24 bg-gray-200 rounded-full mb-4"></div>
                <div className="h-7 w-56 bg-gray-200 rounded mb-3"></div>
                <div className="h-4 w-full bg-gray-200 rounded mb-2"></div>
                <div className="h-4 w-4/5 bg-gray-200 rounded mb-4"></div>
                <div className="pt-4 border-t border-gray-100 flex gap-4">
                  <div className="h-4 w-24 bg-gray-200 rounded"></div>
                  <div className="h-4 w-20 bg-gray-200 rounded"></div>
                  <div className="h-4 w-28 bg-gray-200 rounded"></div>
                </div>
              </div>

              <div className="flex gap-2">
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!rules || rules.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
        <div className="text-5xl mb-4">📏</div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          No rules found
        </h3>
        <p className="text-gray-600 mb-6">
          Start by creating your first chatbot rule to manage conditions and actions.
        </p>
        <button
          onClick={onCreateRule}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl transition-colors"
        >
          <span className="text-xl leading-none">+</span>
          <span>Create First Rule</span>
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      {rules.map((rule) => (
        <RuleCard
          key={rule._id}
          rule={rule}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
        />
      ))}
    </div>
  );
};

export default RuleList;