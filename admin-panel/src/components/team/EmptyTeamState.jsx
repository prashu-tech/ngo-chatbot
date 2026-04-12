"use client";

const EmptyTeamState = ({ onAddNew }) => {
  return (
    <div className="bg-white rounded-lg shadow p-12 text-center">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-5xl">👥</span>
      </div>
      <h3 className="text-xl font-semibold text-gray-900 mb-2">No Team Members Yet</h3>
      <p className="text-gray-600 mb-6">
        Add your first admin to start managing your team
      </p>
      <button
        onClick={onAddNew}
        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        Add First Admin
      </button>
    </div>
  );
};

export default EmptyTeamState;
