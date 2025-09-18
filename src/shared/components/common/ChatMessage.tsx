// src/shared/components/common/ChatMessage.tsx
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import clsx from 'clsx'; // A tiny utility for constructing className strings conditionally
import CodeBlock from '@shared/components/common/CodeBlock';

// Define component props
interface ChatMessageProps {
  role: string;
  content: string;
  images?: string[];
}

const ChatMessage: React.FC<ChatMessageProps> = React.memo(({ role, content, images }) => {
  const isUser = role === 'user';

  // ✅ Using clsx makes conditional classes much cleaner to read
  const containerClasses = clsx('flex items-start gap-3', {
    'justify-end': isUser,
    'justify-start': !isUser,
  });

  const avatarClasses = clsx(
    'flex-shrink-0 p-6 h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-semibold', {
    'bg-blue-500 order-2': isUser,
    'bg-gray-600': !isUser,
  }
  );

  const bubbleClasses = clsx(
    'max-w-xl lg:max-w-3xl rounded-lg prose prose-invert max-w-none px-4 py-2', {
    'bg-blue-600 text-white order-1': isUser,
    'bg-gray-700 text-gray-200': !isUser,
  }
  );

  return (
    <div className={containerClasses}>
      {/* Avatar / label */}
      <div className={avatarClasses}>
        {isUser ? 'You' : 'AI'}
      </div>

      {/* Message bubble */}
      <div className={bubbleClasses}>
        {images && images.map((img, idx) => (
          <img key={idx} src={img} alt="User upload" className="rounded-md mb-2 max-w-xs" />
        ))}
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{ code: CodeBlock }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
});

// ✅ BEST PRACTICE: Memoize the component. This prevents messages that haven't changed
// from re-rendering every time a new chunk of the *latest* message streams in.
// This is a huge performance boost for long conversations.
export default ChatMessage;