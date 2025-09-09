// src/features/chat/components/ChatWindow.jsx
import React, { useEffect, useRef } from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import MessageList from '@shared/components/common/MessageList';
import ChatInput from '@shared/components/common/ChatInput';

const ChatWindow = () => {
  const { activeChat, handleSendMessage, isLoading } = useAppContext();
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  if (!activeChat) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-gray-500">
        <p>Select a conversation from the sidebar</p>
        <p className="mt-2 text-sm">or click "New Chat" to begin.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4">
        <MessageList messages={activeChat.messages} />
        <div ref={messagesEndRef} />
      </div>

      <div className="p-2 border-t border-gray-700 flex-shrink-0">
        <ChatInput onSend={handleSendMessage} disabled={isLoading} />
        {isLoading && <p className="text-xs text-gray-400 mt-2 text-center animate-pulse">AI is thinking...</p>}
      </div>
    </div>
  );
};

export default ChatWindow;