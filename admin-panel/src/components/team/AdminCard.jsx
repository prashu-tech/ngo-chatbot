"use client";

const AdminCard = ({ admin, onEdit, onDelete, currentUser }) => {
  const isSuperAdmin = admin.role === 'super-admin';
  const isCurrentUser = currentUser?._id === admin._id;
  const canEdit = currentUser?.role === 'super-admin' && !isCurrentUser;

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow border border-gray-100">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {/* Avatar */}
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${isSuperAdmin ? 'bg-purple-100' : 'bg-blue-100'}`}>
            <span className="text-xl font-bold text-gray-700">
              {admin.firstName?.charAt(0)}{admin.lastName?.charAt(0)}
            </span>
          </div>
          
          {/* Name & Email */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <span>{admin.firstName} {admin.lastName}</span>
              {isCurrentUser && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">You</span>
              )}
            </h3>
            <p className="text-sm text-gray-600">{admin.email}</p>
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <div className="flex space-x-2">
            <button
              onClick={() => onEdit(admin)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(admin)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Role Badge */}
      <div className="mb-3">
        <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
          isSuperAdmin 
            ? 'bg-purple-100 text-purple-700' 
            : 'bg-blue-100 text-blue-700'
        }`}>
          {isSuperAdmin ? '⭐ Super Admin' : '👤 Admin'}
        </span>
      </div>

      {/* Permissions */}
      {!isSuperAdmin && admin.permissions && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2">Permissions:</p>
          <div className="flex flex-wrap gap-2">
            {admin.permissions.canManageResponses && (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                Manage Responses
              </span>
            )}
            {admin.permissions.canTrainBot && (
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                Train Bot
              </span>
            )}
            {admin.permissions.canViewAnalytics && (
              <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                View Analytics
              </span>
            )}
            {admin.permissions.canManageAdmins && (
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
                Manage Admins
              </span>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
        <span>Joined {new Date(admin.createdAt).toLocaleDateString()}</span>
        <span className={`px-2 py-1 rounded ${admin.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
          {admin.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
    </div>
  );
};

export default AdminCard;
