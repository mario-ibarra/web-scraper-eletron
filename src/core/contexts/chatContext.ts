// src/core/contexts/chatContext.ts
import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/core/hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import { Chat, Message } from './AppContext';

export const useChatState = () => {
  const [chats, setChats] = useLocalStorage<Chat[]>('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage<string | null>('currentChatId', null);
  const [tokenCount, setTokenCount] = useState(0);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  const resetTokenCount = useCallback(() => {
    setTokenCount(0);
  }, []);

  const handleSelectChat = (id: string) => {
    setCurrentChatId(id);
    resetTokenCount();
  };

  const handleNewChat = () => {
    const newChat: Chat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id);
    resetTokenCount();
  };

  const handleDeleteChat = (id: string) => {
    setChats(prevChats => prevChats.filter(chat => chat.id !== id));
    if (currentChatId === id) {
      setCurrentChatId(null);
    }
  };

  const handleRenameChat = (id: string, newTitle: string) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, title: newTitle, updatedAt: new Date().toISOString() } : chat
      )
    );
  };

  // ✅ Improved message updating function
  const updateChatMessages = useCallback((chatId: string, updater: (messages: Message[]) => Message[]) => {
    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === chatId) {
          const updatedMessages = updater(chat.messages || []);
          return {
            ...chat,
            messages: updatedMessages,
            updatedAt: new Date().toISOString()
          };
        }
        return chat;
      })
    );
  }, [setChats]);

  return {
    chats,
    setChats,
    currentChatId,
    setCurrentChatId,
    tokenCount,
    setTokenCount,
    isStreaming,
    setIsStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    updateChatMessages
  };
};