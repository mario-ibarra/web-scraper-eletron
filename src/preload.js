//src/preload.js

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // --- Model and Chat Handlers ---
  getModels: () => ipcRenderer.invoke('get-models'),
  streamChat: (args) => ipcRenderer.send('ollama-stream', args),
  stopStream: () => ipcRenderer.send('ollama-stream-stop'),
  onStreamChunk: (callback) => ipcRenderer.on('ollama-stream-chunk', (_event, value) => callback(value)),
  onStreamEnd: (callback) => ipcRenderer.on('ollama-stream-end', (_event) => callback()),
  onStreamError: (callback) => ipcRenderer.on('ollama-stream-error', (_event, value) => callback(value)),
  removeStreamListeners: () => {
    ipcRenderer.removeAllListeners('ollama-stream-chunk');
    ipcRenderer.removeAllListeners('ollama-stream-end');
    ipcRenderer.removeAllListeners('ollama-stream-error');
  },

  // --- File and Dialog Handlers ---
  // ✅ FIX: This line was missing. It connects the React call to the main process.
  openImageDialog: () => ipcRenderer.invoke('dialog:open-image'),

  showSaveDialog: (options) => ipcRenderer.invoke('dialog:save', options),
  writeFile: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content),
});