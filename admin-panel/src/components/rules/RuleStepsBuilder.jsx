const RuleStepsBuilder = ({ steps, setSteps, errors = {} }) => {
  const handleStepChange = (index, field, value) => {
    const updatedSteps = [...steps];
    updatedSteps[index][field] = value;
    setSteps(updatedSteps);
  };

  const addStep = () => {
    setSteps([...steps, { type: "intent", value: "" }]);
  };

  const removeStep = (index) => {
    if (steps.length === 1) return;
    const updatedSteps = steps.filter((_, i) => i !== index);
    setSteps(updatedSteps);
  };

  const moveStepUp = (index) => {
    if (index === 0) return;
    const updatedSteps = [...steps];
    [updatedSteps[index - 1], updatedSteps[index]] = [
      updatedSteps[index],
      updatedSteps[index - 1],
    ];
    setSteps(updatedSteps);
  };

  const moveStepDown = (index) => {
    if (index === steps.length - 1) return;
    const updatedSteps = [...steps];
    [updatedSteps[index], updatedSteps[index + 1]] = [
      updatedSteps[index + 1],
      updatedSteps[index],
    ];
    setSteps(updatedSteps);
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Rule Steps</h3>
          <p className="text-sm text-gray-500">
            Add intent and action steps for this rule flow
          </p>
        </div>

        <button
          type="button"
          onClick={addStep}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
        >
          <span className="text-lg leading-none">+</span>
          <span>Add Step</span>
        </button>
      </div>

      {errors.steps && (
        <p className="text-sm text-red-600 mb-4">{errors.steps}</p>
      )}

      <div className="space-y-4">
        {steps.map((step, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-2xl p-4 bg-gray-50"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </span>
                <h4 className="font-semibold text-gray-900">Step {index + 1}</h4>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveStepUp(index)}
                  disabled={index === 0}
                  className="w-9 h-9 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Move Up"
                >
                  ↑
                </button>

                <button
                  type="button"
                  onClick={() => moveStepDown(index)}
                  disabled={index === steps.length - 1}
                  className="w-9 h-9 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Move Down"
                >
                  ↓
                </button>

                <button
                  type="button"
                  onClick={() => removeStep(index)}
                  disabled={steps.length === 1}
                  className="w-9 h-9 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Remove Step"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Step Type
                </label>
                <select
                  value={step.type}
                  onChange={(e) =>
                    handleStepChange(index, "type", e.target.value)
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="intent">Intent</option>
                  <option value="action">Action</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Value
                </label>
                <input
                  type="text"
                  value={step.value}
                  onChange={(e) =>
                    handleStepChange(index, "value", e.target.value)
                  }
                  placeholder={
                    step.type === "intent"
                      ? "Enter intent name"
                      : "Enter action name"
                  }
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RuleStepsBuilder;