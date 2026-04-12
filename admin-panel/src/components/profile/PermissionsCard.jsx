"use client";

const PermissionsCard = ({ user }) => {
  const isSuperAdmin = user?.role === 'super-admin';

  const permissions = [
    { key: 'canManageResponses', label: 'Manage Responses', icon: '💬' },
    { key: 'canTrainBot', label: 'Train Bot', icon: '🔄' },
    { key: 'canViewAnalytics', label: 'View Analytics', icon: '📊' },
    { key: 'canManageAdmins', label: 'Manage Admins', icon: '👥' },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Permissions</h3>
      
      {isSuperAdmin ? (
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <p className="text-purple-800 font-medium">⭐ You have full access as Super Admin</p>
          <p className="text-sm text-purple-600 mt-1">All features and permissions are enabled</p>
        </div>
      ) : (
        <div className="space-y-3">
          {permissions.map((perm) => {
            const hasPermission = user?.permissions?.[perm.key];
            return (
              <div
                key={perm.key}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  hasPermission ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-xl">{perm.icon}</span>
                  <span className={`font-medium ${hasPermission ? 'text-green-800' : 'text-gray-600'}`}>
                    {perm.label}
                  </span>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  hasPermission ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                }`}>
                  {hasPermission ? 'Granted' : 'Denied'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PermissionsCard;
