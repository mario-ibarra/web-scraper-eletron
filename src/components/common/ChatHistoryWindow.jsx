// src/components/common/ChatHistoryWindow.jsx
import React, { useState, useMemo } from 'react'; // Import useMemo
import AgentChatWindow from '../chats/AgentChatWindow';
import { FolderIcon } from '@heroicons/react/24/outline';

// ... (Your helper functions like formatChatAsText, saveFile, etc. remain unchanged) ...
// Helper: Format chat as plain text
const formatChatAsText = (chat) => {
  return chat.messages
    .map(msg => {
      const sender = msg.role === 'user' ? '👤 You' : '🤖 AI';
      return `${sender}:\n${msg.content}\n`;
    })
    .join('\n');
};

// Helper: Format as Markdown
const formatChatAsMarkdown = (chat) => {
  return chat.messages
    .map(msg => {
      const sender = msg.role === 'user' ? '**You**' : '**AI**';
      return `${sender}:\n\n${msg.content}\n`;
    })
    .join('\n---\n');
};

// Electron-friendly file save (via preload or IPC)
const saveFile = (content, filename) => {
  if (window.electronAPI?.showSaveDialog) {
    window.electronAPI.showSaveDialog({
      title: 'Save Chat',
      defaultPath: filename,
      filters: [
        { name: 'Text Files', extensions: ['txt'] },
        { name: 'Markdown', extensions: ['md'] }
      ]
    }).then(result => {
      if (!result.canceled && result.filePath) {
        window.electronAPI.writeFile(result.filePath, content);
      }
    });
  } else {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
};

// Copy to clipboard
const copyToClipboard = (text) => {
  navigator.clipboard.writeText(text).then(() => {
    alert('Copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy: ', err);
    alert('Failed to copy');
  });
};


export default function ChatHistoryWindow({
  chats,
  onDeleteChat,
  onRenameChat,
  onUpdateChat,
  allModels,
  fontSettings,
  onSelectChat,
}) {
  const [editingId, setEditingId] = useState(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [selectedChatId, setSelectedChatId] = useState(null);

  // --- THE FIX IS HERE: Sort chats by most recently updated ---
  const sortedChats = useMemo(() => {
    return [...chats].sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt);
      const dateB = new Date(b.updatedAt || b.createdAt);
      return dateB - dateA; // Sort descending (newest first)
    });
  }, [chats]);

  const startEditing = (chat) => {
    setEditingId(chat.id);
    setTitleDraft(chat.title || 'New Chat');
  };

  const saveTitle = (id) => {
    if (titleDraft.trim()) {
      onRenameChat(id, titleDraft.trim());
    }
    setEditingId(null);
  };

  const handleOpenChat = (id) => {
    setSelectedChatId(id);
    onSelectChat(id);
  };

  const selectedChat = chats.find(c => c.id === selectedChatId);

  const handleExport = (format) => {
    if (!selectedChat) return;
    const content = format === 'md' ? formatChatAsMarkdown(selectedChat) : formatChatAsText(selectedChat);
    const ext = format === 'md' ? 'md' : 'txt';
    const filename = `${selectedChat.title?.replace(/[^a-z0-9]/gi, '-').toLowerCase() || 'chat'}-${Date.now()}.${ext}`;
    saveFile(content, filename);
  };

  const handleCopyChat = () => {
    if (!selectedChat) return;
    const text = formatChatAsText(selectedChat);
    copyToClipboard(text);
  };

  return (
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white overflow-y-auto">
      <h2 className="text-lg font-bold mb-4">Chat History</h2>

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
              <td colSpan="3" className="p-4 text-center text-gray-500">
                No chats yet. Start a new conversation!
              </td>
            </tr>
          ) : (
            sortedChats.map(chat => (
              <tr key={chat.id} className="border-b border-gray-700 hover:bg-gray-700">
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
                        className="cursor-pointer"
                        onDoubleClick={() => startEditing(chat)}
                      >
                        {chat.title || 'New Chat'}
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-2">
                  {new Date(chat.updatedAt || chat.createdAt).toLocaleString()}
                </td>
                <td className="p-2 space-x-2">
                  <button
                    onClick={() => handleOpenChat(chat.id)}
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

      {/* Inline Chat Display remains the same */}
      {selectedChat && (
        <div className="mt-6 border-t border-gray-700 pt-4">
          {/* ... this section is fine ... */}
          <h3 className="text-md font-medium">Preview: {selectedChat.title}</h3>
          {/* ... */}
        </div>
      )}
    </div>
  );
}