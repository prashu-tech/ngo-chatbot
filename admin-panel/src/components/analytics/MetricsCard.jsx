"use client";

const MetricsCard = ({ title, value, icon, bgColor, change, loading }) => {
  const isPositive = change && change > 0;
  
  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${bgColor} rounded-full flex items-center justify-center`}>
          <span className="text-2xl">{icon}</span>
        </div>
        {change !== undefined && (
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '↑' : '↓'} {Math.abs(change)}%
          </span>
        )}
      </div>
      
      <h3 className="text-sm text-gray-600 mb-1">{title}</h3>
      <p className="text-3xl font-bold text-gray-900">
        {loading ? '...' : value}
      </p>
    </div>
  );
};

export default MetricsCard;
