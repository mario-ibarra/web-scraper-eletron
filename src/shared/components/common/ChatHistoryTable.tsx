// src/shared/components/common/ChatHistoryTable.tsx
import React, { useState } from 'react';
import { FolderIcon, TrashIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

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
  onDeleteSelectedChats: (ids: string[]) => void; // New prop for bulk delete
  activeChatId?: string | null;
}

const ChatHistoryTable: React.FC<ChatHistoryTableProps> = ({
  chats,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  onDeleteSelectedChats, // New prop
  activeChatId = null
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [selectedChats, setSelectedChats] = useState<Set<string>>(new Set()); // For multi-select
  const [isSelectMode, setIsSelectMode] = useState(false); // Toggle select mode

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

  // Toggle selection of a chat
  const toggleChatSelection = (id: string) => {
    setSelectedChats(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  // Select all chats
  const selectAllChats = () => {
    if (selectedChats.size === chats.length) {
      setSelectedChats(new Set()); // Deselect all
    } else {
      setSelectedChats(new Set(chats.map(chat => chat.id))); // Select all
    }
  };

  // Delete selected chats
  const handleDeleteSelected = () => {
    if (selectedChats.size > 0) {
      onDeleteSelectedChats(Array.from(selectedChats));
      setSelectedChats(new Set()); // Clear selection
      setIsSelectMode(false); // Exit select mode
    }
  };

  return (
    <div className="w-full">
      {/* Action Bar */}
      {isSelectMode && (
        <div className="flex items-center justify-between p-2 bg-gray-800 rounded-t-lg mb-2">
          <div className="flex items-center space-x-2">
            <button
              onClick={selectAllChats}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              {selectedChats.size === chats.length ? 'Deselect All' : 'Select All'}
            </button>
            <span className="text-sm text-gray-400">
              {selectedChats.size} selected
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleDeleteSelected}
              disabled={selectedChats.size === 0}
              className="flex items-center space-x-1 px-3 py-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded text-sm"
            >
              <TrashIcon className="h-4 w-4" />
              <span>Delete Selected</span>
            </button>
            <button
              onClick={() => {
                setIsSelectMode(false);
                setSelectedChats(new Set());
              }}
              className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white rounded text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Toggle Select Mode Button */}
      {!isSelectMode && (
        <div className="flex justify-end mb-2">
          <button
            onClick={() => setIsSelectMode(true)}
            className="flex items-center space-x-1 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm"
          >
            <CheckCircleIcon className="h-4 w-4" />
            <span>Select Chats</span>
          </button>
        </div>
      )}

      <table className="w-full text-left table-auto border-collapse">
        <thead>
          <tr className="border-b border-gray-700">
            {isSelectMode && <th className="p-2 w-10"></th>}
            <th className="p-2">Title</th>
            <th className="p-2">Last Updated</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedChats.length === 0 ? (
            <tr>
              <td colSpan={isSelectMode ? 4 : 3} className="p-4 text-center text-gray-500">
                No chats yet. Start a new conversation!
              </td>
            </tr>
          ) : (
            sortedChats.map(chat => (
              <tr
                key={chat.id}
                className={`border-b border-gray-700 hover:bg-gray-700 ${activeChatId === chat.id ? 'bg-gray-700' : ''}`}
              >
                {isSelectMode && (
                  <td className="p-2">
                    <input
                      type="checkbox"
                      checked={selectedChats.has(chat.id)}
                      onChange={() => toggleChatSelection(chat.id)}
                      className="h-4 w-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                    />
                  </td>
                )}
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
    </div>
  );
};

export default ChatHistoryTable;