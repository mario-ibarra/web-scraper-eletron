// src/features/chat/components/ChatView.tsx
import React from 'react';
import ChatHistory from '@shared/components/common/ChatHistory';
import ChatWindow from './ChatWindow';

// This component combines the History and the Window into a single, unified view.
const ChatView: React.FC = () => {
  return (
    <div className="flex h-full w-full">
      {/* The Chat History will be a fixed-width column on the left */}
      <div className="flex-shrink-0 w-80 border-r border-gray-700">
        <ChatHistory />
      </div>

      {/* The Chat Window will take up the remaining space */}
      <div className="flex-1">
        <ChatWindow />
      </div>
    </div>
  );
};

export default ChatView;