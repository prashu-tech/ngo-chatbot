"use client";

import React from "react";

const StoryCard = ({ story, onEdit, onDelete, onToggleActive }) => {
  const { _id, storyName, description, steps, isActive, updatedAt } = story;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all duration-200 group">
      <div className="flex items-start justify-between gap-4 mb-4">
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium border ${
            isActive
              ? "bg-green-100 text-green-800 border-green-200"
              : "bg-gray-100 text-gray-600 border-gray-200"
          }`}
        >
          {isActive ? "Active" : "Inactive"}
        </span>

        <div className="flex gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200">
          <button
            type="button"
            onClick={() => onEdit(story)}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="Edit Story"
            aria-label="Edit story"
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
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.5h3m1.5-3l-2-2m0 2L21.5 6.5M15 15H9m12 0h-3m0 0V9m0 6l3 3-3-3z"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onToggleActive(story)}
            className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
            title={isActive ? "Deactivate" : "Activate"}
            aria-label={isActive ? "Deactivate story" : "Activate story"}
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
                d={isActive ? "M6 18L18 6M6 6l12 12" : "M5 13l4 4L19 7"}
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => onDelete(_id)}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete Story"
            aria-label="Delete story"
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-xl font-bold text-gray-900 line-clamp-1 group-hover:line-clamp-none">
          {storyName}
        </h3>

        <p className="text-gray-600 line-clamp-2 leading-relaxed">
          {description || "No description provided"}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-1">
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
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
            <span>{steps?.length || 0} steps</span>
          </div>

          <div className="flex items-center gap-1">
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
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{updatedAt ? new Date(updatedAt).toLocaleDateString() : "Never"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryCard;