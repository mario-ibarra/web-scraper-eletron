// src/shared/components/common/ChatInput.jsx
import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';


const ChatInput = ({ onSubmit, disabled = false }) => {
 
  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef(null);

 
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'; // Reset height
     
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [prompt]);

  useEffect(() => {
    if (typeof onSubmit !== 'function') {
      console.error('ChatInput: onSubmit is not a function');
    }
  }, [onSubmit]);

  // ✅ This is the single, correct submit handler.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !disabled) {
      onSubmit(prompt.trim()); // ✅ Corrected from `onSend`
      setPrompt('');
    }
  };


  // ✅ This correctly calls our new `handleSubmit` function.
  const handleKeyDown = (e) => {
    // Send on Enter, but allow new lines with Shift+Enter
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-3 p-2 bg-gray-800 rounded-lg border border-gray-700">
      <textarea
        ref={textareaRef}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type your message..."
        disabled={disabled}
        className="flex-1 bg-transparent text-white p-2 rounded-lg resize-none focus:outline-none placeholder-gray-500"
        rows={1}
      />
      <button
        type="submit"
        disabled={!prompt.trim() || disabled}
        className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Send message"
      >
        <PaperAirplaneIcon className="h-5 w-5" />
      </button>
    </form>
  );
};

export default ChatInput;

