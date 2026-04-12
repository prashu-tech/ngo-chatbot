"use client";

const TeamStats = ({ stats, loading }) => {
  const cards = [
    {
      title: 'Total Admins',
      value: stats?.totalAdmins || 0,
      icon: '👥',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Super Admins',
      value: stats?.superAdmins || 0,
      icon: '⭐',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Regular Admins',
      value: stats?.regularAdmins || 0,
      icon: '👤',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Active Today',
      value: stats?.activeToday || 0,
      icon: '✅',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card, index) => (
        <div key={index} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900">
                {loading ? '...' : card.value}
              </p>
            </div>
            <div className={`w-12 h-12 ${card.bgColor} rounded-full flex items-center justify-center`}>
              <span className="text-2xl">{card.icon}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default TeamStats;
