// src/shared/components/common/ChatHistoryWindow.jsx
import React from 'react';
import ChatHistoryTable from './ChatHistoryTable';
import ChatPreview from './ChatPreview';
import { useAppContext } from '@core/contexts/AppContext';

const ChatHistoryWindow = ({ onRenameChat, onDeleteChat }) => {
  const { chats, currentChatId, onSelectChat } = useAppContext();
  const selectedChat = chats.find(c => c.id === currentChatId);

  return (
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white overflow-y-auto">
      <h2 className="text-lg font-bold mb-4">Chat History</h2>
      <ChatHistoryTable
        chats={chats}
        onSelectChat={onSelectChat}
        onRenameChat={onRenameChat}
        onDeleteChat={onDeleteChat}
      />
      <ChatPreview chat={selectedChat} />
    </div>
  );
};

export default ChatHistoryWindow;