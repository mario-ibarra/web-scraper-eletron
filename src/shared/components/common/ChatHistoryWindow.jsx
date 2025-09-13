import React, { useState, useEffect, useRef } from 'react';
import ChatHistoryTable from './ChatHistoryTable';
import ConfirmationModal from './ConfirmationModal';
import { useAppContext } from '@core/contexts/AppContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { DocumentArrowDownIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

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

  // Effect for smooth scrolling to the latest message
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

  const handleCopyToClipboard = () => {
    if (!selectedChat || selectedChat.messages.length === 0) {
      alert("No content to copy.");
      return;
    }
    const chatContent = selectedChat.messages
      .map(msg => `${msg.role === 'user' ? 'You' : 'AI'}:\n${msg.content}`)
      .join('\n\n---\n\n');

    navigator.clipboard.writeText(chatContent).then(() => {
      alert("Chat content copied to clipboard!");
    }).catch(err => {
      console.error("Failed to copy text: ", err);
      alert("Failed to copy chat to clipboard.");
    });
  };

  return (
    // The main container uses flex-col and h-full to enable the sticky footer layout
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

      {/* --- MESSAGE LIST (This is the growing part) --- */}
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
      <div className="flex-shrink-0 py-2 flex items-center gap-3">
        {/* <p className="text-sm text-gray-400 mr-auto">Actions:</p> */}
        <p className="text-sm text-gray-400 mr-auto">Export as:</p>
        <button
          onClick={handleCopyToClipboard}
          disabled={!selectedChat}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ClipboardDocumentIcon className="h-4 w-4" />
          Copy
        </button>
        <div className="h-5 w-px bg-gray-600" /> {/* Visual separator */}
        
        <button
          onClick={() => handleExport('Markdown')}
          disabled={!selectedChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DocumentArrowDownIcon className="h-4 w-4" />
          MD
        </button>
        <button
          onClick={() => handleExport('TXT')}
          disabled={!selectedChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DocumentArrowDownIcon className="h-4 w-4" />
          TXT
        </button>
        <button
          onClick={() => handleExport('PDF')}
          disabled={!selectedChat}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-white bg-gray-600 rounded-md hover:bg-gray-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <DocumentArrowDownIcon className="h-4 w-4" />
          PDF
        </button>
      </div>

      {/* --- CHAT INPUT (The final sticky element) --- */}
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