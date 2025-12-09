// src/shared/components/layout/AppLayout.tsx
import React, { useState } from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import {
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from '@heroicons/react/24/solid';

// Import layout components
import Sidebar from './Sidebar';
import TopBar from './TopBar';

// Import feature views
import ChatWindow from '@features/chat/components/ChatWindow';
import ChatHistoryWindow from '@shared/components/common/ChatHistoryWindow';
import DocumentView from '@features/documents/DocumentView';
import VideoView from '@features/videos/VideoView';
import AgentView from '@features/agents/AgentView';
import MLView from '@features/ml/MLView';
import JobScraperView from '@features/jobs/JobScraperView';
import AppSettingsView from '@features/settings/AppSettingsView'
import LLMSettingsView from '@features/settings/LLMSettingsView';


interface AppLayoutProps { }

const AppLayout: React.FC<AppLayoutProps> = () => {
  const [activeView, setActiveView] = useState<'chat' | 'history' | 'documents' | 'videos' | 'agents' | 'ml' | 'jobs' | 'settings' | 'llm-settings'>('chat');
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  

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

  const handleNavigate = (view: 'chat' | 'history' | 'documents' | 'videos' | 'agents' | 'ml' | 'jobs' | 'settings' | 'llm-settings') => {
    setActiveView(view);
  };
  const toggleSettings = () => {
    setActiveView('settings');
  };

  const toggleLLMSettings = () => {
    setActiveView('llm-settings');
  };


  const toggleSidebar = () => { // 👈 Add this function
    setIsSidebarOpen(!isSidebarOpen);
  };

  const renderActiveView = () => {
    console.log('Active View:', activeView);
    switch (activeView) {
      case 'chat':
        return <ChatWindow key={currentChatId} onNewChat={createNewChatAndSwitchView} />;
      case 'history':
        return (
          <ChatHistoryWindow
            onRenameChat={handleRenameChat}
            onDeleteChat={handleDeleteChat}
          />
        );
      case 'documents':
        return <DocumentView />;
      case 'videos':
        return <VideoView />;
      case 'agents':
        return <AgentView />;
      case 'ml':
        return <MLView />;
      case 'jobs':
        return <JobScraperView />;
      case 'settings':
        return <AppSettingsView isOpen={true} onClose={() => setActiveView('chat')} />

      case 'llm-settings':
        return <LLMSettingsView isOpen={true} onClose={() => setActiveView('chat')} />;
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
          activeView={activeView}
          onOpenSettings={() => setActiveView('settings')}
          onToggleSidebar={toggleSidebar}
          onToggleLLMSettings={() =>
            setActiveView(activeView === 'llm-settings' ? 'chat' : 'llm-settings')
          }
        />


        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          {renderActiveView()}
        </main>
      </div>

      
    </div>
  );
};

export default AppLayout;