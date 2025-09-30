// src/shared/components/layout/TopBar.tsx
import React, { useCallback, useMemo } from 'react';
import ModelSelector from '@shared/components/common/ModelSelector';
import { useAppContext } from '@core/contexts/AppContext';
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ArrowPathIcon,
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
    refreshModels,
    modelsLoading,
    currentChat,
  } = useAppContext();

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

        {/* Token badge only */}
        <div className="bg-blue-500 text-white px-2 py-1 rounded text-sm font-mono">
          Tokens: {tokenCount}
        </div>

        {/* Refresh models button */}
        <button
          onClick={handleRefresh}
          disabled={isStreaming || modelsLoading}
          className="p-1 rounded hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Refresh models"
        >
          {modelsLoading ? (
            <svg className="h-4 w-4 text-gray-300 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <ArrowPathIcon className="h-4 w-4 text-gray-300" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* LLM Settings toggle button */}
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