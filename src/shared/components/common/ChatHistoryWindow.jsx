import React, { useState, useEffect, useRef } from 'react';
import ChatHistoryTable from './ChatHistoryTable';
import ConfirmationModal from './ConfirmationModal';
import { useAppContext } from '@core/contexts/AppContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import ExportButtons from './ExportButtons'; 

const ChatHistoryWindow = ({ onRenameChat, onDeleteChat }) => {
  const {
    chats,
    currentChatId,
    onSelectChat,
    handleSendMessage,
    isStreaming,
    handleStopStream,
  } = useAppContext();

  const selectedChat = chats.find(c => c.id === currentChatId);
  const messagesEndRef = useRef(null);

  const [showConfirm, setShowConfirm] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChat?.messages, isStreaming]);

  const requestDeleteChat = (id) => {
    setChatToDelete(id);
    setShowConfirm(true);
  };

  const confirmDeleteChat = () => {
    onDeleteChat(chatToDelete);
    setShowConfirm(false);
    setChatToDelete(null);
  };

  const cancelDeleteChat = () => {
    setShowConfirm(false);
    setChatToDelete(null);
  };

  return (
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white">
      {/* --- HEADER --- */}
      <h2 className="text-lg font-bold mb-4 flex-shrink-0">Chat History</h2>

      {/* --- HISTORY TABLE --- */}
      <div className="flex-shrink-0 border border-gray-700 rounded-lg">
        <ChatHistoryTable
          chats={chats}
          onSelectChat={onSelectChat}
          onRenameChat={onRenameChat}
          onDeleteChat={requestDeleteChat}
          activeChatId={currentChatId}
        />
      </div>

      {/* --- MESSAGE LIST --- */}
      <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2">
        {selectedChat ? (
          selectedChat.messages.map((msg, index) => (
            <ChatMessage key={`${selectedChat.id}-${index}`} role={msg.role} content={msg.content} />
          ))
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500">
            <p>Select a chat from the history to continue the conversation.</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* --- ACTION BUTTONS FOOTER --- */}
      {/* ✅ This is now beautifully clean and simple */}
      {/* <div className="flex-shrink-0 py-2">
        <ChatActionsBar chat={selectedChat} />
      </div> */}
      <div className="flex-shrink-0 py-2">
        <ExportButtons selectedChat={selectedChat} />
      </div>

      {/* --- CHAT INPUT --- */}
      <div className="flex-shrink-0 pt-2 border-t border-gray-700">
        <ChatInput
          isThinking={isStreaming}
          onSubmit={handleSendMessage}
          onStop={handleStopStream}
        />
      </div>

      {/* Modal is unaffected by layout */}
      <ConfirmationModal
        isOpen={showConfirm}
        title="Delete Chat?"
        message="This will permanently remove the chat and its messages."
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={confirmDeleteChat}
        onCancel={cancelDeleteChat}
      />
    </div>
  );
};

export default ChatHistoryWindow;