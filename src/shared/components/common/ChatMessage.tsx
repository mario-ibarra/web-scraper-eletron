// src/shared/components/common/ChatMessage.tsx
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import CodeBlock from './CodeBlock'; // Import our custom component

interface ChatMessageProps {
  role: string;
  content: string;
  images?: string[];
}

const ChatMessage: React.FC<ChatMessageProps> = ({ role, content, images }) => {
  const isUser = role === 'user';
  const isAssistant = role === 'assistant';

  // --- THIS IS THE FIX ---
  // We create a component mapping for react-markdown.
  // We tell it: "Whenever you encounter a 'code' element in the markdown,
  // instead of rendering a regular <code> tag, render our custom <CodeBlock> component."
  const markdownComponents = {
    code: ({node, inline, className, children, ...props}: {
      node?: unknown;
      inline?: boolean;
      className?: string;
      children?: React.ReactNode;
      [key: string]: any;
    }) => (
      <CodeBlock
        node={node}
        inline={inline}
        className={className}
        {...props}
      >
        {children}
      </CodeBlock>
    ),
  };

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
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

        {/* Replace the simple div with the ReactMarkdown component */}
        <div className="prose prose-invert prose-sm max-w-none break-words">
          <ReactMarkdown
            components={markdownComponents}
            remarkPlugins={[remarkGfm]}
          >
            {content}
          </ReactMarkdown>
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
    </div >
  );
};

export default ChatMessage;