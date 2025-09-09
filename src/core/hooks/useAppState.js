// src/core/hooks/useAppState.js
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

export function useAppState(models) {
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeView, setActiveView] = useState('chat');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('');

  // Set default model once models are loaded
  useEffect(() => {
    if (models.length > 0 && !selectedModel) {
      setSelectedModel(models[0]?.model || 'llama3.1');
    }
  }, [models, selectedModel]);

  const activeChat = chats.find(chat => chat.id === activeChatId);

  const handleNewChat = useCallback(() => {
    const newChat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setActiveView('chat');
  }, []);

  const handleSelectChat = useCallback((id) => {
    setActiveChatId(id);
    setActiveView('chat');
  }, []);


  const handleDeleteChat = useCallback((id) => {
    setChats(prev => prev.filter(chat => chat.id !== id));
    // If the deleted chat was the active one, clear the active chat
    if (activeChatId === id) {
      setActiveChatId(null);
    }
  }, [activeChatId]);

  const handleRenameChat = useCallback((id, newTitle) => {
    setChats(prev => prev.map(chat =>
      chat.id === id ? { ...chat, title: newTitle } : chat
    ));
  }, []);


  const addMessageToActiveChat = useCallback((message) => {
    setChats(prevChats => prevChats.map(chat =>
      chat.id === activeChatId
        ? { ...chat, messages: [...chat.messages, message] }
        : chat
    ));
  }, [activeChatId]);

  const appendContentToLastMessage = useCallback((contentChunk) => {
    setChats(prevChats => prevChats.map(chat => {
      if (chat.id === activeChatId) {
        const lastMessage = chat.messages[chat.messages.length - 1];
        if (lastMessage && lastMessage.role === 'assistant') {
          const updatedMessage = { ...lastMessage, content: lastMessage.content + contentChunk };
          return { ...chat, messages: [...chat.messages.slice(0, -1), updatedMessage] };
        }
      }
      return chat;
    }));
  }, [activeChatId]);


  return {
    chats,
    activeChat,
    activeChatId,
    activeView,
    isLoading,
    selectedModel,
    setSelectedModel,
    setIsLoading,
    setActiveView,
    handleNewChat,
    handleSelectChat,
    addMessageToActiveChat,
    appendContentToLastMessage,
  };
}