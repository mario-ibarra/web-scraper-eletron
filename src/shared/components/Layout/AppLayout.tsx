// src/shared/components/layout/AppLayout.tsx
import React, { useState } from 'react';
import { useAppContext } from '@core/contexts/AppContext';

// Import layout components
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import SettingsSidebarRight from './SettingsSidebarRight';

// Import feature views
import ChatWindow from '@features/chat/components/ChatWindow';
import ChatHistoryWindow from '@shared/components/common/ChatHistoryWindow';
import DocumentView from '@features/documents/DocumentView';
import VideoView from '@features/videos/VideoView';
import AgentView from '@features/agents/AgentView';
import MLView from '@features/ml/MLView';

interface AppLayoutProps { }

const AppLayout: React.FC<AppLayoutProps> = () => {
  const [activeView, setActiveView] = useState<'chat' | 'history' | 'documents' | 'videos' | 'agents' | 'ml'>('chat');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // 👈 Add this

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
  const createNewChatAndSwitchView = () => {
    handleNewChat();
    setActiveView('chat');
  };

  const selectChatAndSwitchView = (id: string) => {
    onSelectChat(id);
    setActiveView('chat');
  };

  const handleNavigate = (view: 'chat' | 'history' | 'documents' | 'videos' | 'agents' | 'ml') => {
    setActiveView(view);
  };

  const toggleSettings = () => {
    setIsSettingsOpen(!isSettingsOpen);
  };

  const toggleSidebar = () => { // 👈 Add this function
    setIsSidebarOpen(!isSidebarOpen);
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'chat':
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
        return <ChatWindow key={currentChatId} onNewChat={createNewChatAndSwitchView} />;
    }
  };

  return (
    <div className="flex h-screen w-screen bg-gray-900 text-white overflow-hidden">
      {/* Sidebar with toggle */}
      {isSidebarOpen && ( // 👈 Add conditional rendering
        <Sidebar
          chats={chats}
          onNewChat={createNewChatAndSwitchView}
          onSelectChat={selectChatAndSwitchView}
          onNavigate={handleNavigate}
          activeChat={currentChat}
          onOpenSettings={toggleSettings}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* TopBar with sidebar toggle */}
        <TopBar
          onOpenSettings={toggleSettings}
          onToggleSidebar={toggleSidebar} // 👈 Pass the toggle function
        />

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Settings Sidebar */}
      <SettingsSidebarRight
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};

export default AppLayout;