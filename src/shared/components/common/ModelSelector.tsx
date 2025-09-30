// src/shared/components/common/ModelSelector.tsx
import React, { ChangeEvent } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

// Define the model info structure
interface ModelInfo {
  name: string;
  model: string;
  size: number;
  source: 'local' | 'dev';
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
  const handleSelectionChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    onModelChange(event.target.value);
  };

  // Format model size in MB
  const formatSize = (bytes: number): string => {
    return `${Math.round(bytes / 1024 / 1024)} MB`;
  };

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
        {models.some(m => m.source === 'local') && (
          <optgroup label="Local Models">
            {models
              .filter(m => m.source === 'local')
              .map(modelInfo => (
                <option key={modelInfo.model} value={modelInfo.model}>
                  {modelInfo.name} ({formatSize(modelInfo.size)}) 🖥️
                </option>
              ))}
          </optgroup>
        )}

        {models.some(m => m.source === 'dev') && (
          <optgroup label="Dev Models">
            {models
              .filter(m => m.source === 'dev')
              .map(modelInfo => (
                <option key={modelInfo.model} value={modelInfo.model}>
                  {modelInfo.name} ({formatSize(modelInfo.size)}) 🧪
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