// src/shared/components/common/ChatHistoryWindow.tsx
import React, { useState, useEffect, useRef } from 'react';
import ChatHistoryTable from './ChatHistoryTable';
import ConfirmationModal from './ConfirmationModal';
import { useAppContext } from '@core/contexts/AppContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import ExportButtons from './ExportButtons';

// Define the message structure
interface Message {
  role: string;
  content: string;
  images?: string[];
}

// Define the chat structure
interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
  tokenCount?: number;
  hidden?: boolean;
}

// Define component props
interface ChatHistoryWindowProps {
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
}

const ChatHistoryWindow: React.FC<ChatHistoryWindowProps> = ({ onRenameChat, onDeleteChat }) => {
  const {
    chats,
    currentChatId,
    onSelectChat,
    handleSendMessage,
    isStreaming,
    handleStopStream,
    handleDeleteChat,
    handleDeleteChats, // Use the batch delete function
  } = useAppContext();

  const selectedChat = chats.find(c => c.id === currentChatId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [showConfirm, setShowConfirm] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<string | null>(null);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [chatsToDelete, setChatsToDelete] = useState<string[]>([]);
  const [isTableVisible, setIsTableVisible] = useState(true); // State to control table visibility

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages, isStreaming]);

  const requestDeleteChat = (id: string) => {
    setChatToDelete(id);
    setShowConfirm(true);
  };

  const confirmDeleteChat = () => {
    if (chatToDelete) {
      onDeleteChat(chatToDelete);
    }
    setShowConfirm(false);
    setChatToDelete(null);
  };

  const cancelDeleteChat = () => {
    setShowConfirm(false);
    setChatToDelete(null);
  };

  // FIXED: Bulk delete function - now uses the batch delete
  const requestDeleteSelectedChats = (ids: string[]) => {
    setChatsToDelete(ids);
    setShowBulkDeleteConfirm(true);
  };

  const confirmDeleteSelectedChats = () => {
    // Use the batch delete function to delete all at once
    handleDeleteChats(chatsToDelete);

    setShowBulkDeleteConfirm(false);
    setChatsToDelete([]);
  };

  const cancelDeleteSelectedChats = () => {
    setShowBulkDeleteConfirm(false);
    setChatsToDelete([]);
  };

  const toggleTableVisibility = () => {
    setIsTableVisible(!isTableVisible);
  };

  return (
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white">
      {/* --- HEADER --- */}
      <h2 className="text-lg font-bold mb-4 flex-shrink-0">Chat History</h2>

      {/* --- HISTORY TABLE (with visibility toggle) --- */}
      <div className={`flex-shrink-0 border border-gray-700 rounded-lg mb-4 ${isTableVisible ? '' : 'hidden'}`}>
        <ChatHistoryTable
          chats={chats}
          onSelectChat={onSelectChat}
          onRenameChat={onRenameChat}
          onDeleteChat={requestDeleteChat}
          onDeleteSelectedChats={requestDeleteSelectedChats}
          activeChatId={currentChatId}
          isTableVisible={isTableVisible}
          onToggleTableVisibility={toggleTableVisibility}
        />
      </div>

      {/* Show button to expand table if it's hidden */}
      {!isTableVisible && (
        <div className="mb-4">
          <button
            onClick={toggleTableVisibility}
            className="flex items-center space-x-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm"
          >
            <span>Show Chat History</span>
          </button>
        </div>
      )}

      {/* --- MESSAGE LIST --- */}
      <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2">
        {selectedChat ? (
          selectedChat.messages?.map((msg, index) => (
            <ChatMessage
              key={`${selectedChat.id}-${index}`}
              role={msg.role}
              content={msg.content}
              images={msg.images}
            />
          ))
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500">
            <p>No chat selected. Select a chat from the history above.</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* --- ACTION BUTTONS FOOTER --- */}
      <div className="flex-shrink-0 py-2">
        <ExportButtons selectedChat={selectedChat} />
      </div>

      {/* --- CHAT INPUT --- */}
      <div className="flex-shrink-0 pt-2 border-t border-gray-700">
        <ChatInput
          isThinking={isStreaming}
          onSubmit={(text) => handleSendMessage(text, [])}
          onStop={handleStopStream}
        />
      </div>

      {/* Single Chat Delete Modal */}
      <ConfirmationModal
        isOpen={showConfirm}
        title="Delete Chat?"
        message="This will permanently remove the chat and its messages."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteChat}
        onCancel={cancelDeleteChat}
      />

      {/* Bulk Delete Modal */}
      <ConfirmationModal
        isOpen={showBulkDeleteConfirm}
        title="Delete Selected Chats?"
        message={`This will permanently remove ${chatsToDelete.length} chat(s) and their messages.`}
        confirmText="Delete All"
        cancelText="Cancel"
        onConfirm={confirmDeleteSelectedChats}
        onCancel={cancelDeleteSelectedChats}
      />
    </div>
  );
};

export default ChatHistoryWindow;