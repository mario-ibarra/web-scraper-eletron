// src/shared/components/layout/TopBar.tsx
import React from 'react';
import { CogIcon } from '@heroicons/react/24/outline';
import ModelSelector from '@shared/components/common/ModelSelector';
import { useAppContext } from '@core/contexts/AppContext'; // ✅ 1. Import the context hook

// Define model structure (adjust based on your actual model data)
interface Model {
  model: string;
  // Add other properties if your model objects have them
}

// Define component props
interface TopBarProps {
  onOpenSettings: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onOpenSettings }) => {
  // ✅ 2. Get all the model-related state and functions from the global context
  const { models, selectedModel, setSelectedModel, isStreaming } = useAppContext();

  return (
    <div className="flex-shrink-0 flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
      <div className="text-sm font-semibold">
        {/* Placeholder for a title */}
      </div>

      <div className="flex items-center gap-4">
        {/* 
          ✅ 3. Pass the state down as props to the ModelSelector.
          The component will now have the data it needs to render correctly.
        */}
        <ModelSelector
          models={models}
          selectedModel={selectedModel}
          onModelChange={setSelectedModel}
          disabled={isStreaming} // Also disable it while the AI is replying
        />
      </div>
    </div>
  );
};

export default TopBar;