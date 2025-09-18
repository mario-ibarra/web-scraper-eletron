// src/shared/components/common/ChatHistoryTable.tsx
import React, { useState } from 'react';
import { FolderIcon } from '@heroicons/react/24/outline';

// Define the chat structure
interface Chat {
  id: string;
  title?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Define component props
interface ChatHistoryTableProps {
  chats: Chat[];
  onSelectChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
  activeChatId?: string | null;
}

const ChatHistoryTable: React.FC<ChatHistoryTableProps> = ({
  chats,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  activeChatId = null
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');

  const startEditing = (chat: Chat) => {
    setEditingId(chat.id);
    setTitleDraft(chat.title || 'New Chat');
  };

  const saveTitle = (id: string) => {
    if (titleDraft.trim()) {
      onRenameChat(id, titleDraft.trim());
    }
    setEditingId(null);
  };

  const sortedChats = [...chats].sort((a, b) => {
    const dateA = new Date(a.updatedAt || a.createdAt || 0);
    const dateB = new Date(b.updatedAt || b.createdAt || 0);
    return dateB.getTime() - dateA.getTime();
  });

  return (
    <table className="w-full text-left table-auto border-collapse">
      <thead>
        <tr className="border-b border-gray-700">
          <th className="p-2">Title</th>
          <th className="p-2">Last Updated</th>
          <th className="p-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        {sortedChats.length === 0 ? (
          <tr>
            <td colSpan={3} className="p-4 text-center text-gray-500">
              No chats yet. Start a new conversation!
            </td>
          </tr>
        ) : (
          sortedChats.map(chat => (
            <tr
              key={chat.id}
              className={`border-b border-gray-700 hover:bg-gray-700 ${activeChatId === chat.id ? 'bg-gray-700' : ''}`}
            >
              <td className="p-2 truncate" title={chat.title}>
                <div className="flex items-center space-x-2">
                  <FolderIcon className="h-5 w-5 text-blue-400" />
                  {editingId === chat.id ? (
                    <input
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      onBlur={() => saveTitle(chat.id)}
                      onKeyDown={(e) => e.key === 'Enter' && saveTitle(chat.id)}
                      className="bg-gray-700 text-white p-1 rounded w-full text-sm"
                      autoFocus
                    />
                  ) : (
                    <span
                      className="cursor-pointer hover:underline"
                      onClick={() => onSelectChat(chat.id)}
                      onDoubleClick={() => startEditing(chat)}
                    >
                      {chat.title || 'New Chat'}
                    </span>
                  )}
                </div>
              </td>
              <td className="p-2">
                {new Date(chat.updatedAt || chat.createdAt || Date.now()).toLocaleString()}
              </td>
              <td className="p-2 space-x-2">
                <button
                  onClick={() => onSelectChat(chat.id)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded text-sm"
                >
                  Open
                </button>
                <button
                  onClick={() => onDeleteChat(chat.id)}
                  className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-sm"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
};

export default ChatHistoryTable;