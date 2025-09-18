// src/core/hooks/useAppState.ts
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Define interfaces for our data structures
interface Message {
  role: string;
  content: string;
  images?: string[];
  [key: string]: any; // Allow additional properties
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt?: Date;
  [key: string]: any; // Allow additional properties
}

interface Model {
  model: string;
  [key: string]: any; // Allow additional properties from Ollama
}

interface UseAppStateReturn {
  chats: Chat[];
  activeChat: Chat | undefined;
  activeChatId: string | null;
  activeView: string;
  isLoading: boolean;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  setIsLoading: (loading: boolean) => void;
  setActiveView: (view: string) => void;
  handleNewChat: () => void;
  handleSelectChat: (id: string) => void;
  addMessageToActiveChat: (message: Message) => void;
  appendContentToLastMessage: (contentChunk: string) => void;
  handleDeleteChat: (id: string) => void;
  handleRenameChat: (id: string, newTitle: string) => void;
}

export function useAppState(models: Model[]): UseAppStateReturn {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<string>('chat');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>('');

  // Set default model once models are loaded
  useEffect(() => {
    if (models.length > 0 && !selectedModel) {
      setSelectedModel(models[0]?.model || 'llama3.1');
    }
  }, [models, selectedModel]);

  const activeChat = chats.find(chat => chat.id === activeChatId);

  const handleNewChat = useCallback(() => {
    const newChat: Chat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date(),
    };
    setChats(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setActiveView('chat');
  }, []);

  const handleSelectChat = useCallback((id: string) => {
    setActiveChatId(id);
    setActiveView('chat');
  }, []);

  const handleDeleteChat = useCallback((id: string) => {
    setChats(prev => prev.filter(chat => chat.id !== id));
    // If the deleted chat was the active one, clear the active chat
    if (activeChatId === id) {
      setActiveChatId(null);
    }
  }, [activeChatId]);

  const handleRenameChat = useCallback((id: string, newTitle: string) => {
    setChats(prev => prev.map(chat =>
      chat.id === id ? { ...chat, title: newTitle } : chat
    ));
  }, []);

  const addMessageToActiveChat = useCallback((message: Message) => {
    setChats(prevChats => prevChats.map(chat =>
      chat.id === activeChatId
        ? { ...chat, messages: [...chat.messages, message] }
        : chat
    ));
  }, [activeChatId]);

  const appendContentToLastMessage = useCallback((contentChunk: string) => {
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
    handleDeleteChat,
    handleRenameChat,
  };
}