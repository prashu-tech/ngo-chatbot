import { MessageSquare, CheckCircle, XCircle, FolderOpen } from 'lucide-react';

const ResponsesStats = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-pulse">
            <div className="h-12 bg-gray-200 rounded mb-2"></div>
            <div className="h-6 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Responses',
      value: stats.totalResponses || 0,
      icon: MessageSquare,
      color: 'blue',
    },
    {
      label: 'Active',
      value: stats.activeResponses || 0,
      icon: CheckCircle,
      color: 'green',
    },
    {
      label: 'Inactive',
      value: stats.inactiveResponses || 0,
      icon: XCircle,
      color: 'gray',
    },
    {
      label: 'Categories',
      value: stats.totalCategories || 0,
      icon: FolderOpen,
      color: 'purple',
    },
  ];

  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    gray: 'bg-gray-100 text-gray-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-lg ${colorClasses[stat.color]}`}>
              <stat.icon size={24} />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</p>
          <p className="text-sm text-gray-600">{stat.label}</p>
        </div>
      ))}
    </div>
  );
};

export default ResponsesStats;
