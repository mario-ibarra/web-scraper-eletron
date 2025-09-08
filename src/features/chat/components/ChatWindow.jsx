// src/features/chat/components/ChatWindow.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import MessageList from '@shared/components/common/MessageList';
import ChatInput from '@shared/components/common/ChatInput';
import ModelSelector from '@shared/components/common/ModelSelector';

const ChatWindow = () => {
  const {
    activeChat,
    handleSendMessage,
    isLoading,
    selectedModel,
    setSelectedModel,
    handleNewChat,
    handleSelectChat,
    handleDeleteChat,
    handleRenameChat
  } = useAppContext();

  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages]);

  const handleSend = (message) => {
    if (message.trim() && !isLoading) {
      handleSendMessage(message.trim());
      setInputValue('');
    }
  };

  const handleNewConversation = () => {
    handleNewChat();
  };

  // If no active chat, create a new one
  useEffect(() => {
    if (!activeChat) {
      handleNewChat();
    }
  }, [activeChat, handleNewChat]);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">AI Chat</h1>
          <button
            onClick={handleNewConversation}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
          >
            New Chat
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeChat ? (
          <MessageList
            messages={activeChat.messages}
            isLoading={isLoading}
            onRegenerate={handleSendMessage}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            Loading chat...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-gray-700">
        <ChatInput
          onSendMessage={handleSend}
          isLoading={isLoading}
          placeholder="Type your message..."
        />
        <div className="mt-2">
          <ModelSelector
            onModelChange={setSelectedModel}
          />
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;