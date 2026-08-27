import IntentCard from './IntentCard';
import { AlertCircle } from 'lucide-react';

const IntentList = ({ intents, loading, onEdit, onDelete, onToggleActive }) => {
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading training data...</p>
        </div>
      </div>
    );
  }

  if (intents.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-16 text-center">
        <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
          <AlertCircle className="text-gray-400" size={48} />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          No Intents Found
        </h3>
        <p className="text-gray-600 mb-6">
          Get started by creating your first training intent.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {intents.map((intent) => (
        <IntentCard
          key={intent._id}
          intent={intent}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
        />
      ))}
    </div>
  );
};

export default IntentList;
