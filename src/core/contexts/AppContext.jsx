import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '@core/hooks/useLocalStorage';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // --- These are the ONLY state variables we should be using ---
  const [chats, setChats] = useLocalStorage('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage('currentChatId', null);
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useLocalStorage('selectedModel', '');
  const [isStreaming, setIsStreaming] = useState(false);

  // --- Effects (No changes needed here, they are correct) ---
  useEffect(() => {
    const fetchModels = async () => {
      console.log('Fetching models...');
      const response = await window.electronAPI.getModels();
      if (response.models) {
        setModels(response.models);
        const modelTags = response.models.map(m => m.model);
        if (!selectedModel || !modelTags.includes(selectedModel)) {
          setSelectedModel(modelTags[0] || '');
        }
      } else {
        console.error("Failed to fetch models:", response.error);
      }
    };
    fetchModels();
  }, []); // The empty dependency array is correct.


  useEffect(() => {
    // ✅ This is the corrected, IMMUTABLE version of handleStreamChunk
    const handleStreamChunk = (chunk) => {
      if (chunk.content) {
        // Add a log to confirm this function is now firing
        console.log('[AppContext] Stream chunk received:', chunk.content);

        setChats(prevChats =>
          prevChats.map(chat => {
            // Find the active chat
            if (chat.id === currentChatId) {
              // Create a completely new messages array
              const updatedMessages = chat.messages.map((msg, index) => {
                // Find the last message (the assistant's placeholder)
                if (index === chat.messages.length - 1 && msg.role === 'assistant') {
                  // Return a NEW message object with the combined content
                  return { ...msg, content: msg.content + chunk.content };
                }
                // Return all other messages unchanged
                return msg;
              });
              // Return a NEW chat object with the NEW messages array
              return { ...chat, messages: updatedMessages };
            }
            // Return all other chats unchanged
            return chat;
          })
        );
      }
    };

    const handleStreamEnd = () => {
      console.log('[AppContext] Stream ended.');
      setIsStreaming(false);
    };
    const handleStreamError = (error) => {
      console.error('[AppContext] Stream error:', error);
      setIsStreaming(false);
    };

    // This setup part remains the same
    window.electronAPI.onStreamChunk(handleStreamChunk);
    window.electronAPI.onStreamEnd(handleStreamEnd);
    window.electronAPI.onStreamError(handleStreamError);

    return () => window.electronAPI.removeStreamListeners();
  }, [currentChatId, setChats]); // Dependencies are correct

  

  // --- Chat Management Functions (HERE ARE THE FIXES) ---

  const handleSelectChat = (id) => {
    setCurrentChatId(id);
  };

  // ✅ FIX 1: Corrected handleNewChat. It should not use tempChat or setActiveView.
  // Its only job is to update the DATA. The UI will react to this change.
  const handleNewChat = () => {
    const newChat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id); // This will trigger the `key` change in AppLayout
  };

  const handleDeleteChat = (id) => {
    if (window.confirm('Are you sure you want to delete this chat?')) {
      setChats(prevChats => prevChats.filter(chat => chat.id !== id));
      if (currentChatId === id) {
        setCurrentChatId(null);
      }
      toast.success('Chat deleted');
    }
  };

 

  // ✅ FIX 3: Corrected handleRenameChat. Simplified to remove `tempChat` logic.
  const handleRenameChat = (id, newTitle) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, title: newTitle } : chat
      )
    );
  };

 // Send Message fuction with new refactor

  const handleSendMessage = useCallback((userMessage) => {
    console.log('[AppContext] handleSendMessage received:', userMessage);

    if (!currentChatId || isStreaming || !selectedModel) {
      console.error('[AppContext] Send message blocked!', {
        currentChatId,
        isStreaming,
        selectedModel,
      });
      return;
    }

    setIsStreaming(true);

    const userMsg = { role: 'user', content: userMessage };
    const assistantMsg = { role: 'assistant', content: '' };
    let messagesForApi;

    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === currentChatId) {
          messagesForApi = [...chat.messages, userMsg];
          const updatedMessages = [...messagesForApi, assistantMsg];

          const needsTitle = chat.title === 'New Chat' && chat.messages.length === 0;
          const newTitle = needsTitle ? userMessage.substring(0, 40) : chat.title;

          return { ...chat, messages: updatedMessages, title: newTitle };
        }
        return chat;
      })
    );

    window.electronAPI.streamChat({
      model: selectedModel,
      messages: messagesForApi,
    });
  }, [currentChatId, isStreaming, selectedModel, setChats]);


  const handleSendMessageToChat = (chatId, userMessage) => {
    console.log('[AppContext] handleSendMessageToChat received:', { chatId, userMessage });

    if (!chatId || !userMessage.trim()) return;

    const userMsg = { role: 'user', content: userMessage };

    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === chatId) {
          const updatedMessages = [...chat.messages, userMsg];
          const needsTitle = chat.title === 'New Chat' && chat.messages.length === 0;
          const newTitle = needsTitle ? userMessage.substring(0, 40) : chat.title;

          return { ...chat, messages: updatedMessages, title: newTitle, updatedAt: new Date().toISOString() };
        }
        return chat;
      })
    );

    // Optional: trigger LLM response for this chat
    // window.electronAPI.streamChat({ model: selectedModel, messages: updatedMessages });
  };

  // src/core/contexts/AppContext.jsx
  const handleStopStream = () => {
    console.log('[AppContext] Stopping stream...');
    window.electronAPI.stopStream();
    setIsStreaming(false); // Immediately update UI
  };





  // --- Value provided to the rest of the app ---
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
    handleSendMessageToChat,
    models,
    selectedModel,
    setSelectedModel,
    isStreaming,
    handleStopStream,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

