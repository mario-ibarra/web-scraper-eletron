import React, { useState, useEffect, useRef } from 'react';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import WelcomeScreen from '../screens/WelcomeScreen';
import { startChatStream, stopChatStream, isStreamActive, updateStreamHandlers } from '../../services/chatService';

const API_BASE_URL = 'http://127.0.0.1:5000';

function AgentChatWindow({ currentChat: propCurrentChat, onUpdateChat, allModels, fontSettings }) {
  const [currentChat, setCurrentChat] = useState(propCurrentChat);
  const [isThinking, setIsThinking] = useState(false);
  const [selectedModel, setSelectedModel] = useState(propCurrentChat?.model || 'llama3.1');
  const [lastAssistantMessage, setLastAssistantMessage] = useState('');

  const messagesEndRef = useRef(null);
  const componentMountedRef = useRef(false);
  const speechSynthesisRef = useRef(null);

  useEffect(() => {
    setCurrentChat(prev => {
      if (!propCurrentChat) return null;
      if (!prev || prev.id !== propCurrentChat.id) return propCurrentChat;

      const prevTime = new Date(prev.updatedAt || prev.createdAt).getTime();
      const newTime = new Date(propCurrentChat.updatedAt || propCurrentChat.createdAt).getTime();

      if (newTime > prevTime || propCurrentChat.messages.length > prev.messages.length) {
        return propCurrentChat;
      }

      return prev;
    });

    if (propCurrentChat?.model) {
      setSelectedModel(propCurrentChat.model);
    }
  }, [propCurrentChat]);

  useEffect(() => {
    componentMountedRef.current = true;

    if (currentChat?.id) {
      if (isStreamActive(currentChat.id)) {
        console.log(`[AgentChatWindow] Found active stream for chat ${currentChat.id}. Reattaching.`);
        setIsThinking(true);
        updateStreamHandlers(
          currentChat.id,
          handleStreamChunk,
          handleStreamComplete
        );
      } else {
        setIsThinking(false);
      }
    }

    return () => {
      componentMountedRef.current = false;
      // Clean up any ongoing speech
      if (speechSynthesisRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, [currentChat?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentChat?.messages?.length]);

  // Get the last assistant message for TTS
  useEffect(() => {
    if (currentChat?.messages && currentChat.messages.length > 0) {
      const lastMessage = currentChat.messages[currentChat.messages.length - 1];
      if (lastMessage.role === 'assistant' && lastMessage.content) {
        setLastAssistantMessage(lastMessage.content);
      }
    }
  }, [currentChat?.messages]);

  const handleStreamChunk = (chunk) => {
    if (!componentMountedRef.current) return;

    setCurrentChat(prev => {
      if (!prev) return prev;
      const newMessages = [...prev.messages];
      let lastMessage = newMessages[newMessages.length - 1];

      if (lastMessage && lastMessage.role === 'assistant') {
        lastMessage.content += chunk;
      } else {
        newMessages.push({ role: 'assistant', content: chunk });
      }

      const updated = { ...prev, messages: newMessages };
      onUpdateChat(updated);
      return updated;
    });
  };

  const handleStreamComplete = () => {
    if (!componentMountedRef.current) return;
    setIsThinking(false);
  };

  const handleSubmit = async ({ prompt, attachedImages }) => {
    if (isThinking || !currentChat) return;

    let userMessage;

    if (attachedImages && attachedImages.length > 0) {
      userMessage = {
        role: 'user',
        content: prompt || 'Describe this image',
        images: attachedImages.map(img => img.data.split(',')[1])
      };
    } else {
      userMessage = { role: 'user', content: prompt };
    }

    const messagesForApi = [...currentChat.messages, userMessage];

    const updatedChat = {
      ...currentChat,
      model: selectedModel,
      messages: [
        ...messagesForApi,
        { role: 'assistant', content: '' }
      ]
    };

    setCurrentChat(updatedChat);
    onUpdateChat(updatedChat);
    setIsThinking(true);

    const isVisionModel = selectedModel.toLowerCase().includes('llava') ||
      selectedModel.toLowerCase().includes('bakllava') ||
      selectedModel.toLowerCase().includes('moondream');

    if (isVisionModel) {
      try {
        const response = await fetch(`${API_BASE_URL}/vision-chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: selectedModel,
            messages: messagesForApi
          })
        });

        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let done = false;

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) {
            const chunk = decoder.decode(value);
            handleStreamChunk(chunk);
          }
        }
        handleStreamComplete();
      } catch (error) {
        console.error('Vision model error:', error);
        handleStreamChunk(`Error: ${error.message}`);
        handleStreamComplete();
      }
    } else {
      startChatStream(
        currentChat.id,
        selectedModel,
        messagesForApi,
        handleStreamChunk,
        handleStreamComplete
      );
    }
  };

  const handleStop = () => {
    if (currentChat?.id) {
      stopChatStream(currentChat.id);
      setIsThinking(false);
    }
  };

  const handleSpeakLastResponse = (text) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      // Create and configure utterance
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;  // Speed (0.1 to 10)
      utterance.pitch = 1.0; // Pitch (0 to 2)
      utterance.volume = 1.0; // Volume (0 to 1)

      // Optional: Set voice
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        // Use a natural sounding voice if available
        const naturalVoice = voices.find(voice =>
          voice.name.includes('Natural') ||
          voice.name.includes('Premium') ||
          voice.name.includes('Enhanced')
        ) || voices[0];
        utterance.voice = naturalVoice;
      }

      // Handle events
      utterance.onend = () => {
        console.log('Speech finished');
      };

      utterance.onerror = (event) => {
        console.error('Speech error:', event);
      };

      // Speak
      window.speechSynthesis.speak(utterance);
      speechSynthesisRef.current = utterance;
    } else {
      console.warn('Speech synthesis not supported in this browser');
      alert('Text-to-speech is not supported in your browser.');
    }
  };

  if (!currentChat) {
    return <WelcomeScreen />;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-shrink-0 p-4 border-b border-gray-700">
        <ChatHeader selectedModel={selectedModel} onModelChange={setSelectedModel} models={allModels} />
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {currentChat.messages.length > 0 ? (
          <MessageList messages={currentChat.messages} />
        ) : (
          <WelcomeScreen onPromptSelect={(prompt) => handleSubmit({ prompt, attachedImages: [] })} />
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex-shrink-0 border-t border-gray-700 p-4 bg-gray-800">
        <ChatInput
          isThinking={isThinking}
          onSubmit={handleSubmit}
          onStop={handleStop}
          onSpeakLastResponse={handleSpeakLastResponse}
          lastAssistantMessage={lastAssistantMessage}
        />
      </div>
    </div>
  );
}

export default AgentChatWindow;