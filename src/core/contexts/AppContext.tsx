// src/core/contexts/AppContext.tsx
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useLocalStorage } from '@/core/hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

// Define interfaces for our data structures
interface Message {
  role: string;
  content: string;
  images?: string[];
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface Model {
  model: string;
  // Add other properties if your model objects have them
  [key: string]: any;
}

interface ModelsResponse {
  models?: Model[];
  error?: string;
}

interface StreamChunk {
  content: string;
}

interface StreamError {
  error?: string;
}

// Define the context value interface
interface AppContextValue {
  chats: Chat[];
  currentChatId: string | null;
  currentChat: Chat | undefined;
  onSelectChat: (id: string) => void;
  handleNewChat: () => void;
  handleDeleteChat: (id: string) => void;
  handleRenameChat: (id: string, newTitle: string) => void;
  handleSendMessage: (userMessage: string, images?: string[]) => void;
  models: Model[];
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  isStreaming: boolean;
  handleStopStream: () => void;
  modelsLoading: boolean;
}

// Define provider props
interface AppProviderProps {
  children: ReactNode;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const useAppContext = (): AppContextValue => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [chats, setChats] = useLocalStorage<Chat[]>('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage<string | null>('currentChatId', null);
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useLocalStorage<string>('selectedModel', '');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [modelsLoading, setModelsLoading] = useState<boolean>(true);

  // Effect to fetch available models ONCE on startup
  useEffect(() => {
    const fetchModels = async () => {
      setModelsLoading(true);
      try {
        const response: ModelsResponse = await window.electronAPI.getModels();
        if (response.models && response.models.length > 0) {
          setModels(response.models);
          const modelTags = response.models.map(m => m.model);
          if (!selectedModel || !modelTags.includes(selectedModel)) {
            setSelectedModel(modelTags[0]);
          }
        } else {
          if (response.error) {
            console.error("Failed to fetch models:", response.error);
            toast.error("Could not fetch AI models. Is Ollama running?");
          }
          setModels([]);
        }
      } catch (error) {
        console.error("Critical error fetching models:", error);
        toast.error("An error occurred while fetching models.");
      } finally {
        setModelsLoading(false);
      }
    };
    fetchModels();
    // ✅ FIX: The dependency array is now empty. This is CRITICAL.
    // It tells React to run this effect ONLY ONCE when the component first mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // <-- THIS IS THE FIX

  // Effect to handle incoming stream data from the main process
  useEffect(() => {
    const handleStreamChunk = (chunk: StreamChunk) => {
      if (chunk.content) {
        setChats(prevChats =>
          prevChats.map(chat => {
            if (chat.id === currentChatId) {
              const updatedMessages = [...chat.messages];
              const lastMessage = updatedMessages[updatedMessages.length - 1];
              if (lastMessage && lastMessage.role === 'assistant') {
                lastMessage.content += chunk.content;
              }
              return { ...chat, messages: updatedMessages, updatedAt: new Date().toISOString() };
            }
            return chat;
          })
        );
      }
    };

    const handleStreamEnd = () => setIsStreaming(false);
    const handleStreamError = (error: StreamError) => {
      console.error('[AppContext] Stream error:', error);
      toast.error(`An error occurred: ${error.error || 'Unknown stream error'}`);
      setIsStreaming(false);
    };

    window.electronAPI.onStreamChunk(handleStreamChunk);
    window.electronAPI.onStreamEnd(handleStreamEnd);
    window.electronAPI.onStreamError(handleStreamError);

    return () => window.electronAPI.removeStreamListeners();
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
    };
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id);
  };

  const handleDeleteChat = (id: string) => {
    setChats(prevChats => prevChats.filter(chat => chat.id !== id));
    if (currentChatId === id) {
      setCurrentChatId(null);
    }
    toast.success('Chat deleted');
  };

  const handleRenameChat = (id: string, newTitle: string) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, title: newTitle, updatedAt: new Date().toISOString() } : chat
      )
    );
  };

  const handleSendMessage = useCallback((userMessage: string, images: string[] = []) => {
    if (!currentChatId || isStreaming || !selectedModel) {
      console.error('Send message blocked:', { currentChatId, isStreaming, selectedModel });
      return;
    }
    setIsStreaming(true);

    const userMsg: Message = { role: 'user', content: userMessage, images: images };
    const assistantMsg: Message = { role: 'assistant', content: '' };
    let messagesForApi: Message[];

    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === currentChatId) {
          messagesForApi = [...chat.messages, userMsg];
          const updatedMessages = [...messagesForApi, assistantMsg];
          const needsTitle = chat.title === 'New Chat' && chat.messages.length === 0;
          const newTitle = needsTitle ? userMessage.substring(0, 40) : chat.title;
          return {
            ...chat,
            messages: updatedMessages,
            title: newTitle,
            updatedAt: new Date().toISOString()
          };
        }
        return chat;
      })
    );

    window.electronAPI.streamChat({ model: selectedModel, messages: messagesForApi });
  }, [currentChatId, isStreaming, selectedModel, setChats]);

  const handleStopStream = () => {
    console.log('[AppContext] User requested to stop stream.');
    window.electronAPI.stopStream();
    setIsStreaming(false);
  };

  const currentChat = chats.find(chat => chat.id === currentChatId);

  const value: AppContextValue = {
    chats,
    currentChatId,
    currentChat,
    onSelectChat: handleSelectChat,
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    handleSendMessage,
    models,
    selectedModel,
    setSelectedModel,
    isStreaming,
    handleStopStream,
    modelsLoading,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};