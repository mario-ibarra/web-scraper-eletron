// src/shared/components/layout/TopBar.tsx
import React, { useCallback, useMemo } from 'react';
import ModelSelector from '@shared/components/common/ModelSelector';
import { useAppContext } from '@core/contexts/AppContext';
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from '@heroicons/react/24/solid';

interface TopBarProps {
  activeView: string;
  onOpenSettings: () => void;
  onToggleSidebar: () => void;
  onToggleLLMSettings: () => void;
}

const TopBar: React.FC<TopBarProps> = ({
  onOpenSettings,
  onToggleSidebar,
  onToggleLLMSettings,
  activeView,
}) => {
  const {
    models,
    selectedModel,
    setSelectedModel,
    isStreaming,
    getCurrentChatTokenCount,
    modelSource,
    setModelSource,
    refreshModels,
    modelsLoading,
    currentChat,
  } = useAppContext();

  const handleSourceChange = useCallback(
    (source: 'ollama' | 'local') => {
      if (modelSource !== source) {
        setModelSource(source);
      }
    },
    [modelSource, setModelSource]
  );

  const handleRefresh = useCallback(() => {
    if (!isStreaming && !modelsLoading) {
      refreshModels();
    }
  }, [isStreaming, modelsLoading, refreshModels]);

  const tokenCount = useMemo(() => {
    return getCurrentChatTokenCount();
  }, [currentChat?.tokenCount]);

  return (
    <div className="flex-shrink-0 flex items-center justify-between p-2 bg-gray-800 border-b border-gray-700">
      <div className="flex items-center gap-4">
        {/* Sidebar toggle button */}
        <button
          onClick={onToggleSidebar}
          className="p-2 rounded hover:bg-gray-700 transition-colors"
          title="Toggle Sidebar"
        >
          <ChevronDoubleLeftIcon className="h-5 w-5 text-gray-300" />
        </button>

        {/* Chat title and token badge */}
        {currentChat && (
          <div className="flex items-center gap-2">
            <div className="text-gray-200 text-sm font-semibold truncate max-w-xs">
              {currentChat.title}
            </div>
            <div className="bg-blue-500 text-white px-2 py-1 rounded text-sm font-mono">
              Tokens: {tokenCount}
            </div>
          </div>
        )}

        {/* Model source switcher */}
        <div className="flex items-center bg-gray-700 rounded-md overflow-hidden">
          <button
            onClick={() => handleSourceChange('ollama')}
            className={`px-3 py-1 text-xs font-medium transition-colors ${modelSource === 'ollama'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:bg-gray-600'
              }`}
          >
            Ollama
          </button>
          <button
            onClick={() => handleSourceChange('local')}
            className={`px-3 py-1 text-xs font-medium transition-colors ${modelSource === 'local'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:bg-gray-600'
              }`}
          >
            Local 🖥️
          </button>
        </div>

        {/* Refresh models button */}
        <button
          onClick={handleRefresh}
          disabled={isStreaming || modelsLoading}
          className="p-1 rounded hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Refresh models"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-gray-300"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* LLM Settings toggle button with dynamic arrow */}
        <button
          onClick={onToggleLLMSettings}
          className="p-2 rounded hover:bg-gray-700 transition-colors"
          title="Toggle LLM Settings"
        >
          {activeView === 'llm-settings' ? (
            <ChevronDoubleLeftIcon className="h-5 w-5 text-gray-300 mr-2" />
          ) : (
            <ChevronDoubleRightIcon className="h-5 w-5 text-gray-300 mr-2" />
          )}
        </button>

        {/* Model Selector */}
        <ModelSelector
          models={models || []}
          selectedModel={selectedModel || ''}
          onModelChange={setSelectedModel}
          disabled={isStreaming || modelsLoading}
        />
      </div>
    </div>
  );
};

export default TopBar;