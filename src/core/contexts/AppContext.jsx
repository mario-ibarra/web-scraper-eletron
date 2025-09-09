import React, { createContext, useContext, useState } from 'react';
import { useLocalStorage } from '@core/hooks/useLocalStorage'; // Import our new hook
import { v4 as uuidv4 } from 'uuid'; // For creating unique IDs. Install: npm install uuid

const AppContext = createContext();

export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [chats, setChats] = useLocalStorage('chats', []);
  const [currentChatId, setCurrentChatId] = useLocalStorage('currentChatId', null);

  // --- Chat Management Functions ---

  const handleSelectChat = (id) => {
    setCurrentChatId(id);
  };

  const handleNewChat = () => {
    const newChat = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    setChats(prevChats => [newChat, ...prevChats]);
    setCurrentChatId(newChat.id);
  };

  const handleDeleteChat = (id) => {
    if (window.confirm('Are you sure you want to delete this chat?')) {
      setChats(prevChats => prevChats.filter(chat => chat.id !== id));
      // If the deleted chat was the current one, deselect it
      if (currentChatId === id) {
        setCurrentChatId(null);
      }
    }
  };

  const handleRenameChat = (id, newTitle) => {
    setChats(prevChats =>
      prevChats.map(chat =>
        chat.id === id ? { ...chat, title: newTitle } : chat
      )
    );
  };

  // This is the function the ChatInput will call
  const handleSendMessage = (userMessage) => {
    if (!currentChatId) {
      console.error("Cannot send message, no chat selected.");
      return;
    }

    const newMessage = { role: 'user', content: userMessage };

    setChats(prevChats =>
      prevChats.map(chat => {
        if (chat.id === currentChatId) {
          const updatedMessages = [...chat.messages, newMessage];

          // ✅ Automatically generate a title from the first message
          const needsTitle = chat.title === 'New Chat' && updatedMessages.length === 1;
          const newTitle = needsTitle ? userMessage.substring(0, 50) : chat.title;

          return { ...chat, messages: updatedMessages, title: newTitle };
        }
        return chat;
      })
    );

    // TODO: Here is where you will trigger the call to the backend AI stream
    // For now, we'll just add the user's message.
  };

  // --- Memoized Values ---

  // Find the full chat object for the current ID
  const currentChat = chats.find(chat => chat.id === currentChatId);

  // This is the "value" object that all components will receive
  const value = {
    chats,
    setChats,
    currentChatId,
    setCurrentChatId,
    currentChat,
    onSelectChat: handleSelectChat, // Pass with the name the component expects
    handleNewChat,
    handleDeleteChat,
    handleRenameChat,
    handleSendMessage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};