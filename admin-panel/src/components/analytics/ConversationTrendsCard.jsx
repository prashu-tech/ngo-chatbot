"use client";

const ConversationTrendsCard = ({ trends, loading }) => {
  const maxValue = Math.max(...(trends?.map(t => t.count) || [1]));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">📈 Conversation Trends</h3>
      
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="animate-pulse flex items-center space-x-3">
              <div className="h-4 bg-gray-200 rounded w-16"></div>
              <div className="flex-1 h-8 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      ) : !Array.isArray(trends) || trends.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No trend data available</p>
      ) : (
        <div className="space-y-3">
          {trends.map((trend, index) => (
            <div key={index} className="flex items-center space-x-3">
              <span className="text-xs text-gray-600 w-16 flex-shrink-0">
                {trend.date}
              </span>
              <div className="flex-1">
                <div className="relative w-full bg-gray-200 rounded-full h-8 overflow-hidden">
                  <div
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all flex items-center justify-end pr-2"
                    style={{ width: `${(trend.count / maxValue) * 100}%` }}
                  >
                    <span className="text-xs font-semibold text-white">
                      {trend.count}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConversationTrendsCard;
