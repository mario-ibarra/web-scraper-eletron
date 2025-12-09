//src/preload.js
const { contextBridge, ipcRenderer } = require('electron');

// Initialize listeners array to track event handlers
const listeners = {
  'local-stream-chunk': [],
  'local-stream-end': [],
  'local-stream-error': [],
  'ollama-stream-chunk': [],
  'ollama-stream-end': [],
  'ollama-stream-error': []
};

contextBridge.exposeInMainWorld('electronAPI', {
  // Model methods
  getLocalModels: () => ipcRenderer.invoke('getLocalModels'),
  getModelMetadata: () => ipcRenderer.invoke('getModelMetadata'),
  downloadModel: (modelId) => ipcRenderer.invoke('downloadModel', modelId),
  deleteModel: (modelId) => ipcRenderer.invoke('deleteModel', modelId),
  setActiveModel: (modelId) => ipcRenderer.invoke('setActiveModel', modelId),
  openModelsFolder: () => ipcRenderer.invoke('open-models-folder'),
  importModel: () => ipcRenderer.invoke('import-model'),
  onImportModelProgress: (callback) => {
    const handler = (_, data) => callback(data);
    ipcRenderer.on('import-model-progress', handler);
    return () => ipcRenderer.removeListener('import-model-progress', handler);
  },


  // Local stream methods
  localStream: (data) => ipcRenderer.send('local-stream', data),
  stopLocalStream: () => ipcRenderer.send('stop-local-stream'), // Fixed: was 'local-stream-stop'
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
    listeners['local-stream-chunk'].forEach(handler => ipcRenderer.removeListener('local-stream-chunk', handler));
    listeners['local-stream-end'].forEach(handler => ipcRenderer.removeListener('local-stream-end', handler));
    listeners['local-stream-error'].forEach(handler => ipcRenderer.removeListener('local-stream-error', handler));
    listeners['local-stream-chunk'] = [];
    listeners['local-stream-end'] = [];
    listeners['local-stream-error'] = [];
  },

  // File methods
  openImageDialog: () => ipcRenderer.invoke('dialog:open-image'),
  saveDialog: (options) => ipcRenderer.invoke('dialog:save', options),
  writeFile: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content),

  // Job scraper methods
  searchJobs: (filters) => ipcRenderer.invoke('searchJobs', filters),
  openExternal: (url) => ipcRenderer.invoke('openExternal', url),
  onJobSearchProgress: (callback) => {
    const handler = (_, data) => callback(data);
    ipcRenderer.on('job-search-progress', handler);
    return () => ipcRenderer.removeListener('job-search-progress', handler);
  },
});