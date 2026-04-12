import ResponseCard from './ResponseCard';
import { AlertCircle } from 'lucide-react';

const ResponseList = ({ responses, loading, onEdit, onDelete, onToggleActive }) => {
  console.log('🎨 ResponseList render:', {
    loading,
    responsesType: typeof responses,
    isArray: Array.isArray(responses),
    length: responses?.length,
  });

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading responses...</p>
        </div>
      </div>
    );
  }

  // ✅ SAFETY CHECK 1: Ensure responses is an array
  if (!Array.isArray(responses)) {
    console.error('❌ ResponseList: responses prop is not an array:', responses);
    return (
      <div className="bg-red-50 rounded-xl shadow-sm p-16 text-center border-2 border-red-200">
        <div className="inline-block p-4 bg-red-100 rounded-full mb-4">
          <AlertCircle className="text-red-500" size={48} />
        </div>
        <h3 className="text-xl font-semibold text-red-900 mb-2">
          Data Structure Error
        </h3>
        <p className="text-red-600 mb-2">
          Invalid responses data type: {typeof responses}
        </p>
        <p className="text-sm text-red-500">
          Expected array, got {typeof responses}. Check console for details.
        </p>
      </div>
    );
  }

  // ✅ SAFETY CHECK 2: Filter valid responses
  const validResponses = responses.filter((response, index) => {
    const isValid = 
      response !== null && 
      response !== undefined && 
      typeof response === 'object' &&
      response._id;

    if (!isValid) {
      console.warn(`⚠️ Skipping invalid response at index ${index}:`, response);
    }

    return isValid;
  });

  console.log('✅ Rendering valid responses:', validResponses.length, '/', responses.length);

  // ✅ Show empty state
  if (validResponses.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-16 text-center">
        <div className="inline-block p-4 bg-gray-100 rounded-full mb-4">
          <AlertCircle className="text-gray-400" size={48} />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          No Responses Found
        </h3>
        <p className="text-gray-600 mb-6">
          {responses.length > 0 
            ? 'All responses have invalid data. Please check the database.'
            : 'Get started by creating your first bot response.'
          }
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {validResponses.map((response, index) => {
        console.log(`  🃏 Rendering card ${index}:`, response._id, response.displayName);
        
        return (
          <ResponseCard
            key={response._id}
            response={response}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleActive={onToggleActive}
          />
        );
      })}
    </div>
  );
};

export default ResponseList;
