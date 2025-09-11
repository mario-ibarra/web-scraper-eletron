// src/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Model and Chat APIs
  getModels: () => ipcRenderer.invoke('get-models'),
  streamChat: (params) => ipcRenderer.send('ollama-stream', params),

  // Event listeners for streaming
  onStreamChunk: (callback) => ipcRenderer.on('ollama-stream-chunk', (_event, value) => callback(value)),
  onStreamEnd: (callback) => ipcRenderer.on('ollama-stream-end', (_event) => callback()),
  onStreamError: (callback) => ipcRenderer.on('ollama-stream-error', (_event, value) => callback(value)),

  // Cleanup function to prevent memory leaks
  removeStreamListeners: () => {
    ipcRenderer.removeAllListeners('ollama-stream-chunk');
    ipcRenderer.removeAllListeners('ollama-stream-end');
    ipcRenderer.removeAllListeners('ollama-stream-error');
  },

  // File and Dialog APIs
  showSaveDialog: (options) => ipcRenderer.invoke('dialog:save', options),
  writeFile: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content),
  stopStream: () => ipcRenderer.send('ollama-stream-stop'),
});