import React, { useState } from 'react';
import { useAppContext } from '@core/contexts/AppContext';

// Import your main components
import Sidebar from './Sidebar';
import ChatView from '@features/chat/components/ChatView';
import ChatWindow from '@features/chat/components/ChatWindow';
import ChatHistory from '@shared/components/common/ChatHistory';
import DocumentView from '@features/documents/DocumentView';
import VideoView from '@features/videos/VideoView';
import AgentView from '@features/agents/AgentView';
import MLView from '@features/ml/MLView';
// Import other views as you create them...

const AppLayout = () => {
  // ✅ This state determines which main component is visible
  const [activeView, setActiveView] = useState('chat'); // 'chat' is the default view

  // ✅ Get all the chat logic from our central context "brain"
  const { handleNewChat, currentChat, onSelectChat } = useAppContext();

  // ✅ This is the function that was missing. It will be passed to the Sidebar.
  const handleNavigate = (view) => {
    setActiveView(view);
  };

  // ✅ Create a new function that does TWO things: creates a new chat AND switches the view.
  const handleNewChatAndNavigate = () => {
    handleNewChat();
    setActiveView('chat'); // Switch to the chat window after creating a new chat
  };

  // A helper function to decide which component to render
  const renderActiveView = () => {
    switch (activeView) {
      case 'chat':
        return <ChatWindow />;
      case 'history':
        return <ChatHistory />;
      case 'documents':
        return <DocumentView />;
      case 'videos':
        return <VideoView />
      case 'agents':
        return <AgentView />
      case 'ml':
        return <MLView />
      default:
        return <ChatWindow />;
    }
  };

  return (
    // ✅ Use h-screen and overflow-hidden on the top-level container to prevent scrolling
    <div className="flex h-screen w-screen bg-gray-900 text-white overflow-hidden">
      <Sidebar
        onNewChat={handleNewChatAndNavigate}
        onNavigate={handleNavigate}
        onOpenSettings={() => alert('Settings clicked!')}
        activeChat={currentChat}
        // ✅ The onSelectChat prop for the sidebar now also ensures the view is correct
        onSelectChat={(id) => {
          onSelectChat(id);

          setActiveView('chat');
        }}
      />
      <main className="flex-1 h-full">
        {renderActiveView()}
      </main>
    </div>
  );
};

export default AppLayout;