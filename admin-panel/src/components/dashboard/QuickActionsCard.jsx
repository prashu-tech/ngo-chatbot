"use client";
import { useRouter } from 'next/navigation';

const QuickActionsCard = () => {
  const router = useRouter();

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => router.push('/responses')}
          className="p-4 border-2 border-blue-200 rounded-lg hover:bg-blue-50 transition-colors text-left"
        >
          <p className="font-medium text-gray-900">➕ Add New Response</p>
          <p className="text-sm text-gray-600 mt-1">Create new chatbot answer</p>
        </button>

        <button
          onClick={() => router.push('/training')}
          className="p-4 border-2 border-green-200 rounded-lg hover:bg-green-50 transition-colors text-left"
        >
          <p className="font-medium text-gray-900">🔄 Train Bot</p>
          <p className="text-sm text-gray-600 mt-1">Update AI model</p>
        </button>

        <button
          onClick={() => router.push('/analytics')}
          className="p-4 border-2 border-purple-200 rounded-lg hover:bg-purple-50 transition-colors text-left"
        >
          <p className="font-medium text-gray-900">📊 View Analytics</p>
          <p className="text-sm text-gray-600 mt-1">See detailed reports</p>
        </button>
      </div>
    </div>
  );
};

export default QuickActionsCard;
