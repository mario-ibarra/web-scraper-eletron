// src/shared/components/layout/MainContent.tsx
import React from 'react';
import ModelSelector from '@shared/components/common/ModelSelector';
import ErrorBoundary from '@shared/components/common/ErrorBoundary';

interface Chat {
  id: string;
  title: string;
  messages: any[];
  createdAt?: string;
  updatedAt?: string;
  tokenCount?: number;
}

interface MainContentProps {
  models: any[];
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  activeChat: Chat | null;
  children: React.ReactNode;
  error?: string | null;
  loading?: boolean;
}

const MainContent: React.FC<MainContentProps> = ({
  models,
  selectedModel,
  setSelectedModel,
  activeChat,
  children,
  error = null,
  loading = false
}) => {
  return (
    <div className="flex-1 flex flex-col h-full">
      {/* HEADER AREA - This can be optional or moved to TopBar */}
      <header className="flex-shrink-0 flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700">
        <h1 className="text-lg font-semibold truncate">
          {activeChat ? activeChat.title : 'Welcome'}
        </h1>

        <ErrorBoundary>
          <ModelSelector
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
            models={models}
            error={error}
            disabled={loading}
          />
        </ErrorBoundary>
      </header>

      {/* RENDER THE ACTIVE VIEW */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
};

export default MainContent;