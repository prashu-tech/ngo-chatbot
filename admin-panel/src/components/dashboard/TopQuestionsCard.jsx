"use client";

const TopQuestionsCard = ({ questions, loading }) => {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">❓ Top Questions This Week</h3>
      
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse flex items-center justify-between py-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
          ))}
        </div>
      ) : questions && questions.length > 0 ? (
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div key={index} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-semibold text-gray-500 w-6">{index + 1}.</span>
                <p className="text-sm text-gray-800">{question.question || question.intent}</p>
              </div>
              <span className="text-sm font-medium text-blue-600">
                {question.count} times
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-4">No data available yet</p>
      )}
    </div>
  );
};

export default TopQuestionsCard;
