//src/ipcHandlers/index.js
const modelHandlers = require('./modelHandlers');
const chatHandlers = require('./chatHandlers');
const fileHandlers = require('./fileHandlers');

function registerIpcHandlers(ipcMain, dialog) {
  console.log('[IPC] Registering all application IPC handlers...');

  // Register all handler modules
  modelHandlers.register(ipcMain);
  chatHandlers.register(ipcMain, dialog);
  fileHandlers.register(ipcMain, dialog);

  console.log('[IPC] All handlers registered successfully.');
}

module.exports = { registerIpcHandlers };