// src/shared/components/common/ChatMessage.tsx
import React, { useEffect, useRef } from 'react';

interface ChatMessageProps {
  role: string;
  content: string;
  images?: string[];
}

const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, images }) => {
  if (role === 'assistant') {
    console.log("Raw AI Response:", JSON.stringify(content));
  }
  const messageRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when content changes
  useEffect(() => {
    if (messageRef.current) {
      messageRef.current.scrollTop = messageRef.current.scrollHeight;
    }
  }, [content]);

  const isUser = role === 'user';
  const isAssistant = role === 'assistant';

  return (
    <div
      ref={messageRef}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div
        className={`max-w-4xl rounded-lg p-4 ${isUser
            ? 'bg-blue-600 text-white ml-10'
            : isAssistant
              ? 'bg-gray-700 text-white mr-10'
              : 'bg-gray-800 text-gray-300 mr-10'
          }`}
      >
        <div className="font-semibold mb-1">
          {isUser ? 'You' : isAssistant ? 'AI Assistant' : role}
        </div>
        <div className="whitespace-pre-wrap break-words">
          {content}
        </div>
        {images && images.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {images.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Uploaded ${index}`}
                className="max-w-xs max-h-32 rounded-md"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;