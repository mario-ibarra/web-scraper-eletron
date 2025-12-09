// src/ipcHandlers/index.js

const modelHandlers = require('./modelHandlers');
const chatHandlers = require('./chatHandlers');
const fileHandlers = require('./fileHandlers');
const { registerJobHandlers } = require('./jobHandlers');
// Add any other handlers you create here

/**
 * Registers all application IPC handlers with the main process.
 * @param {import('electron').IpcMain} ipcMain - The IpcMain instance from Electron.
 * @param {import('electron').BrowserWindow} mainWindow - The main application window.
 */
function registerAll(ipcMain, mainWindow) {
  console.log('[IPC] Registering all application IPC handlers...');

  modelHandlers.register(ipcMain);
  chatHandlers.register(ipcMain);
  fileHandlers.register(ipcMain);
  registerJobHandlers(mainWindow);
  // Add calls to other handlers' register functions here

  console.log('[IPC] All handlers registered successfully.');
}

module.exports = {
  registerAll,
};