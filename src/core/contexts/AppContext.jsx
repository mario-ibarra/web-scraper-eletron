import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '@core/hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [chats, setChats] = useLocalStorage('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage('currentChatId', null);
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useLocalStorage('selectedModel', '');
  const [isStreaming, setIsStreaming] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(true);

  // Effect to fetch available models ONCE on startup
  useEffect(() => {
    const fetchModels = async () => {
      setModelsLoading(true);
      try {
        const response = await window.electronAPI.getModels();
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
    const handleStreamChunk = (chunk) => {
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
    const handleStreamError = (error) => {
      console.error('[AppContext] Stream error:', error);
      toast.error(`An error occurred: ${error.error || 'Unknown stream error'}`);
      setIsStreaming(false);
    };

    window.electronAPI.onStreamChunk(handleStreamChunk);
    window.electronAPI.onStreamEnd(handleStreamEnd);
    window.electronAPI.onStreamError(handleStreamError);

    return () => window.electronAPI.removeStreamListeners();
  }, [currentChatId, setChats]);


  const handleSelectChat = (id) => {
    setCurrentChatId(id);
  };

  const handleNewChat = () => {
    const newChat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id);
  };

  const handleDeleteChat = (id) => {
    setChats(prevChats => prevChats.filter(chat => chat.id !== id));
    if (currentChatId === id) {
      setCurrentChatId(null);
    }
    toast.success('Chat deleted');
  };

  const handleRenameChat = (id, newTitle) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, title: newTitle, updatedAt: new Date().toISOString() } : chat
      )
    );
  };

  const handleSendMessage = useCallback((userMessage, images = []) => {
    if (!currentChatId || isStreaming || !selectedModel) {
      console.error('Send message blocked:', { currentChatId, isStreaming, selectedModel });
      return;
    }
    setIsStreaming(true);

    const userMsg = { role: 'user', content: userMessage, images: images };
    const assistantMsg = { role: 'assistant', content: '' };
    let messagesForApi;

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

  const value = {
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