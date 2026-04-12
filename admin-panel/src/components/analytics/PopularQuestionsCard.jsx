"use client";

const PopularQuestionsCard = ({ questions, loading }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">🔥 Most Asked Questions</h3>
      
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse flex items-center justify-between py-3">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      ) : !Array.isArray(questions) || questions.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No data available</p>
      ) : (
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div key={index} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
              <div className="flex items-center space-x-3 flex-1">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-sm">
                  {index + 1}
                </span>
                <p className="text-sm text-gray-800 truncate">
                  {question.question || question.intent}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-semibold text-blue-600">
                  {question.count}
                </span>
                <span className="text-xs text-gray-500">asks</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PopularQuestionsCard;
