import { Edit, Trash2, Power, PowerOff, MessageSquare } from 'lucide-react';

const IntentCard = ({ intent, onEdit, onDelete, onToggleActive }) => {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border-l-4 hover:shadow-md transition-shadow ${
        intent.isActive ? 'border-green-500' : 'border-gray-400'
      }`}
    >
      <div className="p-6">
        <div className="flex justify-between items-start">
          {/* Left Side - Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
              <div className={`p-2 rounded-lg ${
                intent.isActive ? 'bg-green-100' : 'bg-gray-100'
              }`}>
                <MessageSquare 
                  className={intent.isActive ? 'text-green-600' : 'text-gray-600'} 
                  size={20} 
                />
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {intent.intentName}
                </h3>
                <span
                  className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${
                    intent.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {intent.isActive ? '● Active' : '○ Inactive'}
                </span>
              </div>
            </div>

            {/* Description */}
            {intent.description && (
              <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                {intent.description}
              </p>
            )}

            {/* Examples Count */}
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                {intent.examples?.length || 0} Training Examples
              </div>
            </div>

            {/* Example Preview */}
            {intent.examples && intent.examples.length > 0 && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-xs font-medium text-gray-500 mb-2">
                  Example Phrases:
                </p>
                <div className="flex flex-wrap gap-2">
                  {intent.examples.slice(0, 3).map((example, idx) => (
                    <span
                      key={idx}
                      className="bg-white text-gray-700 px-3 py-1.5 rounded-lg text-sm border border-gray-200"
                    >
                      "{example}"
                    </span>
                  ))}
                  {intent.examples.length > 3 && (
                    <span className="text-gray-500 text-sm px-3 py-1.5">
                      +{intent.examples.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Metadata */}
            <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-4 text-xs text-gray-500">
              {intent.createdBy && (
                <span>Created by: {intent.createdBy.name}</span>
              )}
              {intent.updatedAt && (
                <span>Updated: {new Date(intent.updatedAt).toLocaleDateString()}</span>
              )}
            </div>
          </div>

          {/* Right Side - Actions */}
          <div className="flex flex-col gap-2 ml-4">
            <button
              onClick={() => onEdit(intent)}
              className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit Intent"
            >
              <Edit size={18} />
            </button>

            <button
              onClick={() => onToggleActive(intent)}
              className={`p-2.5 rounded-lg transition-colors ${
                intent.isActive
                  ? 'text-yellow-600 hover:bg-yellow-50'
                  : 'text-green-600 hover:bg-green-50'
              }`}
              title={intent.isActive ? 'Deactivate' : 'Activate'}
            >
              {intent.isActive ? <PowerOff size={18} /> : <Power size={18} />}
            </button>

            <button
              onClick={() => onDelete(intent._id)}
              className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Intent"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntentCard;
