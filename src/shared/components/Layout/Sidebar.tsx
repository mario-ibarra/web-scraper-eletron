// src/components/sidebar/Sidebar.tsx
import React from 'react';
import {
  PencilSquareIcon,
  ChatBubbleLeftRightIcon,
  VideoCameraIcon,
  DocumentTextIcon,
  UserGroupIcon,
  CogIcon,
  ArrowsPointingOutIcon,
} from '@heroicons/react/24/outline';

// Define message structure
interface Message {
  role: string;
  content: string;
  images?: string[];
}

// Define chat structure
interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt?: string;
  updatedAt?: string;
}

// Define component props
interface SidebarProps {
  chats: Chat[];
  onNewChat: () => void;
  onNavigate: (view: string) => void;
  onOpenSettings: () => void;
  activeChat: Chat | null;
  onSelectChat: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  chats,
  onNewChat,
  onNavigate,
  onOpenSettings,
  activeChat,
  onSelectChat,
}) => {
  return (
    <div className="flex flex-col h-full w-72 bg-gray-800 text-gray-300 p-3">
      {/* New Chat Button */}
      <button
        onClick={onNewChat}
        className="w-full flex items-center justify-center gap-2 p-2 mb-3 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
      >
        <PencilSquareIcon className="h-5 w-5" />
        New Chat
      </button>

      <div className="border-b border-gray-700 mb-3"></div>

      {/* Active Chat Section */}
      <div className="flex-shrink-0">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-2">
          Current Conversation
        </h3>
        {activeChat ? (
          <div
            className="p-2 mb-1 rounded cursor-pointer bg-gray-600 border-l-4 border-blue-400 pl-3 truncate"
            onClick={() => activeChat.id && onSelectChat(activeChat.id)}
            title={activeChat.title}
          >
            {activeChat.title === 'New Chat' && activeChat.messages && activeChat.messages.length === 0
              ? <span className="italic text-gray-400">Waiting for first message...</span>
              : activeChat.title
            }
          </div>
        ) : (
          <div className="px-2 py-1 text-sm text-gray-500">
            Click "New Chat" to start or select a past conversation from "All Chats".
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-shrink-0 border-t border-gray-700 pt-2 mt-auto space-y-1">
        <button
          onClick={() => onNavigate('history')}
          className="w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2"
        >
          <ChatBubbleLeftRightIcon className="h-5 w-5" />
          All Chats
        </button>
        <button
          onClick={() => onNavigate('documents')}
          className="w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2"
        >
          <DocumentTextIcon className="h-5 w-5" />
          Documents
        </button>
        <button
          onClick={() => onNavigate('videos')}
          className="w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2"
        >
          <VideoCameraIcon className="h-5 w-5" />
          Videos
        </button>
        <button
          onClick={() => onNavigate('agents')}
          className="w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2"
        >
          <UserGroupIcon className="h-5 w-5" />
          Agents at Work
        </button>
        <button
          onClick={() => onNavigate('ml')}
          className="w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2"
        >
          <ArrowsPointingOutIcon className="h-5 w-5" />
          Machine Learning
        </button>
        <button
          onClick={onOpenSettings}
          className="w-full text-left p-2 rounded-md hover:bg-gray-700 text-sm flex items-center gap-2 mt-2"
        >
          <div className="border-b border-gray-700 mb-3"></div>
          <CogIcon className="h-5 w-5" />
          Settings
        </button>
      </div>
    </div>
  );
};

export default Sidebar;