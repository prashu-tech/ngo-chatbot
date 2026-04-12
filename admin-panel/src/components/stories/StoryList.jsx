// components/stories/StoryList.jsx
import React from "react";
import StoryCard from "./StoryCard";

const StoryList = ({ 
  stories, 
  loading, 
  onEdit, 
  onDelete, 
  onToggleActive 
}) => {
  // Skeleton shimmer animation
  const shimmer = "bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%] animate-[shimmer_1.5s_ease-in-out_infinite]";

  if (loading) {
    return (
      <div className="space-y-4">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="p-6 rounded-xl bg-gray-50 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className={`h-5 w-16 rounded-full ${shimmer}`}></div>
              <div className={`h-8 w-32 ${shimmer}`}></div>
            </div>
            <div className="space-y-3">
              <div className={`h-6 w-48 rounded-lg ${shimmer}`}></div>
              <div className={`h-4 w-64 rounded ${shimmer}`}></div>
              <div className={`h-4 w-56 rounded ${shimmer}`}></div>
              <div className="flex gap-6 pt-3 border-t border-gray-200 mt-3">
                <div className={`h-3 w-20 ${shimmer}`}></div>
                <div className={`h-3 w-24 ${shimmer}`}></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!stories || stories.length === 0) {
    return (
      <div className="text-center py-20 px-6">
        <div className="w-24 h-24 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No stories yet</h3>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">
          Stories define your bot's conversation flows. Create your first story to train dialogue behavior.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
      {stories.map((story) => (
        <StoryCard
          key={story._id}
          story={story}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
        />
      ))}
    </div>
  );
};

export default StoryList;