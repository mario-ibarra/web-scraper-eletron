// src/shared/components/common/ModelSelector.tsx
import React, { ChangeEvent } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

// Define the shape of a model object
interface ModelInfo {
  model: string;
  source: 'ollama' | 'local';
  name?: string;
  size?: number;
  [key: string]: any;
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
 * A dropdown component for selecting an AI model with source indicators.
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
      <div className="relative w-64">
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

  // Group models by source for better organization
  const ollamaModels = models.filter(m => m.source === 'ollama');
  const localModels = models.filter(m => m.source === 'local');

  return (
    <div className="relative w-64">
      <select
        id="model-selector"
        value={selectedModel}
        onChange={handleSelectionChange}
        disabled={disabled}
        className="w-full appearance-none rounded-md border border-gray-600 bg-gray-700 py-1.5 pl-3 pr-8 text-sm text-white transition-colors duration-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        aria-label="Select AI Model"
      >
        {ollamaModels.length > 0 && (
          <optgroup label="Ollama Models">
            {ollamaModels.map((modelInfo) => (
              <option key={`${modelInfo.source}-${modelInfo.model}`} value={modelInfo.model}>
                {modelInfo.model}
              </option>
            ))}
          </optgroup>
        )}

        {localModels.length > 0 && (
          <optgroup label="Local Models">
            {localModels.map((modelInfo) => (
              <option key={`${modelInfo.source}-${modelInfo.model}`} value={modelInfo.model}>
                {modelInfo.model} 🖥️
              </option>
            ))}
          </optgroup>
        )}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
        <ChevronDownIcon className="h-4 w-4" />
      </div>
    </div>
  );
}

export default ModelSelector;