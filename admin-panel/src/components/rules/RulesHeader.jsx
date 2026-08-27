const RulesHeader = ({ onCreateRule }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Rule Management</h1>
        <p className="text-gray-600 mt-1">
          Manage chatbot rules and conditional conversation logic
        </p>
      </div>

      <button
        onClick={onCreateRule}
        className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl shadow-sm transition-colors"
      >
        <span className="text-xl leading-none">+</span>
        <span>New Rule</span>
      </button>
    </div>
  );
};

export default RulesHeader;