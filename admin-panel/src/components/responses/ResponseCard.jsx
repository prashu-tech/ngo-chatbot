import { Edit, Trash2, Power, PowerOff, MessageSquare, Tag, FileText } from 'lucide-react';

const ResponseCard = ({ response, onEdit, onDelete, onToggleActive }) => {
  // ✅ SAFETY CHECK
  if (!response || typeof response !== 'object') {
    console.error('❌ Invalid response prop:', response);
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600 text-sm">Error: Invalid response data</p>
      </div>
    );
  }

  const getCategoryColor = (category) => {
    const colors = {
      general: 'bg-blue-100 text-blue-800',
      admission: 'bg-green-100 text-green-800',
      programs: 'bg-purple-100 text-purple-800',
      contact: 'bg-orange-100 text-orange-800',
      about: 'bg-pink-100 text-pink-800',
    };
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  // ✅ Safe access with defaults
  const isActive = response.isActive ?? true;
  const displayName = response.displayName || 'Unnamed Response';
  const intentName = response.intentName || 'unknown_intent';
  const category = response.category || 'general';
  const trainingPhrases = response.trainingPhrases || [];
  const responses = response.responses || [];

  return (
    <div
      className={`bg-white rounded-xl shadow-sm border-l-4 hover:shadow-md transition-shadow ${
        isActive ? 'border-green-500' : 'border-gray-400'
      }`}
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          {/* Left Side - Header */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${
                isActive ? 'bg-green-100' : 'bg-gray-100'
              }`}>
                <MessageSquare 
                  className={isActive ? 'text-green-600' : 'text-gray-600'} 
                  size={20} 
                />
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">
                  {displayName}
                </h3>
                <p className="text-sm text-gray-500">
                  Intent: <span className="font-mono text-gray-700">{intentName}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-4">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(category)}`}>
                {category}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isActive
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {isActive ? '● Active' : '○ Inactive'}
              </span>
            </div>
          </div>

          {/* Right Side - Actions */}
          <div className="flex gap-2 ml-4">
            <button
              onClick={() => onEdit(response)}
              className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Edit Response"
            >
              <Edit size={18} />
            </button>

            <button
              onClick={() => onToggleActive(response)}
              className={`p-2.5 rounded-lg transition-colors ${
                isActive
                  ? 'text-yellow-600 hover:bg-yellow-50'
                  : 'text-green-600 hover:bg-green-50'
              }`}
              title={isActive ? 'Deactivate' : 'Activate'}
            >
              {isActive ? <PowerOff size={18} /> : <Power size={18} />}
            </button>

            <button
              onClick={() => onDelete(response._id)}
              className="p-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Response"
            >
              <Trash2 size={18} />
            </button>
          </div>
        </div>

        {/* Training Phrases */}
        {trainingPhrases.length > 0 && (
          <div className="mb-4 p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="text-blue-600" size={16} />
              <p className="text-xs font-semibold text-blue-900">
                Training Phrases ({trainingPhrases.length}):
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {trainingPhrases.slice(0, 3).map((phrase, idx) => (
                <span
                  key={idx}
                  className="bg-white text-blue-700 px-3 py-1.5 rounded-lg text-sm border border-blue-200"
                >
                  "{phrase}"
                </span>
              ))}
              {trainingPhrases.length > 3 && (
                <span className="text-blue-600 text-sm px-3 py-1.5">
                  +{trainingPhrases.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Bot Responses - FIXED! */}
        {responses.length > 0 && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="text-gray-600" size={16} />
              <p className="text-xs font-semibold text-gray-700">
                Bot Responses ({responses.length}):
              </p>
            </div>
            <div className="space-y-2">
              {responses.slice(0, 2).map((responseItem, idx) => {
                // ✅ CRITICAL FIX: Extract text from object
                let displayText = '';
                let hasImage = false;
                let buttonCount = 0;
                
                if (typeof responseItem === 'string') {
                  // String format
                  displayText = responseItem;
                } else if (typeof responseItem === 'object' && responseItem !== null) {
                  // Object format - EXTRACT THE TEXT!
                  displayText = responseItem.text || '';  // ✅ THIS IS THE FIX!
                  hasImage = !!responseItem.image;
                  buttonCount = responseItem.buttons?.length || 0;
                } else {
                  displayText = 'Invalid response format';
                }

                return (
                  <div key={idx} className="bg-white p-3 rounded border border-gray-200">
                    {/* ✅ RENDER THE STRING, NOT THE OBJECT! */}
                    <p className="text-sm text-gray-700 mb-2">
                      {displayText.length > 100 
                        ? `${displayText.substring(0, 100)}...` 
                        : displayText
                      }
                    </p>
                    
                    {/* Additional info */}
                    {(hasImage || buttonCount > 0) && (
                      <div className="flex gap-3 mt-2">
                        {hasImage && (
                          <span className="text-xs text-blue-600 flex items-center gap-1">
                            <span>📷</span> Has image
                          </span>
                        )}
                        
                        {buttonCount > 0 && (
                          <span className="text-xs text-purple-600 flex items-center gap-1">
                            <span>🔘</span> {buttonCount} button(s)
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {responses.length > 2 && (
                <p className="text-sm text-gray-500 italic">
                  +{responses.length - 2} more response(s)
                </p>
              )}
            </div>
          </div>
        )}

        {/* Metadata */}
        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            {response.lastModifiedBy?.name && (
              <span>Modified by: {response.lastModifiedBy.name}</span>
            )}
          </div>
          {response.updatedAt && (
            <span>Updated: {new Date(response.updatedAt).toLocaleDateString()}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResponseCard;
