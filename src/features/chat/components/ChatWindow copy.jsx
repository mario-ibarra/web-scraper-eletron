// src/features/chat/components/ChatWindow.jsx
import React from 'react';
import { useEffect, useRef } from 'react';

import { useAppContext } from '@core/contexts/AppContext';
import ChatInput from '@shared/components/common/ChatInput';
import TopBar from '@shared/components/layout/TopBar';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from '@shared/components/common/CodeBlock';

const ChatWindow = ({ onNewChat }) => {
  const {
    currentChat,
    handleSendMessage,
    isStreaming,
    handleStopStream
  } = useAppContext();

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current && currentChat?.messages) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentChat?.messages]);

  // If no chat is selected, show the welcome screen
  if (!currentChat) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-900">
        <h1 className="text-2xl">Welcome to Your AI Assistant</h1>
        <p>Select a chat from the history or start a new one.</p>
        <button
          onClick={onNewChat}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
        >
          Start New Chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-900">
      <TopBar onOpenSettings={() => alert('Open Settings')} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {currentChat?.messages?.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex-shrink-0 p-6 h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${msg.role === 'user' ? 'bg-blue-500 order-2' : 'bg-gray-600'}`}>
              {msg.role === 'user' ? 'You' : 'AI'}
            </div>

            <div className={`max-w-xl lg:max-w-3xl rounded-lg ${msg.role === 'user'
                ? 'bg-blue-600 text-white order-1 px-4 py-2'
                : 'bg-gray-700 text-gray-200 px-4 py-2'
              } prose prose-invert max-w-none`}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{ code: CodeBlock }}
              >
                {msg.content}
              </ReactMarkdown>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-shrink-0 p-4 border-t border-gray-700">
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