// src/shared/components/layout/MainContent.tsx

import React from 'react';
import ModelSelector from '@shared/components/common/ModelSelector';
import ErrorBoundary from '@shared/components/common/ErrorBoundary';

// Define the shape of a chat object (adjust based on your actual chat structure)
interface Chat {
  title: string;
  // Add other properties if your chat objects have them
  id?: string;
  messages?: any[];
}

// Define component props
interface MainContentProps {
  models: any[]; // You can make this more specific later
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  activeChat: Chat | null;
  children: React.ReactNode;
  error?: string | null;
  loading?: boolean;
}

// ✅ Accept `loading` as a prop
const MainContent: React.FC<MainContentProps> = ({
  models,
  selectedModel,
  setSelectedModel,
  activeChat,
  children,
  error = null,
  loading = false // 👈 Add this line
}) => {
  return (
    <div className="flex-1 flex flex-col">
      {/* HEADER AREA */}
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
            disabled={loading} // ✅ Now safe — `loading` is defined
          />
        </ErrorBoundary>
      </header>

      {/* RENDER THE ACTIVE VIEW (ChatWindow, Settings, etc.) */}
      {children}
    </div>
  );
};

export default MainContent;