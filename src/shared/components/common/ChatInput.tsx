// src/shared/components/common/ChatInput.tsx
import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, StopCircleIcon } from '@heroicons/react/24/solid'; // Using solid for more visual weight

// Define component props
interface ChatInputProps {
  onSubmit: (text: string) => void;
  isThinking: boolean;
  onStop: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSubmit, isThinking, onStop }) => {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-sizing textarea effect
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  }, [inputValue]);

  // ✅ FIX: Auto-focus the textarea when the AI is done responding.
  useEffect(() => {
    if (!isThinking && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isThinking]); // This effect runs whenever `isThinking` changes.

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() && !isThinking) {
      onSubmit(inputValue);
      setInputValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any); // Type assertion to match form event
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative">
      <textarea
        ref={textareaRef}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type your message here..."
        rows={1}
        disabled={isThinking}
        // ✅ FIX: Add padding on the right to make space for the buttons
        className="w-full p-3 pr-24 bg-gray-800 border border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:outline-none text-white disabled:opacity-60 transition-all duration-150"
        style={{ maxHeight: '250px' }}
      />
      {/* ✅ FIX: Container for buttons, absolutely positioned on the right */}
      <div className="absolute right-3 bottom-2.5 flex items-center gap-2">
        {isThinking && (
          <button
            type="button" // Important: type="button" to prevent form submission
            onClick={onStop}
            className="p-1 text-gray-400 hover:text-white"
            title="Stop generating"
          >
            <StopCircleIcon className="h-7 w-7 text-red-500 hover:text-red-400" />
          </button>
        )}
        <button
          type="submit"
          disabled={isThinking || !inputValue.trim()}
          className="p-2 bg-blue-600 rounded-full text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors"
          title="Send message"
        >
          <PaperAirplaneIcon className="h-5 w-5" />
        </button>
      </div>
    </form>
  );
};

export default ChatInput;