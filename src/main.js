// src/main.js
const { app, ipcMain, dialog, nativeTheme } = require('electron');
const isDev = !app.isPackaged;
const ipcHandlers = require('./ipcHandlers'); // Assuming index.js with registerAll
const BackendManager = require('./main/backendManager');
const WindowManager = require('./main/windowManager');

if (require('electron-squirrel-startup')) {
  app.quit();
}

// These globals are provided by the Webpack plugin
const windowManager = new WindowManager(isDev, MAIN_WINDOW_WEBPACK_ENTRY, MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY);
const backendManager = new BackendManager(isDev);

app.on('ready', async () => {
  try {
    await backendManager.startPythonBackend();
    ipcHandlers.registerAll(ipcMain); // Using our unified registration function
    windowManager.createWindow();
    windowManager.createMenu();
  } catch (err) {
    console.error('[Electron] ❌ Failed to start application.', err);
    dialog.showErrorBox('Fatal Startup Error', `Could not start the application backend:\n\n${err.message}`);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Use 'will-quit' for guaranteed cleanup
app.on('will-quit', () => {
  backendManager.cleanupPythonProcess();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    windowManager.createWindow();
  }
});