import { useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export const useAppState = (models) => {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeView, setActiveView] = useState('chat');
  const [fontSettings, setFontSettings] = useState({
    fontSize: 14,
    fontFamily: 'Inter, system-ui, sans-serif',
  });

  const [tempChat, setTempChat] = useState(null);
  const initializingRef = useRef(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedChats = localStorage.getItem('chats');
      if (savedChats) {
        const parsed = JSON.parse(savedChats).map(chat => ({
          ...chat,
          createdAt: new Date(chat.createdAt),
          updatedAt: new Date(chat.updatedAt),
        }));
        setChats(parsed);
      }

      const lastActiveId = localStorage.getItem('activeChatId');
      if (lastActiveId && parsed?.some(c => c.id === lastActiveId)) {
        setActiveChatId(lastActiveId);
      }
    } catch (e) {
      console.error('[useAppState] Failed to load chats:', e);
    }
  }, []);

  // Save to localStorage on change
  useEffect(() => {
    if (initializingRef.current) {
      initializingRef.current = false;
      return;
    }

    const handler = setTimeout(() => {
      try {
        const serializableChats = chats.map(chat => ({
          ...chat,
          createdAt: chat.createdAt.toISOString(),
          updatedAt: chat.updatedAt.toISOString(),
        }));
        localStorage.setItem('chats', JSON.stringify(serializableChats));
        if (chats.some(c => c.id === activeChatId)) {
          localStorage.setItem('activeChatId', activeChatId);
        } else {
          localStorage.removeItem('activeChatId');
        }
      } catch (e) {
        console.error('[useAppState] Failed to save chats:', e);
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [chats, activeChatId]);

  // Chat title generation
  const handleRenameChat = useCallback((chatId, newTitle) => {
    if (tempChat?.id === chatId) {
      setTempChat(prev => ({
        ...prev,
        title: newTitle,
        updatedAt: new Date(),
      }));
    } else {
      setChats(prev =>
        prev.map(chat =>
          chat.id === chatId ? { ...chat, title: newTitle, updatedAt: new Date() } : chat
        )
      );
    }
  }, [tempChat]);

  const generateChatTitle = useCallback((chat) => {
    if (chat.title !== 'New Chat' || !chat.messages?.length) return;

    const firstUserMessage = chat.messages.find(msg => msg.role === 'user');
    if (!firstUserMessage) return;

    const content = firstUserMessage.content.trim();
    const words = content.split(/\s+/);
    const title = words.length > 5 ? words.slice(0, 5).join(' ') + '...' : content;
    handleRenameChat(chat.id, title || 'New Chat');
  }, [handleRenameChat]);

  // Chat management
  const handleNewChat = useCallback(() => {
    const newChat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      model: models?.[0]?.model || 'llama3.1',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTempChat(newChat);
    setActiveChatId(newChat.id);
    setActiveView('chat');
  }, [models]);

  const handleUpdateChat = useCallback((updatedChat) => {
    const isPromotingTempChat = tempChat &&
      updatedChat.id === tempChat.id &&
      updatedChat.messages.length > 0 &&
      !chats.find(c => c.id === updatedChat.id);

    if (isPromotingTempChat) {
      setChats(prev => [updatedChat, ...prev.filter(c => c.id !== updatedChat.id)]);
      setTempChat(null);
      if (updatedChat.title === 'New Chat') {
        generateChatTitle(updatedChat);
      }
    } else if (tempChat?.id === updatedChat.id) {
      setTempChat(updatedChat);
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
    setActiveChatId(chatId);
    setTempChat(null);
    setActiveView('chat');
  }, []);

  const handleDeleteChat = useCallback((chatId) => {
    setChats(prev => prev.filter(chat => chat.id !== chatId));
    if (activeChatId === chatId) {
      setActiveChatId(null);
    }
  }, [activeChatId]);

  const getActiveChat = useCallback(() => {
    if (!activeChatId) return null;
    if (tempChat?.id === activeChatId) return tempChat;
    return chats.find(chat => chat.id === activeChatId) || null;
  }, [activeChatId, tempChat, chats]);

  const activeChat = getActiveChat();

  return {
    chats,
    activeChat,
    activeView,
    fontSettings,
    handleNewChat,
    handleUpdateChat,
    handleSelectChat,
    handleDeleteChat,
    handleRenameChat,
    setActiveView,
    setFontSettings,
  };
};