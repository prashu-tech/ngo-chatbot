"use client";

import React from "react";

const StoriesStats = ({ stats = {}, loading = false }) => {
  const statCards = [
    {
      title: "Total Stories",
      value: stats.totalStories || 0,
      bgColor: "bg-blue-100",
      iconColor: "text-blue-600",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11H5m14-6H5m14 12H5m14 6H5"
          />
        </svg>
      ),
    },
    {
      title: "Active",
      value: stats.activeStories || 0,
      bgColor: "bg-green-100",
      iconColor: "text-green-600",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M5 13l4 4L19 7"
          />
        </svg>
      ),
    },
    {
      title: "Inactive",
      value: stats.inactiveStories || 0,
      bgColor: "bg-gray-100",
      iconColor: "text-gray-500",
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      ),
    },
    {
      title: "Total Steps",
      value: stats.totalSteps || 0,
      bgColor: "bg-purple-100",
      iconColor: "text-purple-600",
      icon: (
        <svg
          className="w-6 h-6"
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
      ),
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="p-6 rounded-xl bg-white border border-gray-200 animate-pulse"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gray-200" />
              <div className="flex-1">
                <div className="h-3 w-20 bg-gray-200 rounded mb-3" />
                <div className="h-7 w-12 bg-gray-300 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
      {statCards.map((card) => (
        <div
          key={card.title}
          className="p-6 rounded-xl bg-white border border-gray-200 hover:shadow-sm transition-shadow"
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 ${card.bgColor} rounded-xl flex items-center justify-center`}
            >
              <div className={card.iconColor}>{card.icon}</div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                {card.title}
              </p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StoriesStats;