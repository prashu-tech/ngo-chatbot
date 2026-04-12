import { Plus, MessageSquare } from 'lucide-react';

const ResponsesHeader = ({ onCreateResponse }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <MessageSquare className="text-blue-600" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bot Responses</h1>
            <p className="text-gray-600 text-sm mt-1">
              Manage chatbot responses and training phrases
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={onCreateResponse}
        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl"
      >
        <Plus size={20} />
        <span className="font-medium">New Response</span>
      </button>
    </div>
  );
};

export default ResponsesHeader;
