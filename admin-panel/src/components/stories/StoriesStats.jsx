// components/stories/StoriesStats.jsx
import React from "react";

const StoriesStats = ({ stats, loading = false }) => {
  // Skeleton shimmer animation
  const shimmer = "bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 bg-[length:200%_100%] animate-[shimmer_1.5s_ease-in-out_infinite]";

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="p-6 rounded-xl bg-gray-50 border border-gray-200">
            <div className={`h-3 w-20 rounded-full mb-3 ${shimmer}`}></div>
            <div className={`h-8 w-24 rounded-lg ${shimmer}`}></div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
      {/* Total Stories */}
      <div className="p-6 rounded-xl bg-white border border-gray-200 hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Stories</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalStories || 0}</p>
          </div>
        </div>
      </div>

      {/* Active Stories */}
      <div className="p-6 rounded-xl bg-white border border-gray-200 hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Active</p>
            <p className="text-2xl font-bold text-gray-900">{stats.activeStories || 0}</p>
          </div>
        </div>
      </div>

      {/* Inactive Stories */}
      <div className="p-6 rounded-xl bg-white border border-gray-200 hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Inactive</p>
            <p className="text-2xl font-bold text-gray-900">{stats.inactiveStories || 0}</p>
          </div>
        </div>
      </div>

      {/* Total Steps */}
      <div className="p-6 rounded-xl bg-white border border-gray-200 hover:shadow-sm transition-shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">Total Steps</p>
            <p className="text-2xl font-bold text-gray-900">{stats.totalSteps || 0}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoriesStats;