import { Plus, Brain } from 'lucide-react';

const TrainingHeader = ({ onCreateIntent }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Brain className="text-purple-600" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">NLU Training</h1>
            <p className="text-gray-600 text-sm mt-1">
              Manage intents and training examples for your chatbot
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={onCreateIntent}
        className="flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors shadow-lg hover:shadow-xl"
      >
        <Plus size={20} />
        <span className="font-medium">New Intent</span>
      </button>
    </div>
  );
};

export default TrainingHeader;
