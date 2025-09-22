// src/core/contexts/chatContext.ts (Updated)
import { useState, useCallback, useEffect } from 'react';
import { useLocalStorage } from '@/core/hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import { Chat, Message } from './AppContext';

export const useChatState = () => {
  const [chats, setChats] = useLocalStorage<Chat[]>('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage<string | null>('currentChatId', null);
  const [isStreaming, setIsStreaming] = useState<boolean>(false);

  const resetTokenCount = useCallback(() => {
    if (currentChatId) {
      console.log('[ChatContext] Resetting token count for chat:', currentChatId);
      setChats(prevChats =>
        prevChats.map(chat =>
          chat.id === currentChatId ? { ...chat, tokenCount: 0 } : chat
        )
      );
    }
  }, [currentChatId, setChats]);

  const handleSelectChat = (id: string) => {
    setCurrentChatId(id);
  };

  const handleNewChat = () => {
    const newChat: Chat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tokenCount: 0,
    };
    console.log('[ChatContext] Creating new chat:', newChat);
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id);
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

  const updateChatTokenCount = useCallback((chatId: string, count: number) => {
    console.log('[ChatContext] Updating token count for chat', chatId, 'with value:', count);

    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === chatId) {
          // For streaming, we increment by 1 each time
          const newCount = count === 1 ? (chat.tokenCount || 0) + 1 : count;
          console.log('[ChatContext] Actually updating token count for chat', chatId, ':', chat.tokenCount, '->', newCount);
          return { ...chat, tokenCount: newCount };
        }
        return chat;
      })
    );
  }, [setChats]);

  // Add this function to update chat title based on first message
  const updateChatTitle = useCallback((chatId: string, title: string) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === chatId ? { ...chat, title, updatedAt: new Date().toISOString() } : chat
      )
    );
  }, [setChats]);

  // Add this useEffect for debugging:
  useEffect(() => {
    console.log('[ChatContext] Chats updated:', chats);
    console.log('[ChatContext] Current chat ID:', currentChatId);
    const currentChat = chats.find(c => c.id === currentChatId);
    console.log('[ChatContext] Current chat object:', currentChat);
    if (currentChat) {
      console.log('[ChatContext] Current chat title:', currentChat.title);
      console.log('[ChatContext] Current chat messages length:', currentChat.messages?.length);
    }
  }, [chats, currentChatId]);

  return {
    chats,
    setChats,
    currentChatId,
    setCurrentChatId,
    isStreaming,
    setIsStreaming,
    resetTokenCount,
    handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    updateChatMessages,
    updateChatTokenCount,
    updateChatTitle, // Export the new function
  };
};