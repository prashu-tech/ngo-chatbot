"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import RuleStepsBuilder from "./RuleStepsBuilder";

const RuleModal = ({ rule, onClose, onSuccess }) => {
  const isEditMode = !!rule;

  const [ruleName, setRuleName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [steps, setSteps] = useState([{ type: "intent", value: "" }]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (rule) {
      setRuleName(rule.ruleName || "");
      setDescription(rule.description || "");
      setIsActive(rule.isActive ?? true);
      setSteps(
        rule.steps?.length > 0
          ? rule.steps.map((step) => ({
              type: step.type || "intent",
              value: step.value || "",
            }))
          : [{ type: "intent", value: "" }]
      );
    } else {
      setRuleName("");
      setDescription("");
      setIsActive(true);
      setSteps([{ type: "intent", value: "" }]);
    }
  }, [rule]);

  const validateForm = () => {
    const newErrors = {};

    if (!ruleName.trim()) {
      newErrors.ruleName = "Rule name is required";
    }

    if (!steps.length) {
      newErrors.steps = "At least one step is required";
    } else {
      const hasEmptyStep = steps.some((step) => !step.value.trim());
      if (hasEmptyStep) {
        newErrors.steps = "All steps must have a value";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        ruleName: ruleName.trim(),
        description: description.trim(),
        steps: steps.map((step) => ({
          type: step.type,
          value: step.value.trim(),
        })),
        isActive,
      };

      if (isEditMode) {
        await api.put(`/admin/rules/${rule._id}`, payload);
        alert("Rule updated successfully! ✅");
      } else {
        await api.post("/admin/rules", payload);
        alert("Rule created successfully! ✅");
      }

      onSuccess();
    } catch (error) {
      console.error("Failed to save rule:", error);
      alert(error.response?.data?.message || "Failed to save rule");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-6">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {isEditMode ? "Edit Rule" : "Create New Rule"}
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {isEditMode
                ? "Update rule details and step flow"
                : "Add a new chatbot rule with step flow"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg hover:bg-gray-100 text-gray-500 text-xl"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rule Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rule Name
              </label>
              <input
                type="text"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                placeholder="Enter rule name"
                className={`w-full px-4 py-3 rounded-xl border bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.ruleName ? "border-red-400" : "border-gray-300"
                }`}
              />
              {errors.ruleName && (
                <p className="text-sm text-red-600 mt-2">{errors.ruleName}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={isActive ? "active" : "inactive"}
                onChange={(e) => setIsActive(e.target.value === "active")}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter rule description"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            />
          </div>

          {/* Steps Builder */}
          <RuleStepsBuilder
            steps={steps}
            setSteps={setSteps}
            errors={errors}
          />

          {/* Footer */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium transition-colors"
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold transition-colors"
            >
              {loading
                ? isEditMode
                  ? "Updating..."
                  : "Creating..."
                : isEditMode
                ? "Update Rule"
                : "Create Rule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RuleModal;