// src/components/common/ModelSelector.tsx

import React, { ChangeEvent } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

// Define the shape of a model object based on Ollama API response
interface ModelInfo {
  model: string;
  // You can add more fields here if needed, e.g., "digest", "details", etc.
}

// Define component props
interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (model: string) => void;
  models: ModelInfo[];
  error?: string | null;
  disabled?: boolean;
}

/**
 * A dropdown component for selecting an AI model.
 */
function ModelSelector({
  selectedModel,
  onModelChange,
  models,
  error = null,
  disabled = false,
}: ModelSelectorProps): JSX.Element {
  // Handle the case where models are not loaded yet or there's an error.
  if (!Array.isArray(models) || models.length === 0) {
    return (
      <div className="relative w-48">
        <select
          className="w-full appearance-none cursor-not-allowed rounded-md border border-gray-600 bg-gray-700 py-1.5 pl-3 pr-8 text-sm text-gray-400 focus:outline-none"
          disabled
        >
          <option>{error || 'No models found'}</option>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <ChevronDownIcon className="h-4 w-4" />
        </div>
      </div>
    );
  }

  const handleSelectionChange = (event: ChangeEvent<HTMLSelectElement>): void => {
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