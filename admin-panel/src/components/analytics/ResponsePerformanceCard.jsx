"use client";

const ResponsePerformanceCard = ({ performance, loading }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">📊 Response Performance</h3>
      
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="flex justify-between mb-2">
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
              <div className="h-2 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Success Rate */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700">Success Rate</span>
              <span className="text-sm font-semibold text-green-600">
                {performance?.successRate || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-green-500 h-2 rounded-full transition-all"
                style={{ width: `${performance?.successRate || 0}%` }}
              ></div>
            </div>
          </div>

          {/* Average Response Time */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700">Avg Response Time</span>
              <span className="text-sm font-semibold text-blue-600">
                {performance?.avgResponseTime || 0}ms
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-500 h-2 rounded-full transition-all"
                style={{ width: `${Math.min((performance?.avgResponseTime || 0) / 10, 100)}%` }}
              ></div>
            </div>
          </div>

          {/* User Satisfaction */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700">User Satisfaction</span>
              <span className="text-sm font-semibold text-purple-600">
                {performance?.satisfaction || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-purple-500 h-2 rounded-full transition-all"
                style={{ width: `${performance?.satisfaction || 0}%` }}
              ></div>
            </div>
          </div>

          {/* Fallback Rate */}
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-gray-700">Fallback Rate</span>
              <span className="text-sm font-semibold text-orange-600">
                {performance?.fallbackRate || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-orange-500 h-2 rounded-full transition-all"
                style={{ width: `${performance?.fallbackRate || 0}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResponsePerformanceCard;
