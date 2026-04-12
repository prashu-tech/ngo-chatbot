"use client";

const ProfileCard = ({ user }) => {
  const isSuperAdmin = user?.role === 'super-admin';

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center space-x-6">
        {/* Avatar */}
        <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold ${
          isSuperAdmin ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'
        }`}>
          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
        </div>

        {/* User Info */}
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-gray-900">
            {user?.firstName} {user?.lastName}
          </h3>
          <p className="text-gray-600 mt-1">{user?.email}</p>
          
          {/* Role Badge */}
          <div className="mt-3">
            <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
              isSuperAdmin 
                ? 'bg-purple-100 text-purple-700' 
                : 'bg-blue-100 text-blue-700'
            }`}>
              {isSuperAdmin ? '⭐ Super Admin' : '👤 Admin'}
            </span>
          </div>
        </div>
      </div>

      {/* Account Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-sm text-gray-600">Member Since</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">
            {new Date(user?.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
          </p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-600">Account Status</p>
          <p className="text-lg font-semibold text-green-600 mt-1">Active</p>
        </div>
        <div className="text-center">
          <p className="text-sm text-gray-600">Last Login</p>
          <p className="text-lg font-semibold text-gray-900 mt-1">Today</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
