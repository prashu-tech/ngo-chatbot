"use client";

import React from "react";

const StoryStepsBuilder = ({ steps = [], setSteps }) => {
  const addStep = () => {
    const nextType =
      steps.length === 0
        ? "intent"
        : steps[steps.length - 1].type === "intent"
        ? "action"
        : "intent";

    setSteps([
      ...steps,
      {
        type: nextType,
        value: "",
      },
    ]);
  };

  const updateStep = (index, field, value) => {
    const updatedSteps = [...steps];
    updatedSteps[index] = {
      ...updatedSteps[index],
      [field]: value,
    };
    setSteps(updatedSteps);
  };

  const removeStep = (index) => {
    const updatedSteps = steps.filter((_, i) => i !== index);
    setSteps(updatedSteps);
  };

  const moveStep = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= steps.length) return;

    const updatedSteps = [...steps];
    const temp = updatedSteps[index];
    updatedSteps[index] = updatedSteps[newIndex];
    updatedSteps[newIndex] = temp;
    setSteps(updatedSteps);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">Story Steps</h3>

        <button
          type="button"
          onClick={addStep}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          <span className="text-base leading-none">+</span>
          Add Step
        </button>
      </div>

      <div className="space-y-3">
        {steps.length === 0 ? (
          <div className="text-sm text-gray-500 bg-gray-50 border border-dashed border-gray-200 rounded-xl p-4">
            No steps added yet. Add an intent or action step to build the story
            flow.
          </div>
        ) : (
          steps.map((step, index) => (
            <div
              key={index}
              className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor={`step-type-${index}`}
                      className="block text-xs font-medium text-gray-600 mb-1"
                    >
                      Step Type
                    </label>
                    <select
                      id={`step-type-${index}`}
                      value={step.type}
                      onChange={(e) =>
                        updateStep(index, "type", e.target.value)
                      }
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value="intent">Intent</option>
                      <option value="action">Action</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label
                      htmlFor={`step-value-${index}`}
                      className="block text-xs font-medium text-gray-600 mb-1"
                    >
                      Value
                    </label>
                    <input
                      id={`step-value-${index}`}
                      type="text"
                      value={step.value}
                      onChange={(e) =>
                        updateStep(index, "value", e.target.value)
                      }
                      placeholder={
                        step.type === "intent"
                          ? "Enter user intent"
                          : "Enter bot action"
                      }
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => moveStep(index, -1)}
                    disabled={index === 0}
                    className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(index, 1)}
                    disabled={index === steps.length - 1}
                    className="px-2 py-1 text-xs rounded-md border border-gray-200 text-gray-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeStep(index)}
                    className="px-2 py-1 text-xs rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StoryStepsBuilder;