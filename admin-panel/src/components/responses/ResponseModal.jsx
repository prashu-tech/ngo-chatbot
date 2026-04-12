import { useState } from "react";
import { X, Plus, Trash2, Save } from "lucide-react";
import api from "@/lib/api";

const ResponseModal = ({ response, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    intentName: response?.intentName || "",
    displayName: response?.displayName || "",
    category: response?.category || "general",
    trainingPhrases:
      response?.trainingPhrases?.length > 0 ? response.trainingPhrases : [""],
    responses:
      response?.responses?.length > 0
        ? response.responses.map((r) =>
            typeof r === "string" ? r : r.text || ""
          ) // ✅ Extract text from objects
        : [""],
  });

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const CATEGORIES = ["general", "admission", "programs", "contact", "about"];

  const handleAddTrainingPhrase = () => {
    setFormData({
      ...formData,
      trainingPhrases: [...formData.trainingPhrases, ""],
    });
  };

  const handleRemoveTrainingPhrase = (index) => {
    if (formData.trainingPhrases.length === 1) {
      alert("At least one training phrase is required");
      return;
    }
    setFormData({
      ...formData,
      trainingPhrases: formData.trainingPhrases.filter((_, i) => i !== index),
    });
  };

  const handleTrainingPhraseChange = (index, value) => {
    const newPhrases = [...formData.trainingPhrases];
    newPhrases[index] = value;
    setFormData({ ...formData, trainingPhrases: newPhrases });
  };

  const handleAddResponse = () => {
    setFormData({
      ...formData,
      responses: [...formData.responses, ""],
    });
  };

  const handleRemoveResponse = (index) => {
    if (formData.responses.length === 1) {
      alert("At least one response is required");
      return;
    }
    setFormData({
      ...formData,
      responses: formData.responses.filter((_, i) => i !== index),
    });
  };

  const handleResponseChange = (index, value) => {
    const newResponses = [...formData.responses];
    newResponses[index] = value;
    setFormData({ ...formData, responses: newResponses });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.intentName.trim()) {
      newErrors.intentName = "Intent name is required";
    }

    if (!formData.displayName.trim()) {
      newErrors.displayName = "Display name is required";
    }

    const validPhrases = formData.trainingPhrases.filter(
      (p) => p.trim() !== ""
    );
    if (validPhrases.length === 0) {
      newErrors.trainingPhrases = "At least one training phrase is required";
    }

    const validResponses = formData.responses.filter((r) => r.trim() !== "");
    if (validResponses.length === 0) {
      newErrors.responses = "At least one response is required";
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
      const cleanedData = {
        intentName: formData.intentName.trim(),
        displayName: formData.displayName.trim(),
        category: formData.category,
        trainingPhrases: formData.trainingPhrases.filter(
          (p) => p.trim() !== ""
        ),
        responses: formData.responses.filter((r) => r.trim() !== ""),
      };

      if (response) {
        // Update existing
        await api.put(`/admin/responses/${response._id}`, cleanedData);
        alert("Response updated successfully! 🎉");
      } else {
        // Create new
        await api.post("/admin/responses", cleanedData);
        alert("Response created successfully! 🎉");
      }

      onSuccess();
    } catch (error) {
      console.error("Failed to save response:", error);
      alert(error.response?.data?.message || "Failed to save response");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-5 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {response ? "Edit Response" : "Create New Response"}
            </h2>
            <p className="text-blue-100 text-sm mt-1">
              {response
                ? "Update bot response"
                : "Add a new response for your chatbot"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-blue-500 p-2 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 gap-6 mb-6">
            {/* Intent Name */}
            <div>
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
                } rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., ask_admission_fees"
              />
              {errors.intentName && (
                <p className="text-red-500 text-sm mt-1">{errors.intentName}</p>
              )}
            </div>

            {/* Display Name */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Display Name *
              </label>
              <input
                type="text"
                required
                value={formData.displayName}
                onChange={(e) =>
                  setFormData({ ...formData, displayName: e.target.value })
                }
                className={`w-full border ${
                  errors.displayName ? "border-red-500" : "border-gray-300"
                } rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                placeholder="e.g., Admission Fees"
              />
              {errors.displayName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.displayName}
                </p>
              )}
            </div>
          </div>

          {/* Category */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Category *
            </label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Training Phrases */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Training Phrases *
            </label>
            <p className="text-gray-500 text-sm mb-4">
              Add phrases that users might say to trigger this response
            </p>

            <div className="space-y-3">
              {formData.trainingPhrases.map((phrase, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex-shrink-0 w-8 h-10 flex items-center justify-center bg-blue-100 text-blue-700 rounded-lg font-semibold text-sm">
                    {index + 1}
                  </div>
                  <input
                    type="text"
                    value={phrase}
                    onChange={(e) =>
                      handleTrainingPhraseChange(index, e.target.value)
                    }
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="What users might ask..."
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveTrainingPhrase(index)}
                    disabled={formData.trainingPhrases.length === 1}
                    className={`px-3 py-2 rounded-lg transition-colors ${
                      formData.trainingPhrases.length === 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-red-600 hover:bg-red-50"
                    }`}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>

            {errors.trainingPhrases && (
              <p className="text-red-500 text-sm mt-2">
                {errors.trainingPhrases}
              </p>
            )}

            <button
              type="button"
              onClick={handleAddTrainingPhrase}
              className="mt-4 text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-2 hover:underline"
            >
              <Plus size={18} />
              Add Another Phrase
            </button>
          </div>

          {/* Bot Responses */}
          <div className="mb-6">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Bot Responses *
            </label>
            <p className="text-gray-500 text-sm mb-4">
              Add responses that the bot will send back to users
            </p>

            <div className="space-y-3">
              {formData.responses.map((text, index) => (
                <div key={index} className="flex gap-2">
                  <div className="flex-shrink-0 w-8 h-10 flex items-center justify-center bg-green-100 text-green-700 rounded-lg font-semibold text-sm">
                    {index + 1}
                  </div>
                  <textarea
                    value={text}
                    onChange={(e) =>
                      handleResponseChange(index, e.target.value)
                    }
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows="3"
                    placeholder="Bot's response..."
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveResponse(index)}
                    disabled={formData.responses.length === 1}
                    className={`px-3 py-2 h-10 rounded-lg transition-colors ${
                      formData.responses.length === 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-red-600 hover:bg-red-50"
                    }`}
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))}
            </div>

            {errors.responses && (
              <p className="text-red-500 text-sm mt-2">{errors.responses}</p>
            )}

            <button
              type="button"
              onClick={handleAddResponse}
              className="mt-4 text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-2 hover:underline"
            >
              <Plus size={18} />
              Add Another Response
            </button>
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
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium flex items-center gap-2 transition-colors"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                {response ? "Update Response" : "Create Response"}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResponseModal;
