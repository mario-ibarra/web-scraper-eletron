import React from 'react';
import { XMarkIcon, FolderOpenIcon } from '@heroicons/react/24/outline'; // Simplified imports
import { useAppContext } from '@/core/contexts/AppContext';

interface SettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const LLMSettingsView: React.FC<SettingsSidebarProps> = ({ isOpen, onClose }) => {
  const {
    selectedModel,
    setSelectedModel,
    models, // This now comes from AppContext
    modelsLoading,
    modelsError,
  } = useAppContext();

  // --- DEBUG LOG 4: See what props the component is receiving ---
  console.log("[React UI] Rendering LLMSettingsView with props:", { models, modelsLoading, modelsError, selectedModel });


  const handleOpenModelsFolder = () => {
    window.electronAPI.openModelsFolder();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-gray-900 border-l border-gray-700 z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h2 className="text-lg font-semibold text-white">Settings</h2>
        <button onClick={onClose} className="p-1 rounded hover:bg-gray-700 transition-colors">
          <XMarkIcon className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* Sidebar Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Model Selection */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Model</h3>
          <select
            value={selectedModel || ''}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={modelsLoading || models.length === 0}
            className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {modelsLoading && <option>Loading models...</option>}
            {!modelsLoading && models.length === 0 && <option>{modelsError || 'No models found'}</option>}

            {/* We map over 'models' which should be the available ones */}
            {models.map((model) => (
              <option key={model.full_path} value={model.full_path}>
                {model.name}
              </option>
            ))}
          </select>
          {modelsError && <p className="text-xs text-red-400 mt-1">{modelsError}</p>}
        </div>

        {/* Local Models Management Section */}
        <div>
          <h3 className="text-sm font-medium text-gray-300 mb-2">Local Models</h3>
          <div className="bg-gray-800 rounded-md p-3">
            <p className="text-xs text-gray-400 mb-2">
              Add GGUF models to your local models folder, then restart the app.
            </p>
            <button
              onClick={handleOpenModelsFolder}
              className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 px-4 rounded transition-colors"
            >
              <FolderOpenIcon className="h-5 w-5 mr-2" />
              Open Models Folder
            </button>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default LLMSettingsView;