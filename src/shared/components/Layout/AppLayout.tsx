// src/shared/components/layout/AppLayout.tsx
import React, { useState } from 'react';
import { useAppContext } from '@core/contexts/AppContext';

// Import all the necessary components
import Sidebar from './Sidebar';
import ChatWindow from '@features/chat/components/ChatWindow';
import ChatHistoryWindow from '@shared/components/common/ChatHistoryWindow';
import DocumentView from '@features/documents/DocumentView';
import VideoView from '@features/videos/VideoView';
import AgentView from '@features/agents/AgentView';
import MLView from '@features/ml/MLView';

// Define message structure
interface Message {
  role: string;
  content: string;
  images?: string[];
}

// Define chat structure
interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt?: string;
  updatedAt?: string;
}

// Define component props
interface AppLayoutProps { }

const AppLayout: React.FC<AppLayoutProps> = () => {
  const [activeView, setActiveView] = useState<'chat' | 'history' | 'documents' | 'videos' | 'agents' | 'ml'>('chat');

  const {
    chats,
    handleNewChat,
    onSelectChat,
    currentChatId,
    currentChat,
    handleRenameChat,
    handleDeleteChat
  } = useAppContext();


  // --- DERIVED HANDLERS ---
  // These functions combine context logic with local state changes.

  // For the "New Chat" button
  const createNewChatAndSwitchView = () => {
    handleNewChat();
    setActiveView('chat');
  };

  // For selecting an existing chat from the history
  const selectChatAndSwitchView = (id: string) => {
    onSelectChat(id);
    setActiveView('chat');
  };

  // For navigating to non-chat views like "Documents"
  const handleNavigate = (view: 'chat' | 'history' | 'documents' | 'videos' | 'agents' | 'ml') => {
    setActiveView(view);
  };

  // Helper function to render the correct view in the main content area
  const renderActiveView = () => {
    switch (activeView) {
      case 'chat':
        // The key prop is essential for resetting the ChatWindow's state when the chat ID changes.
        return <ChatWindow key={currentChatId} onNewChat={createNewChatAndSwitchView} />;
      case 'history':
        return <ChatHistoryWindow
          onRenameChat={handleRenameChat}
          onDeleteChat={handleDeleteChat}
        />;
      case 'documents':
        return <DocumentView />;
      case 'videos':
        return <VideoView />;
      case 'agents':
        return <AgentView />;
      case 'ml':
        return <MLView />;
      default:
        // Default to the chat view if something goes wrong
        return <ChatWindow key={currentChatId} onNewChat={createNewChatAndSwitchView} />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gray-900 text-white overflow-hidden">
      <Sidebar
        chats={chats}
        onNewChat={createNewChatAndSwitchView}
        onSelectChat={selectChatAndSwitchView}
        onNavigate={handleNavigate}
        // Pass state down for UI purposes (e.g., highlighting the active chat)
        activeChat={currentChat}
        // Placeholder for settings
        onOpenSettings={() => alert('Settings clicked!')}
      />
      <main className="flex-1 h-full min-w-0">
        {renderActiveView()}
      </main>
    </div>
  );
};

export default AppLayout;