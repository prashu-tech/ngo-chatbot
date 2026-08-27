"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import StoryStepsBuilder from "./StoryStepsBuilder";

const StoryModal = ({ story: initialStory, onClose, onSuccess }) => {
  const [storyName, setStoryName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [steps, setSteps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialStory) {
      setStoryName(initialStory.storyName || "");
      setDescription(initialStory.description || "");
      setIsActive(
        initialStory.isActive !== undefined ? initialStory.isActive : true
      );
      setSteps(
        (initialStory.steps || []).map((step) => ({
          type: step.type || "intent",
          value: step.value || "",
        }))
      );
    } else {
      setStoryName("");
      setDescription("");
      setIsActive(true);
      setSteps([
        {
          type: "intent",
          value: "",
        },
      ]);
    }

    setErrors({});
  }, [initialStory]);

  const validateForm = () => {
    const newErrors = {};

    if (!storyName.trim()) {
      newErrors.storyName = "Story name is required";
    }

    if (steps.length === 0) {
      newErrors.steps = "At least one step is required";
    } else if (steps.some((step) => !step.value.trim())) {
      newErrors.steps = "Please fill all step values";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const storyData = {
        storyName: storyName.trim(),
        description: description.trim(),
        isActive,
        steps: steps.map(({ type, value }) => ({
          type,
          value: value.trim(),
        })),
      };

      if (initialStory?._id) {
        await api.put(`/admin/stories/${initialStory._id}`, storyData);
        alert("Story updated successfully ✅");
      } else {
        await api.post("/admin/stories", storyData);
        alert("Story created successfully ✅");
      }

      onSuccess();
    } catch (error) {
      console.error("Failed to save story:", error);
      alert(error.response?.data?.message || "Failed to save story");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-8 py-6 rounded-t-2xl">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                {initialStory ? "Edit Story" : "New Story"}
              </h2>
              <p className="text-gray-600 mt-1">
                Define conversation flow with alternating intent/action steps
              </p>
            </div>

            <button
              type="button"
              onClick={() => !loading && onClose()}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors"
              aria-label="Close modal"
              disabled={loading}
            >
              <svg
                className="w-5 h-5"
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
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="story-name"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Story Name *
              </label>
              <input
                id="story-name"
                type="text"
                value={storyName}
                onChange={(e) => setStoryName(e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                  errors.storyName ? "border-red-300" : "border-gray-200"
                }`}
                placeholder="e.g., Welcome Conversation"
              />
              {errors.storyName && (
                <p className="text-sm text-red-600 mt-2">{errors.storyName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="story-status"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Status
              </label>
              <select
                id="story-status"
                value={isActive ? "true" : "false"}
                onChange={(e) => setIsActive(e.target.value === "true")}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="story-description"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Description (optional)
            </label>
            <textarea
              id="story-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-vertical"
              placeholder="Brief description of this conversation flow..."
            />
          </div>

          {/* Steps Builder */}
          <StoryStepsBuilder steps={steps} setSteps={setSteps} />
          {errors.steps && (
            <p className="text-sm text-red-600 -mt-2">{errors.steps}</p>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={() => !loading && onClose()}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors disabled:opacity-60"
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center gap-2"
            >
              {loading ? "Saving..." : "Save Story"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StoryModal;