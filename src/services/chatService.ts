// src/services/chatService.ts

const API_BASE_URL = 'http://127.0.0.1:5000';

// Define interfaces for our data structures
interface Message {
  role: string;
  content: string;
  images?: string[];
}

interface StreamHandler {
  reader: ReadableStreamDefaultReader<Uint8Array>;
  onChunk: (chunk: string) => void;
  onComplete: () => void;
}

interface ActiveStreams {
  [key: string]: StreamHandler;
}

const activeStreams: ActiveStreams = {};

async function readStream(chatId: string): Promise<void> {
  const stream = activeStreams[chatId];
  if (!stream) return;
  const decoder = new TextDecoder();
  try {
    const { value, done } = await stream.reader.read();
    if (done || !activeStreams[chatId]) { // Also check if it was stopped externally
      if (stream.onComplete) stream.onComplete();
      delete activeStreams[chatId];
      return;
    }
    const chunk = decoder.decode(value, { stream: true });
    if (stream.onChunk) stream.onChunk(chunk);
    readStream(chatId); // Continue reading
  } catch (error) {
    console.error(`[ChatService] Error reading stream ${chatId}:`, error);
    if (stream.onComplete) stream.onComplete();
    delete activeStreams[chatId];
  }
}

export async function startChatStream(
  chatId: string,
  model: string,
  messages: Message[],
  onChunk: (chunk: string) => void,
  onComplete: () => void
): Promise<void> {
  if (activeStreams[chatId]) {
    console.warn(`[ChatService] Stream for chat ${chatId} already active. Updating handlers.`);
    updateStreamHandlers(chatId, onChunk, onComplete);
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages }),
    });

    if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

    activeStreams[chatId] = { reader: response.body.getReader(), onChunk, onComplete };
    readStream(chatId);
  } catch (error) {
    console.error(`[ChatService] Failed to start stream for ${chatId}:`, error);
    onChunk(`\n\n**Error:** Could not connect to the model.`);
    onComplete();
  }
}

export function stopChatStream(chatId: string): void {
  if (activeStreams[chatId]) {
    console.log(`[ChatService] Stopping stream for chat ${chatId}`);
    activeStreams[chatId].reader.cancel().catch(e => { }); // Cancel the reader
    delete activeStreams[chatId]; // Immediately remove from active list
  }
}

// --- NEW & IMPORTANT FUNCTIONS ---

/**
 * Checks if a stream is currently active for a given chat ID.
 * @param {string} chatId
 * @returns {boolean}
 */
export function isStreamActive(chatId: string): boolean {
  return !!activeStreams[chatId];
}

/**
 * Updates the callback functions for an already active stream.
 * This is the key to "reattaching" the UI.
 * @param {string} chatId
 * @param {function} onChunk
 * @param {function} onComplete
 */
export function updateStreamHandlers(
  chatId: string,
  onChunk: (chunk: string) => void,
  onComplete: () => void
): void {
  if (activeStreams[chatId]) {
    console.log(`[ChatService] Reattaching UI handlers for chat ${chatId}`);
    activeStreams[chatId].onChunk = onChunk;
    activeStreams[chatId].onComplete = onComplete;
  }
}

/**
 * Fetches the list of available Ollama models from the backend.
 * @returns {Promise<Array>} A promise that resolves to an array of model objects.
 */
export const getOllamaModels = async (): Promise<any> => {
  try {
    const response = await fetch(`${API_BASE_URL}/models`);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch models: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;

  } catch (error) {
    console.error("Error in getOllamaModels service:", error);
    throw error;
  }
};