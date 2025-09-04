// src/App.jsx (RESTORED ORIGINAL - Working version)
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useOllamaModels } from './hooks/useOllamaModels';

import Sidebar from './components/sidebar/Sidebar';
import AgentChatWindow from './components/chats/AgentChatWindow';
import SettingsWindow from './components/settings/SettingsWindow';
import DocumentsWindow from './components/screens/DocumentsWindow';
import AgentsAtWork from './components/screens/AgentsAtWork';
import MLWindow from './components/screens/MLWindow';
import ChatHistoryWindow from './components/common/ChatHistoryWindow';
import VideoProcessingWindow from './components/screens/VideoProcessingWindow';

const API_BASE_URL = 'http://127.0.0.1:5000';

function App() {
  const { models, error: modelsError, loading: modelsLoading } = useOllamaModels();

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeView, setActiveView] = useState('chat');
  const [fontSettings, setFontSettings] = useState({
    fontSize: 14,
    fontFamily: 'Inter, system-ui, sans-serif'
  });

  // State specifically for a new, unsaved chat
  const [tempChat, setTempChat] = useState(null);

  const initializingRef = useRef(true);

  // Initialize data from localStorage once on component mount
  useEffect(() => {
    console.log('[App] Initializing from localStorage');
    try {
      const savedChats = localStorage.getItem('chats');
      if (savedChats) {
        const parsed = JSON.parse(savedChats).map(chat => ({
          ...chat,
          createdAt: chat.createdAt ? new Date(chat.createdAt) : new Date(),
          updatedAt: chat.updatedAt ? new Date(chat.updatedAt) : new Date(),
        }));
        setChats(parsed);
        console.log('[App] Loaded chats from localStorage:', parsed.length);
      }

      const lastActiveId = localStorage.getItem('activeChatId');
      if (lastActiveId && savedChats) {
        const lastActiveChatExists = JSON.parse(savedChats).some(c => c.id === lastActiveId);
        if (lastActiveChatExists) {
          setActiveChatId(lastActiveId);
          console.log('[App] Restored active chat ID:', lastActiveId);
        }
      }
    } catch (e) {
      console.error('Failed to load chats from localStorage', e);
    }
  }, []);

  // Save to localStorage whenever chats or the active chat ID changes
  useEffect(() => {
    if (initializingRef.current) {
      // After first mount, allow saving
      initializingRef.current = false;
      return;
    }

    // Add this to your working App.jsx (around line 50-60, after your existing hooks)
    const handleCreateVideoChat = useCallback((chatData) => {
      console.log('[App] Creating video chat:', chatData);

      const newChat = {
        id: chatData.chatId || uuidv4(),
        title: chatData.title || 'Video Summary',
        messages: chatData.messages || [
          {
            id: uuidv4(),
            role: 'assistant',
            content: chatData.initialMessage || 'Video processing complete!',
            timestamp: new Date().toISOString()
          }
        ],
        model: models.length > 0 ? models[0].model : 'llama3.1',
        createdAt: new Date(),
        updatedAt: new Date(),
        context: chatData.context || {}
      };

      setChats(prev => [newChat, ...prev]);
      setActiveChatId(newChat.id);
      setActiveView('chat');
    }, [models]);

    // Use effect for video handler
    useEffect(() => {
      const handleVideoChatCreated = (_, chatData) => {
        handleCreateVideoChat(chatData);
      };

      window.electron?.ipcRenderer?.on('video-chat-created', handleVideoChatCreated);

      return () => {
        window.electron?.ipcRenderer?.removeListener('video-chat-created', handleVideoChatCreated);
      };
    }, [handleCreateVideoChat]);


    const handler = setTimeout(() => {
      try {
        const serializableChats = chats.map(chat => ({
          ...chat,
          createdAt: chat.createdAt.toISOString(),
          updatedAt: chat.updatedAt.toISOString(),
        }));
        localStorage.setItem('chats', JSON.stringify(serializableChats));
        // Only save the active ID if it corresponds to a real, saved chat
        if (chats.some(c => c.id === activeChatId)) {
          localStorage.setItem('activeChatId', activeChatId);
        } else {
          localStorage.removeItem('activeChatId');
        }
        console.log('[App] Saved to localStorage');
      } catch (e) {
        console.error('[App] Failed to save to localStorage:', e);
      }
    }, 500); // Debounce saving

    return () => clearTimeout(handler);
  }, [chats, activeChatId]);

  // --- Core Chat Management Functions ---

  const handleNewChat = useCallback(() => {
    console.log('[App] Creating new temporary chat');
    const newChat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      model: models.length > 0 ? models[0].model : 'llama3.1',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTempChat(newChat);
    setActiveChatId(newChat.id);
    setActiveView('chat');
  }, [models]);

  const generateChatTitle = useCallback(async (chat) => {
    if (chat.title !== 'New Chat' || !chat.messages || chat.messages.length < 1) {
      return;
    }

    // Find the first user message
    const firstUserMessage = chat.messages.find(msg => msg.role === 'user');
    if (!firstUserMessage) return;

    // Simple title generation: take first 5 words + "..."
    const content = firstUserMessage.content.trim();
    const words = content.split(/\s+/);
    const title = words.length > 5
      ? words.slice(0, 5).join(' ') + '...'
      : content;

    // Ensure title is not empty
    const finalTitle = title || 'New Chat';

    console.log('[App] Generated simple title:', finalTitle);
    handleRenameChat(chat.id, finalTitle);
  }, [handleRenameChat]);

  const handleUpdateChat = useCallback((updatedChat) => {
    const isPromotingTempChat = tempChat &&
      updatedChat.id === tempChat.id &&
      updatedChat.messages.length > 0 &&
      !chats.find(c => c.id === updatedChat.id);

    if (isPromotingTempChat) {
      console.log('[App] Promoting temp chat to main chats array');
      setChats(prev => {
        const newChats = [updatedChat, ...prev.filter(c => c.id !== updatedChat.id)];
        return newChats;
      });
      setTempChat(null);
      // ✅ Trigger title generation when promoting temp chat
      if (updatedChat.messages.length >= 1 && updatedChat.title === 'New Chat') {
        generateChatTitle(updatedChat);
      }
    } else if (tempChat && updatedChat.id === tempChat.id) {
      setTempChat(updatedChat);

      // ✅ NEW: Auto-generate title when first user message is sent
      if (
        updatedChat.messages.length === 1 &&
        updatedChat.messages[0].role === 'user' &&
        updatedChat.title === 'New Chat'
      ) {
        generateChatTitle(updatedChat);
      }
    } else {
      setChats(prev =>
        prev.map(chat =>
          chat.id === updatedChat.id
            ? { ...updatedChat, updatedAt: new Date() }
            : chat
        )
      );
    }
  }, [tempChat, chats, generateChatTitle]);

  const handleSelectChat = useCallback((chatId) => {
    console.log('[App] Selecting chat:', chatId);
    setActiveChatId(chatId);
    setTempChat(null); // Selecting any chat from history clears the temp chat
    setActiveView('chat');
  }, []);

  const handleDeleteChat = useCallback((chatId) => {
    console.log('[App] Deleting chat:', chatId);
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  }, [activeChatId]);

  const handleRenameChat = useCallback((chatId, newTitle) => {
    console.log('[App] Renaming chat:', chatId, 'to:', newTitle);

    // Check if the chat to be renamed is the current temporary chat
    if (tempChat && tempChat.id === chatId) {
      setTempChat(prev => ({
        ...prev,
        title: newTitle,
        updatedAt: new Date()
      }));
    } else {
      // Otherwise, update the chat in the main `chats` array
      setChats(prev =>
        prev.map(chat =>
          chat.id === chatId ? { ...chat, title: newTitle, updatedAt: new Date() } : chat
        )
      );
    }
  }, [tempChat]);

  // --- Derived State ---

  const getActiveChat = useCallback(() => {
    if (!activeChatId) return null;
    if (tempChat?.id === activeChatId) return tempChat;
    return chats.find(chat => chat.id === activeChatId) || null;
  }, [activeChatId, tempChat, chats]);

  const activeChat = getActiveChat();

  // --- Render Method ---

  return (
    <div
      className="flex h-screen bg-gray-900 text-white font-sans"
      style={{ fontFamily: fontSettings.fontFamily, fontSize: `${fontSettings.fontSize}px` }}
    >
      <Sidebar
        onNewChat={handleNewChat}
        activeChat={activeChat}
        onSelectChat={handleSelectChat}
        onNavigate={setActiveView}
        onOpenSettings={() => setActiveView('settings')}
      />

      <main className="flex-1 bg-gray-900 text-white">
        {modelsLoading && (
          <div className="flex items-center justify-center h-full">Loading models...</div>
        )}
        {modelsError && (
          <div className="flex items-center justify-center h-full text-red-500">Error: {modelsError}</div>
        )}

        {!modelsLoading && !modelsError && (
          <>
            {activeView === 'chat' && (
              <div className="flex flex-col h-full">
                {activeChat ? (
                  <AgentChatWindow
                    key={activeChat.id} // Key ensures component remounts on chat change
                    currentChat={activeChat}
                    onUpdateChat={handleUpdateChat}
                    allModels={models}
                    modelsLoading={modelsLoading}
                    modelsError={modelsError}
                    fontSettings={fontSettings}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <p>Select a chat from history or start a new one.</p>
                  </div>
                )}
              </div>
            )}

            {activeView === 'history' && (
              <ChatHistoryWindow
                chats={chats}
                onDeleteChat={handleDeleteChat}
                onRenameChat={handleRenameChat}
                onUpdateChat={handleUpdateChat}
                allModels={models}
                fontSettings={fontSettings}
                onSelectChat={handleSelectChat}
              />
            )}

            {activeView === 'settings' && <SettingsWindow fontSettings={fontSettings} onSettingsChange={setFontSettings} />}
            {activeView === 'documents' && <DocumentsWindow />}
            {activeView === 'videos' && <VideoProcessingWindow />}
            {activeView === 'agents' && <AgentsAtWork />}
            {activeView === 'ml' && <MLWindow />}
          </>
        )}
      </main>
    </div>
  );
}

export default App;