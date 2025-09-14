import React, { useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import ChatInput from '@shared/components/common/ChatInput';
import TopBar from '@shared/components/layout/TopBar';
import ChatMessage from '@shared/components/common/ChatMessage';
import ChatInputToolbar from '@shared/components/common/ChatInputToolbar'; // Import the new toolbar
import { useTextToSpeech } from '@core/hooks/useTextToSpeech'; // Import the new hook

const ChatWindow = ({ onNewChat }) => {
  const { currentChat, handleSendMessage, isStreaming, handleStopStream } = useAppContext();
  const { isSpeaking, speak, stop } = useTextToSpeech();

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, isStreaming]);

  // Memoize the last AI message to prevent re-calculations on every render
  const lastAiMessageText = useMemo(() => {
    if (!currentChat?.messages) return null;
    const aiMessages = currentChat.messages.filter(msg => msg.role !== 'user' && msg.content);
    return aiMessages.length > 0 ? aiMessages[aiMessages.length - 1].content : null;
  }, [currentChat?.messages]);

  const handleListenClick = () => {
    if (isSpeaking) {
      stop();
    } else if (lastAiMessageText) {
      speak(lastAiMessageText);
    }
  };

  const handleImageUpload = async () => {
    if (window.electronAPI) {
      const result = await window.electronAPI.openImageDialog();
      if (!result.canceled && result.file) {
        // You'll need to update handleSendMessage in your context to accept images
        // For example: handleSendMessage("Describe this image", [result.file.base64]);
        const { base64, mimeType } = result.file;
        const imageSrc = `data:${mimeType};base64,${base64}`;

        // This is a placeholder for the real implementation in your AppContext
        // It should add the image to the message object.
        console.log("Image selected. Sending to context...");
        handleSendMessage("Describe this image for me.", [imageSrc]);
      }
    }
  };

  /* No chat selected → welcome screen */
  if (!currentChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-900">
        <h1 className="text-2xl">Welcome to Your AI Assistant</h1>
        <p>Select a chat from the history or start a new one.</p>
        <button onClick={onNewChat} className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
          Start New Chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <TopBar onOpenSettings={() => alert('Open Settings')} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {currentChat?.messages?.map((msg, index) => (
          // IMPORTANT: Your ChatMessage component will need to be updated
          // to render an <img> tag if msg.images exists.
          <ChatMessage key={`${currentChat.id}-${index}`} role={msg.role} content={msg.content} images={msg.images} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area now contains the toolbar AND the input */}
      <div className="flex-shrink-0 p-4 border-t border-gray-700">
        {/* ✅ Our new, reusable toolbar is here! */}
        <ChatInputToolbar
          onListenClick={handleListenClick}
          isSpeaking={isSpeaking}
          canListen={!isStreaming && !!lastAiMessageText}
          onImageUpload={handleImageUpload}
          showImageUpload={true} // Explicitly show the button in this window
        />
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