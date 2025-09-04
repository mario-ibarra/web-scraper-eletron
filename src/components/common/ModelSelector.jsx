// src/components/common/ModelSelector.jsx

import React from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/solid'; // A popular icon library for React

/**
 * A dropdown component for selecting an AI model.
 *
 * @param {object} props
 * @param {string} props.selectedModel - The full name/tag of the currently selected model.
 * @param {function(string): void} props.onModelChange - Callback function when a new model is selected.
 * @param {Array<object>} props.models - The array of available model objects from the Ollama API.
 * @param {boolean} [props.disabled=false] - Optional flag to disable the selector.
 */
function ModelSelector({ selectedModel, onModelChange, models, disabled = false }) {
  // Handle the case where models are not loaded yet or there's an error.
  if (!models || models.length === 0) {
    return (
      <div className="relative w-48">
        <select
          className="w-full appearance-none cursor-not-allowed rounded-md border border-gray-600 bg-gray-700 py-1.5 pl-3 pr-8 text-sm text-gray-400 focus:outline-none"
          disabled
        >
          <option>No models found</option>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <ChevronDownIcon className="h-4 w-4" />
        </div>
      </div>
    );
  }

  const handleSelectionChange = (event) => {
    onModelChange(event.target.value);
  };

  return (
    <div className="relative w-48">
      <select
        id="model-selector"
        value={selectedModel}
        onChange={handleSelectionChange}
        disabled={disabled}
        className="w-full appearance-none rounded-md border border-gray-600 bg-gray-700 py-1.5 pl-3 pr-8 text-sm text-white transition-colors duration-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Select AI Model"
      >
        {models.map((modelInfo) => (
          // Based on your `useOllamaModels` hook and App.jsx, each item in `models`
          // is an object with a `model` property containing the string name.
          <option key={modelInfo.model} value={modelInfo.model}>
            {modelInfo.model}
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
        <ChevronDownIcon className="h-4 w-4" />
      </div>
    </div>
  );
}

export default ModelSelector;