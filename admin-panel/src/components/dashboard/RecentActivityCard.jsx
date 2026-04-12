"use client";

const RecentActivityCard = () => {
  const activities = [
    {
      icon: '✅',
      iconBg: 'bg-green-100',
      title: 'Bot training completed successfully',
      time: '2 hours ago'
    },
    {
      icon: '➕',
      iconBg: 'bg-blue-100',
      title: 'New response added: "Fee Structure"',
      time: '5 hours ago'
    },
    {
      icon: '👤',
      iconBg: 'bg-purple-100',
      title: 'New admin added to team',
      time: '1 day ago'
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Recent Activity</h3>
      
      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={index} className="flex items-start space-x-3 pb-4 border-b border-gray-100 last:border-0">
            <div className={`w-10 h-10 ${activity.iconBg} rounded-full flex items-center justify-center flex-shrink-0`}>
              <span className="text-lg">{activity.icon}</span>
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-800 font-medium">{activity.title}</p>
              <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentActivityCard;
