// src/core/contexts/streamContext.ts
import { useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import { StreamChunk, StreamError } from './AppContext';

export const useStreamHandlers = (
  modelSource: 'ollama' | 'local',
  isStreaming: boolean,
  setIsStreaming: (streaming: boolean) => void,
  setTokenCount: (count: number) => void,
  updateChatMessages: (chatId: string, updater: (messages: any[]) => any[]) => void,
  currentChatId: string | null
) => {
  const listenersRegistered = useRef({
    ollama: false,
    local: false
  });

  useEffect(() => {
    return () => {
      window.electronAPI.removeStreamListeners();
      window.electronAPI.removeLocalStreamListeners();
      listenersRegistered.current.ollama = false;
      listenersRegistered.current.local = false;
    };
  }, []);

  useEffect(() => {
    const handleStreamChunk = (chunk: StreamChunk) => {
      if (chunk.content && currentChatId) {
        setTokenCount(prev => prev + 1);

        // ✅ Properly update the last assistant message
        updateChatMessages(currentChatId, (prevMessages) => {
          if (prevMessages.length > 0) {
            const lastMessage = prevMessages[prevMessages.length - 1];
            if (lastMessage.role === 'assistant') {
              const updatedMessages = [...prevMessages];
              updatedMessages[updatedMessages.length - 1] = {
                ...lastMessage,
                content: lastMessage.content + chunk.content
              };
              return updatedMessages;
            }
          }
          return prevMessages;
        });
      }
    };

    const handleStreamEnd = () => {
      setIsStreaming(false);
    };

    const handleStreamError = (error: StreamError) => {
      console.error('[Stream] Stream error:', error);
      toast.error(`An error occurred: ${error.error || 'Unknown stream error'}`);
      setIsStreaming(false);
    };

    if (modelSource === 'ollama') {
      if (!listenersRegistered.current.ollama) {
        window.electronAPI.onStreamChunk(handleStreamChunk);
        window.electronAPI.onStreamEnd(handleStreamEnd);
        window.electronAPI.onStreamError(handleStreamError);
        listenersRegistered.current.ollama = true;
        listenersRegistered.current.local = false;
      }
    } else {
      if (!listenersRegistered.current.local) {
        window.electronAPI.onLocalStreamChunk(handleStreamChunk);
        window.electronAPI.onLocalStreamEnd(handleStreamEnd);
        window.electronAPI.onLocalStreamError(handleStreamError);
        listenersRegistered.current.local = true;
        listenersRegistered.current.ollama = false;
      }
    }

    return () => {
      if (modelSource === 'ollama' && listenersRegistered.current.ollama) {
        window.electronAPI.removeStreamListeners();
        listenersRegistered.current.ollama = false;
      } else if (modelSource === 'local' && listenersRegistered.current.local) {
        window.electronAPI.removeLocalStreamListeners();
        listenersRegistered.current.local = false;
      }
    };
  }, [modelSource, setIsStreaming, setTokenCount, updateChatMessages, currentChatId]);
};