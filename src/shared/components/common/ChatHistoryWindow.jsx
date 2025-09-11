import React, { useState } from 'react';
import ChatHistoryTable from './ChatHistoryTable';
import ChatPreview from './ChatPreview';
import ConfirmationModal from './ConfirmationModal'; // ✅ Import your reusable modal
import { useAppContext } from '@core/contexts/AppContext';

const ChatHistoryWindow = ({ onRenameChat, onDeleteChat }) => {
  const { chats, currentChatId, onSelectChat } = useAppContext();
  const selectedChat = chats.find(c => c.id === currentChatId);

  const [showConfirm, setShowConfirm] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);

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
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white overflow-y-auto">
      <h2 className="text-lg font-bold mb-4">Chat History</h2>

      <ChatHistoryTable
        chats={chats}
        onSelectChat={onSelectChat}
        onRenameChat={onRenameChat}
        onDeleteChat={requestDeleteChat} // ✅ Pass the modal-triggering handler
      />

      <ChatPreview chat={selectedChat} />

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