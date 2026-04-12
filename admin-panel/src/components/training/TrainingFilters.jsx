import { Search, Filter } from 'lucide-react';

const TrainingFilters = ({ 
  searchQuery, 
  setSearchQuery, 
  filterActive, 
  setFilterActive,
  totalIntents,
  activeIntents 
}) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Intents
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by intent name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
            />
          </div>
        </div>

        {/* Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Status
          </label>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 appearance-none bg-white"
            >
              <option value="all">All Intents ({totalIntents})</option>
              <option value="active">Active Only ({activeIntents})</option>
              <option value="inactive">Inactive Only ({totalIntents - activeIntents})</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">{totalIntents}</p>
          <p className="text-sm text-gray-600">Total Intents</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">{activeIntents}</p>
          <p className="text-sm text-gray-600">Active</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-600">{totalIntents - activeIntents}</p>
          <p className="text-sm text-gray-600">Inactive</p>
        </div>
      </div>
    </div>
  );
};

export default TrainingFilters;
