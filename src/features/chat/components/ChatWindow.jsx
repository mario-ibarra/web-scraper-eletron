// src/features/chat/components/ChatWindow.jsx
import React, { useEffect, useRef } from 'react';

import { useAppContext } from '@core/contexts/AppContext';
import ChatInput from '@shared/components/common/ChatInput';
import TopBar from '@shared/components/layout/TopBar';
import ChatMessage from '@shared/components/common/ChatMessage';

const ChatWindow = ({ onNewChat }) => {
  const {
    currentChat,
    handleSendMessage,
    isStreaming,
    handleStopStream,
  } = useAppContext();

  const scrollRef = useRef(null);

  /* Scroll to the bottom whenever a new message arrives */
  useEffect(() => {
    if (scrollRef.current && currentChat?.messages) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentChat?.messages]);

  /* No chat selected → welcome screen */
  if (!currentChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-900">
        <h1 className="text-2xl">Welcome to Your AI Assistant</h1>
        <p>Select a chat from the history or start a new one.</p>
        <button
          onClick={onNewChat}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Start New Chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <TopBar onOpenSettings={() => alert('Open Settings')} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {currentChat?.messages?.map((msg, index) => (
          <ChatMessage key={index} role={msg.role} content={msg.content} />
        ))}
      </div>

      <div className="flex-shrink-0 p-4 border-t border-gray-700">
        <ChatInput
          isThinking={isStreaming}
          onSubmit={handleSendMessage}
          onStop={handleStopStream}
        />
      </div>
    </div>
  );
};

export default ChatWindow;
