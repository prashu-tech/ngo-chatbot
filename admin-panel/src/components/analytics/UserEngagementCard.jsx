"use client";

const UserEngagementCard = ({ engagement, loading }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">👥 User Engagement</h3>
      
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
              <div className="h-6 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg">
            <span className="text-sm text-gray-700">Total Users</span>
            <span className="text-xl font-bold text-blue-600">
              {engagement?.totalUsers || 0}
            </span>
          </div>

          <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
            <span className="text-sm text-gray-700">Active Users (Today)</span>
            <span className="text-xl font-bold text-green-600">
              {engagement?.activeUsers || 0}
            </span>
          </div>

          <div className="flex justify-between items-center p-4 bg-purple-50 rounded-lg">
            <span className="text-sm text-gray-700">Avg Session Duration</span>
            <span className="text-xl font-bold text-purple-600">
              {engagement?.avgSessionDuration || 0}m
            </span>
          </div>

          <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg">
            <span className="text-sm text-gray-700">Return Rate</span>
            <span className="text-xl font-bold text-orange-600">
              {engagement?.returnRate || 0}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserEngagementCard;
