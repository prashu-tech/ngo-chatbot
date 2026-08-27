// components/stories/StoriesHeader.jsx
import React from "react";

const StoriesHeader = ({ onCreateStory }) => {
  return (
    <div className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Bot Stories
          </h1>
          <p className="text-gray-600">
            Manage conversation flows and training stories
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateStory}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium shadow-sm transition-all duration-200 flex items-center justify-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          New Story
        </button>
      </div>
    </div>
  );
};

export default StoriesHeader;