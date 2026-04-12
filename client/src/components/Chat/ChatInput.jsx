'use client';

export const ChatInput = ({ 
  value, 
  onChange, 
  onSubmit, 
  isLoading,
  maxLength = 500,
  formId
}) => {
  return (
    <form 
      id={formId}
      onSubmit={onSubmit} 
      className="border-t border-gray-800 bg-gray-900/50 backdrop-blur-sm px-3 py-3"
    >
      <div className="flex gap-2 items-end">
        <div className="flex-1 relative">
          <input
            type="text"
            value={value}
            onChange={onChange}
            placeholder="Type your message..."
            disabled={isLoading}
            maxLength={maxLength}
            className="w-full px-4 py-3 bg-gray-800 text-white text-sm rounded-xl border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          />
          <span className="absolute right-3 bottom-3 text-xs text-gray-600">
            {value.length}/{maxLength}
          </span>
        </div>
        
        <button
          type="submit"
          disabled={isLoading || !value.trim()}
          className="px-4 py-3 bg-gradient-to-r from-purple-600 to-orange-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed transition-all duration-200 active:scale-95 flex items-center justify-center gap-2"
        >
          <span className="text-base">{isLoading ? '⏳' : '📤'}</span>
        </button>
      </div>
    </form>
  );
};
