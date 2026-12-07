
'use client';

import { formatTime } from '@/utils/formatters';

export const ChatMessage = ({ message }) => {
  const isUser = message.sender === 'user';

  // Clean and format chatbot response
  const formattedText = (message.text || '')
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');

  return (
    <div
      className={`flex gap-2 ${
        isUser ? 'justify-end' : 'justify-start'
      } animate-fadeIn`}
    >
      {/* Bot Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-orange-500 flex-shrink-0 flex items-center justify-center shadow-md">
          <span className="text-sm">🤖</span>
        </div>
      )}

      {/* Message Content */}
      <div
        className={`flex flex-col max-w-[85%] min-w-0 ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={`px-4 py-3 rounded-2xl shadow-lg transition-all duration-200 ${
            isUser
              ? 'bg-gradient-to-br from-purple-600 to-purple-700 text-white rounded-br-md'
              : 'bg-gray-800 text-gray-100 border border-gray-700/50 rounded-bl-md'
          }`}
        >
          <p className="text-left text-sm leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
            {formattedText}
          </p>
        </div>

        <span className="text-xs text-gray-500 mt-1 px-1">
          {formatTime(message.timestamp)}
        </span>
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex-shrink-0 flex items-center justify-center shadow-md">
          <span className="text-sm">👤</span>
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
