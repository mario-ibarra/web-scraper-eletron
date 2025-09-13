import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from '@shared/components/common/CodeBlock';

const ChatMessage = ({ role, content }) => {
  const isUser = role === 'user';

  return (
    <div
      className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {/* Avatar / label */}
      <div
        className={`flex-shrink-0 p-6 h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-semibold ${isUser ? 'bg-blue-500 order-2' : 'bg-gray-600'
          }`}
      >
        {isUser ? 'You' : 'AI'}
      </div>

      {/* Message bubble */}
      <div
        className={`max-w-xl lg:max-w-3xl rounded-lg ${isUser
            ? 'bg-blue-600 text-white order-1 px-4 py-2'
            : 'bg-gray-700 text-gray-200 px-4 py-2'
          } prose prose-invert max-w-none`}
      >
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{ code: CodeBlock }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
};

export default ChatMessage;