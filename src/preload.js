// src/preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  ipcRenderer: {
    send: (channel, data) => {
      const validChannels = ['open-upload-window'];
      if (validChannels.includes(channel)) {
        ipcRenderer.send(channel, data);
      }
    },
    on: (channel, listener) => {
      // You can add listeners if needed later
    },
  },
});

// ✅ New: File Save API
contextBridge.exposeInMainWorld('electronAPI', {
  showSaveDialog: (options) => ipcRenderer.invoke('dialog:save', options),
  writeFile: (filePath, content) => ipcRenderer.invoke('file:write', filePath, content)
});

