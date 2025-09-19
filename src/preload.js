// src/preload.js
const { contextBridge, ipcRenderer } = require('electron');

// Track listeners to prevent duplicates
const listeners = {
  'ollama-stream-chunk': [],
  'ollama-stream-end': [],
  'ollama-stream-error': [],
  'local-stream-chunk': [],
  'local-stream-end': [],
  'local-stream-error': []
};

contextBridge.exposeInMainWorld('electronAPI', {
  // Model methods
  getModels: () => ipcRenderer.invoke('get-models'),
  getLocalModels: () => ipcRenderer.invoke('getLocalModels'),
  getModelMetadata: () => ipcRenderer.invoke('getModelMetadata'),
  downloadModel: (modelId) => ipcRenderer.invoke('downloadModel', modelId),
  deleteModel: (modelId) => ipcRenderer.invoke('deleteModel', modelId),
  setActiveModel: (modelId) => ipcRenderer.invoke('setActiveModel', modelId),

  // Ollama stream methods
  streamChat: (data) => ipcRenderer.send('ollama-stream', data),
  stopStream: () => ipcRenderer.send('ollama-stream-stop'),
  onStreamChunk: (callback) => {
    const handler = (_, data) => callback(data);
    listeners['ollama-stream-chunk'].push(handler);
    ipcRenderer.on('ollama-stream-chunk', handler);
  },
  onStreamEnd: (callback) => {
    const handler = () => callback();
    listeners['ollama-stream-end'].push(handler);
    ipcRenderer.on('ollama-stream-end', handler);
  },
  onStreamError: (callback) => {
    const handler = (_, data) => callback(data);
    listeners['ollama-stream-error'].push(handler);
    ipcRenderer.on('ollama-stream-error', handler);
  },
  removeStreamListeners: () => {
    listeners['ollama-stream-chunk'].forEach(handler => {
      ipcRenderer.removeListener('ollama-stream-chunk', handler);
    });
    listeners['ollama-stream-end'].forEach(handler => {
      ipcRenderer.removeListener('ollama-stream-end', handler);
    });
    listeners['ollama-stream-error'].forEach(handler => {
      ipcRenderer.removeListener('ollama-stream-error', handler);
    });
    listeners['ollama-stream-chunk'] = [];
    listeners['ollama-stream-end'] = [];
    listeners['ollama-stream-error'] = [];
  },

  // Local stream methods
  localStream: (data) => ipcRenderer.send('local-stream', data),
  stopLocalStream: () => ipcRenderer.send('local-stream-stop'),
  onLocalStreamChunk: (callback) => {
    const handler = (_, data) => callback(data);
    listeners['local-stream-chunk'].push(handler);
    ipcRenderer.on('local-stream-chunk', handler);
  },
  onLocalStreamEnd: (callback) => {
    const handler = () => callback();
    listeners['local-stream-end'].push(handler);
    ipcRenderer.on('local-stream-end', handler);
  },
  onLocalStreamError: (callback) => {
    const handler = (_, data) => callback(data);
    listeners['local-stream-error'].push(handler);
    ipcRenderer.on('local-stream-error', handler);
  },
  removeLocalStreamListeners: () => {
    listeners['local-stream-chunk'].forEach(handler => {
      ipcRenderer.removeListener('local-stream-chunk', handler);
    });
    listeners['local-stream-end'].forEach(handler => {
      ipcRenderer.removeListener('local-stream-end', handler);
    });
    listeners['local-stream-error'].forEach(handler => {
      ipcRenderer.removeListener('local-stream-error', handler);
    });
    listeners['local-stream-chunk'] = [];
    listeners['local-stream-end'] = [];
    listeners['local-stream-error'] = [];
  },

  // File methods
  openImageDialog: () => ipcRenderer.invoke('dialog:open-image'),
  saveDialog: (options) => ipcRenderer.invoke('dialog:save', options),
  writeFile: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content)
});