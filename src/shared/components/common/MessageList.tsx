// src/shared/components/common/MessageList.tsx
import React, { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown'; // <-- Import
import remarkGfm from 'remark-gfm';        // <-- Import
import CodeBlock from './CodeBlock';         // <-- Import our custom component

// Define message structure
interface Message {
  type: 'user' | 'assistant';
  content: string;
}

// Define component props
interface MessageListProps {
  messages: Message[];
  isThinking: boolean;
}

const MessageList: React.FC<MessageListProps> = ({ messages, isThinking }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-grow p-4 overflow-y-auto">
      <div className="flex flex-col space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-xl lg:max-w-3xl px-4 py-2 rounded-lg shadow-md text-left ${msg.type === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'
                }`}
            >
              {/* --- REPLACE THE OLD DIV WITH THIS --- */}
              <div className="prose prose-invert prose-sm max-w-none"> {/* Prose classes for nice styling */}
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code: CodeBlock, // Tell ReactMarkdown to use our component for ```code``` blocks
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
              {/* {msg.type === 'assistant' && isThinking && index === messages.length - 1 && (
                <span className="animate-pulse"> ▍</span>
              )} */}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

export default MessageList;