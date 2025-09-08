// src/shared/components/common/ChatInput.jsx
import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

const ChatInput = ({
  onSendMessage,
  isLoading = false,
  placeholder = "Type your message...",
  disabled = false,
  onFileSelect,
  className = ""
}) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !isLoading && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileSelect = (e) => {
    if (onFileSelect && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-2 p-4 bg-gray-800 rounded-lg border ${isFocused ? 'border-blue-500' : 'border-gray-700'} ${className}`}
    >
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={isLoading || disabled}
          className="flex-1 bg-gray-700 text-white p-3 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 max-h-50"
          rows={1}
        />

        <div className="flex flex-col gap-2">
          {onFileSelect && (
            <label className="cursor-pointer bg-gray-600 hover:bg-gray-500 text-white p-2 rounded-lg transition-colors">
              <PlusIcon className="h-5 w-5" />
              <input
                type="file"
                onChange={handleFileSelect}
                className="hidden"
                accept="image/*,application/pdf,.txt"
              />
            </label>
          )}

          <button
            type="submit"
            disabled={!message.trim() || isLoading || disabled}
            className={`bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors ${(!message.trim() || isLoading || disabled) ? 'opacity-50 cursor-not-allowed' : ''
              }`}
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          <span>AI is thinking...</span>
        </div>
      )}
    </form>
  );
};

export default ChatInput;
