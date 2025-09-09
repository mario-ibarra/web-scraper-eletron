import React from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import ChatInput from '@shared/components/common/ChatInput';
import TopBar from '@shared/components/layout/TopBar'; // Import the new TopBar

const ChatWindow = () => {
  const { currentChat, handleSendMessage, handleNewChat } = useAppContext();

  // If no chat is selected, show a welcome screen
  if (!currentChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-900">
        <h1 className="text-2xl">Welcome to Your AI Assistant</h1>
        <p>Select a chat from the history or start a new one.</p>
        <button
          onClick={handleNewChat}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Start New Chat
        </button>
      </div>
    );
  }

  return (
    // ✅ This is the main flex container for the chat view. It takes up the full height.
    <div className="flex flex-col h-full bg-gray-900">
      <TopBar onOpenSettings={() => alert('Open Settings')} />

      {/* ✅ This is the message list. It will grow to fill available space and scroll internally. */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {currentChat.messages.length === 0 ? (
          <div className="text-center text-gray-500">
            Start the conversation by typing a message below.
          </div>
        ) : (
          currentChat.messages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xl lg:max-w-2xl px-4 py-2 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ✅ This is the input area. It will shrink to its content size and stick to the bottom. */}
      <div className="flex-shrink-0 p-4 border-t border-gray-700">
        <ChatInput
          onSend={handleSendMessage}
        // disabled={isStreaming} 
        />
      </div>
    </div>
  );
};

export default ChatWindow;