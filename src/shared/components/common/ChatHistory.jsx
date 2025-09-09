import React, { useState, useMemo } from 'react';
import { useAppContext } from '@core/contexts/AppContext';
import { FolderIcon, TrashIcon, PencilIcon, CheckIcon } from '@heroicons/react/24/outline';

export default function ChatHistory() {
  const { chats, onSelectChat, handleDeleteChat, handleRenameChat, currentChatId } = useAppContext();

  const [editingId, setEditingId] = useState(null);
  const [titleDraft, setTitleDraft] = useState('');

  const sortedChats = useMemo(() => {
    return [...(chats || [])].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [chats]);

  const startEditing = (chat) => {
    setEditingId(chat.id);
    setTitleDraft(chat.title || 'New Chat');
  };

  const saveTitle = (id) => {
    if (titleDraft.trim()) {
      handleRenameChat(id, titleDraft.trim());
    }
    setEditingId(null);
  };

  // ✅ This will now work because handleDeleteChat is provided by the context
  const onDelete = (e, id) => {
    e.stopPropagation();
    handleDeleteChat(id); // The confirmation logic is now inside the context
  };

  return (
    <div className="flex flex-col h-full w-full p-4 bg-gray-900 text-white overflow-y-auto">
      <h2 className="text-2xl font-bold mb-6">Chat History</h2>
      <div className="space-y-2">
        {sortedChats.length === 0 ? (
          <div className="p-4 text-center text-gray-500">No chats yet.</div>
        ) : (
          sortedChats.map(chat => {
            // ✅ Highlight the active chat
            const isActive = chat.id === currentChatId;
            return (
              <div
                key={chat.id}
                onClick={() => onSelectChat(chat.id)}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${isActive ? 'bg-blue-600/50' : 'hover:bg-gray-800'
                  }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <FolderIcon className="h-5 w-5 text-blue-400 flex-shrink-0" />
                  {editingId === chat.id ? (
                    <input
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      onBlur={() => saveTitle(chat.id)}
                      onKeyDown={(e) => e.key === 'Enter' && saveTitle(chat.id)}
                      className="bg-gray-700 text-white p-1 rounded w-full text-sm"
                      autoFocus
                      onClick={e => e.stopPropagation()}
                    />
                  ) : (
                    <span className="truncate" title={chat.title}>{chat.title || 'New Chat'}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {editingId === chat.id ? (
                    <button onClick={(e) => { e.stopPropagation(); saveTitle(chat.id); }} className="p-1 text-gray-400 hover:text-white"><CheckIcon className="h-5 w-5" /></button>
                  ) : (
                    <button onClick={(e) => { e.stopPropagation(); startEditing(chat); }} className="p-1 text-gray-400 hover:text-white"><PencilIcon className="h-5 w-5" /></button>
                  )}
                  <button onClick={(e) => onDelete(e, chat.id)} className="p-1 text-gray-400 hover:text-red-500"><TrashIcon className="h-5 w-5" /></button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}