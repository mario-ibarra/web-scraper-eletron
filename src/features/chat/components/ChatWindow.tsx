// src/features/chat/components/ChatWindow.tsx
import React, { useEffect, useRef, useMemo, useState } from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import ChatInput from '@shared/components/common/ChatInput';
import TopBar from '@shared/components/layout/TopBar';
import ChatMessage from '@shared/components/common/ChatMessage';
import ChatInputToolbar from '@shared/components/common/ChatInputToolbar';
import { useTextToSpeech } from '@/core/hooks/useTextToSpeech';
import { XCircleIcon } from '@heroicons/react/24/solid'; // For the remove image button
import toast from 'react-hot-toast';

// Define the structure of a message (adjust based on your actual data)
interface Message {
  role: string;
  content: string;
  images?: string[];
}

// Define the structure of a chat
interface Chat {
  id: string;
  title: string;
  messages?: Message[];
  createdAt?: string;
  updatedAt?: string;
}

// Define component props
interface ChatWindowProps {
  onNewChat?: () => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ onNewChat }) => {
  const { currentChat, handleSendMessage, isStreaming, handleStopStream } = useAppContext();
  const { isSpeaking, speak, stop } = useTextToSpeech();

  // ✅ FIX: Create state to hold the image that is "staged" for the next message.
  const [stagedImage, setStagedImage] = useState<string | null>(null); // Will be a Base64 Data URL

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentChat?.messages, isStreaming]);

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

  // ✅ FIX: This function now ONLY stages the image, it does not send a message.
  const handleImageUpload = async () => {
    try {
      if (!window.electronAPI) {
        throw new Error('Image upload is not supported in this environment');
      }
      const result = await window.electronAPI.openImageDialog();
      if (!result.canceled && result.file) {
        const { base64, mimeType } = result.file;
        const imageSrc = `data:${mimeType};base64,${base64}`;
        setStagedImage(imageSrc);
      }
    } catch (error) {
      console.error('Failed to upload image:', error);
      toast.error('Failed to upload image')
    }
  };

  // ✅ FIX: This new function is passed to ChatInput. It sends both the text and the staged image.
  const handleSubmitMessage = (text: string) => {
    // Pass the text, and if a staged image exists, pass it in an array.
    handleSendMessage(text, stagedImage ? [stagedImage] : []);
    // Clear the staged image after sending.
    setStagedImage(null);
  };

  /* No chat selected → welcome screen */
  if (!currentChat) {
    // ... (This part is unchanged)
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-900">
        <h1 className="text-2xl">Welcome to Your AI Assistant</h1>
        <p>Select a chat from the history or start a new one.</p>
        {onNewChat && (
          <button
            onClick={onNewChat}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Start New Chat
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <TopBar onOpenSettings={() => alert('Open Settings')} />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {currentChat?.messages?.map((msg, index) => (
          <ChatMessage
            key={`${currentChat.id}-${index}`}
            role={msg.role}
            content={msg.content}
            images={msg.images}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0 p-4 border-t border-gray-700">
        <ChatInputToolbar
          onListenClick={handleListenClick}
          isSpeaking={isSpeaking}
          canListen={!isStreaming && !!lastAiMessageText}
          onImageUpload={handleImageUpload}
          showImageUpload={true}
        />

        {/* ✅ FIX: Add a preview for the staged image. */}
        {stagedImage && (
          <div className="relative inline-block mb-2">
            <img src={stagedImage} alt="Staged upload" className="h-20 w-20 object-cover rounded-md" />
            <button
              onClick={() => setStagedImage(null)}
              className="absolute -top-2 -right-2 bg-gray-800 rounded-full text-white hover:text-red-500"
              title="Remove image"
            >
              <XCircleIcon className="h-6 w-6" />
            </button>
          </div>
        )}

        <ChatInput
          isThinking={isStreaming}
          onSubmit={handleSubmitMessage} // Pass our new handler to the input
          onStop={handleStopStream}
        />
      </div>
    </div>
  );
};

export default ChatWindow;