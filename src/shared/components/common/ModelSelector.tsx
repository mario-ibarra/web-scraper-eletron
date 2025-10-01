import React, { ChangeEvent } from 'react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';
import { Model } from '@/core/contexts/modelContext'; // Import the new Model type

// Define component props
interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelPath: string) => void;
  models: Model[]; // Use the updated Model type
  error?: string | null;
  disabled?: boolean;
}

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

  const formatSize = (bytes?: number): string => {
    if (!bytes) return 'N/A';
    if (bytes > 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
  };

  if (error || !Array.isArray(models) || models.length === 0) {
    return (
      <div className="relative w-64">
        <select
          className="w-full appearance-none cursor-not-allowed rounded-md border border-gray-600 bg-gray-700 py-1.5 pl-3 pr-8 text-sm text-gray-400 focus:outline-none"
          disabled
        >
          <option>{error || 'No models available'}</option>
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
        {models.map(model => (
          <option key={model.full_path} value={model.full_path}>
            {model.name} ({formatSize(model.size_on_disk || model.size)})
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