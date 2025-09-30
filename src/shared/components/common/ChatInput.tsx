// src/shared/components/common/ChatInput.tsx
import React, { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, StopIcon } from '@heroicons/react/24/solid';

interface ChatInputProps {
  isThinking: boolean;
  onSubmit: (text: string) => void;
  onStop: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ isThinking, onSubmit, onStop }) => {
  const [input, setInput] = useState<string>('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      // Auto-resize textarea
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isThinking) {
      onSubmit(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isThinking ? "AI is thinking..." : "Type your message... (Press Enter to send, Shift+Enter for new line)"}
        disabled={isThinking}
        className="flex-1 bg-gray-700 text-white rounded-lg p-3 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none min-h-[44px] max-h-[150px]"
        rows={1}
      />
      <div className="flex flex-col gap-1">
        {isThinking ? (
          <button
            type="button"
            onClick={onStop}
            className="p-3 bg-red-600 hover:bg-red-700 rounded-lg text-white disabled:opacity-50"
            title="Stop response"
          >
            <StopIcon className="h-5 w-5" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim() || isThinking}
            className="p-3 bg-blue-600 hover:bg-blue-700 rounded-lg text-white disabled:opacity-50"
            title="Send message"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
          </button>
        )}
      </div>
    </form>
  );
};

export default ChatInput;