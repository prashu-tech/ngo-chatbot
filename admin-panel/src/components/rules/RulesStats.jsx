const RulesStats = ({ stats, loading }) => {
  const statCards = [
    {
      title: "Total Rules",
      value: stats?.totalRules || 0,
      icon: "📏",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Active",
      value: stats?.activeRules || 0,
      icon: "✅",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Inactive",
      value: stats?.inactiveRules || 0,
      icon: "❌",
      iconBg: "bg-gray-100",
      iconColor: "text-gray-600",
    },
    {
      title: "Total Steps",
      value: stats?.totalSteps || 0,
      icon: "⚡",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 animate-pulse"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
      {statCards.map((card) => (
        <div
          key={card.title}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                {card.title}
              </p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">
                {card.value}
              </h3>
            </div>

            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${card.iconBg} ${card.iconColor}`}
            >
              {card.icon}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RulesStats;