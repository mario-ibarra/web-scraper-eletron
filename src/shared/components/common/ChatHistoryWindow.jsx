import React, { useState, useEffect, useRef } from 'react';
import ChatHistoryTable from './ChatHistoryTable';
import ConfirmationModal from './ConfirmationModal';
import { useAppContext } from '@core/contexts/AppContext';

// We need these components here to build the full chat view
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';

const ChatHistoryWindow = ({ onRenameChat, onDeleteChat }) => {
  const {
    chats,
    currentChatId,
    onSelectChat, // This is crucial to change the globally active chat
    handleSendMessage, // We need this for the ChatInput
    isStreaming,       // And this
    handleStopStream,  // And this
  } = useAppContext();

  // Find the currently selected chat to display its messages
  const selectedChat = chats.find(c => c.id === currentChatId);

  // Modal State
  const [showConfirm, setShowConfirm] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);

  // Smooth scrolling for the message list
  const messagesEndRef = useRef(null);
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

  const handleExport = (format) => {
    if (!selectedChat) {
      alert("Please select a chat to export.");
      return;
    }
    alert(`Exporting chat "${selectedChat.title}" as ${format}... (logic to be implemented)`);
  };

  return (
    // ✅ 1. The root is a flex-col that takes up the full height. This is the key.
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white">
      {/* --- HEADER --- */}
      <h2 className="text-lg font-bold mb-4 flex-shrink-0">Chat History</h2>

      {/* --- HISTORY TABLE --- */}
      {/* This section has a natural height and won't grow */}
      <div className="flex-shrink-0 border border-gray-700 rounded-lg">
        <ChatHistoryTable
          chats={chats}
          onSelectChat={onSelectChat} // When a chat is clicked, update the global context
          onRenameChat={onRenameChat}
          onDeleteChat={requestDeleteChat}
          activeChatId={currentChatId} // Highlight the globally active chat
        />
      </div>

      {/* ✅ 2. This is the magic. The message list grows to fill ALL available space. */}
      {/* It pushes everything below it to the bottom of the screen. */}
      <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2">
        {selectedChat ? (
          selectedChat.messages.map((msg, index) => (
            <ChatMessage key={index} role={msg.role} content={msg.content} />
          ))
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500">
            <p>Select a chat from the history to continue the conversation.</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ✅ 3. The action buttons are a non-growing footer, now above the input */}
      <div className="flex-shrink-0 py-2 flex items-center justify-end gap-3">
        <p className="text-sm text-gray-400 mr-auto">Actions:</p>
        <button
          onClick={() => handleExport('Markdown')}
          disabled={!selectedChat}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DocumentArrowDownIcon className="h-4 w-4" />
          Export Markdown
        </button>
      </div>


      {/* ✅ 4. The ChatInput is the final, non-growing footer, stuck at the bottom. */}
      <div className="flex-shrink-0 pt-2 border-t border-gray-700">
        <ChatInput
          isThinking={isStreaming}
          // The ChatInput will send a message to the currently selected chat
          onSubmit={handleSendMessage}
          onStop={handleStopStream}
        />
      </div>

      {/* Modal remains unaffected by layout */}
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