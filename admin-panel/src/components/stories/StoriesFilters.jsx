"use client";

import React from "react";

const StoriesFilters = ({
  searchQuery,
  setSearchQuery,
  filterActive,
  setFilterActive,
}) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-end">
        {/* Search Input */}
        <div className="lg:col-span-2">
          <label
            htmlFor="story-search"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Search Stories
          </label>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            <input
              id="story-search"
              type="search"
              placeholder="Search by story name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 outline-none"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label
            htmlFor="story-status"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Status
          </label>

          <div className="relative">
            <select
              id="story-status"
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value)}
              className="w-full px-4 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white appearance-none outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>

            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3">
              <svg
                className="h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoriesFilters;