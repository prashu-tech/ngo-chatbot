import { useState } from "react";
import { X, Plus, Trash2, Save } from "lucide-react";
import api from "@/lib/api";

const IntentModal = ({ intent, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    intentName: intent?.intentName || "",
    description: intent?.description || "",
    examples: intent?.examples?.length > 0 ? intent.examples : [""],
  });
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleAddExample = () => {
    setFormData({
      ...formData,
      examples: [...formData.examples, ""],
    });
  };

  const handleRemoveExample = (index) => {
    if (formData.examples.length === 1) {
      alert("At least one example is required");
      return;
    }
    setFormData({
      ...formData,
      examples: formData.examples.filter((_, i) => i !== index),
    });
  };

  const handleExampleChange = (index, value) => {
    const newExamples = [...formData.examples];
    newExamples[index] = value;
    setFormData({ ...formData, examples: newExamples });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.intentName.trim()) {
      newErrors.intentName = "Intent name is required";
    } else if (!/^[a-z0-9_]+$/.test(formData.intentName.trim().toLowerCase())) {
      newErrors.intentName =
        "Use only lowercase letters, numbers, and underscores";
    }

    const validExamples = formData.examples.filter((ex) => ex.trim() !== "");
    if (validExamples.length === 0) {
      newErrors.examples = "At least one training example is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSaving(true);

    try {
      // Filter out empty examples
      const cleanedData = {
        ...formData,
        intentName: formData.intentName.trim().toLowerCase(),
        examples: [
          ...new Set(formData.examples.map((ex) => ex.trim()).filter(Boolean)),
        ],
      };

      if (intent) {
        // Update existing
        await api.put(`/admin/nlu/intents/${intent._id}`, cleanedData);
        alert("Intent updated successfully! 🎉");
      } else {
        // Create new
        await api.post("/admin/nlu/intents", cleanedData);
        alert("Intent created successfully! 🎉");
      }

      onSuccess();
    } catch (error) {
      console.error("Failed to save intent:", error);
      alert(error.response?.data?.message || "Failed to save intent");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-5 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {intent ? "Edit Intent" : "Create New Intent"}
            </h2>
            <p className="text-purple-100 text-sm mt-1">
              {intent
                ? "Update your training intent"
                : "Add a new training intent for your chatbot"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-purple-500 p-2 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          {/* Intent Name */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Intent Name *
            </label>
            <input
              type="text"
              required
              value={formData.intentName}
              onChange={(e) =>
                setFormData({ ...formData, intentName: e.target.value })
              }
              className={`w-full border ${
                errors.intentName ? "border-red-500" : "border-gray-300"
              } rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500`}
              placeholder="e.g., greet, ask_admission_fees, inquire_courses"
            />
            {errors.intentName && (
              <p className="text-red-500 text-sm mt-1">{errors.intentName}</p>
            )}
            <p className="text-gray-500 text-xs mt-2">
              Use lowercase with underscores (e.g., ask_admission_fees)
            </p>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              rows="3"
              placeholder="Brief description of what this intent handles..."
            />
          </div>

          {/* Training Examples */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Training Examples *
            </label>
            <p className="text-gray-500 text-sm mb-4">
              Add various ways users might express this intent. More examples =
              better accuracy!
            </p>

            <div className="space-y-3">
              {formData.examples.map((example, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex-shrink-0 w-8 h-10 flex items-center justify-center bg-purple-100 text-purple-700 rounded-lg font-semibold text-sm">
                    {index + 1}
                  </div>
                  <input
                    type="text"
                    value={example}
                    onChange={(e) => handleExampleChange(index, e.target.value)}
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    placeholder={`Example ${index + 1}: How users might say this...`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveExample(index)}
                    disabled={formData.examples.length === 1}
                    className={`px-3 py-2 rounded-lg transition-colors ${
                      formData.examples.length === 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-red-600 hover:bg-red-50"
                    }`}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>

            {errors.examples && (
              <p className="text-red-500 text-sm mt-2">{errors.examples}</p>
            )}

            <button
              type="button"
              onClick={handleAddExample}
              className="mt-4 text-purple-600 text-sm font-medium hover:text-purple-700 flex items-center gap-2 hover:underline"
            >
              <Plus size={18} />
              Add Another Example
            </button>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-blue-900 mb-2">
              💡 Training Tips:
            </p>
            <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
              <li>Add at least 5-10 diverse examples for better accuracy</li>
              <li>Include variations in phrasing and word choice</li>
              <li>Consider different ways users might ask the same thing</li>
              <li>Keep examples natural and conversational</li>
            </ul>
          </div>
        </form>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-100 font-medium text-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center gap-2 transition-colors"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                {intent ? "Update Intent" : "Create Intent"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default IntentModal;
