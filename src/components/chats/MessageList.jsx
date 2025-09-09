// src/shared/components/common/MessageList.jsx

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { UserIcon, SparklesIcon } from '@heroicons/react/24/solid';
import CodeBlock from '@shared/components/common/CodeBlock'; // Make sure this path is correct

const Message = ({ role, content }) => {
  const isUser = role === 'user';

  return (
    <div className={`flex items-start gap-4 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-blue-600' : 'bg-gray-600'}`}>
        {isUser ? (
          <UserIcon className="h-5 w-5 text-white" />
        ) : (
          <SparklesIcon className="h-5 w-5 text-white" />
        )}
      </div>
      <div className={`p-4 rounded-lg max-w-2xl ${isUser ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
        <div className="prose prose-invert prose-sm max-w-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code: CodeBlock, // Use your custom component for code blocks
            }}
          >
            {content}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
};


const MessageList = ({ messages = [] }) => {
  if (!messages || messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500">
        <p>Start the conversation by typing a message below.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-6">
      {messages.map((msg, index) => (
        <Message key={index} role={msg.role} content={msg.content} />
      ))}
    </div>
  );
};

export default MessageList;