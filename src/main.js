// src/main.js 
const { app, BrowserWindow, ipcMain, dialog, nativeTheme } = require('electron'); // Add BrowserWindow and ipcMain
const { registerIpcHandlers } = require('./ipcHandlers');
const BackendManager = require('./main/backendManager');
const WindowManager = require('./main/windowManager');

// Define webpack entry points (these should be available from your webpack config)
const MAIN_WINDOW_WEBPACK_ENTRY = process.env.MAIN_WINDOW_WEBPACK_ENTRY;
const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY = process.env.MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY;

const isDev = !app.isPackaged;

if (require('electron-squirrel-startup')) {
  app.quit();
}

app.disableHardwareAcceleration(); // For consistency across systems
nativeTheme.themeSource = 'dark';

// Initialize managers
const backendManager = new BackendManager(isDev);
const windowManager = new WindowManager(isDev, MAIN_WINDOW_WEBPACK_ENTRY, MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY);

// --- App Lifecycle ---
app.on('ready', async () => {
  // Clean up any existing Python process before starting new one
  backendManager.cleanupPythonProcess();

  try {
    await backendManager.startPythonBackend();
    registerIpcHandlers(ipcMain, dialog);
    windowManager.createWindow();
    windowManager.createMenu();
  } catch (err) {
    console.error('[Electron] ❌ Failed to start backend. Shutting down.', err);
    if (app.isReady()) {
      dialog.showErrorBox('Startup Error', `Failed to start Python backend: ${err.message}`);
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  backendManager.cleanupPythonProcess();
});

app.on('window-all-closed', () => {
  backendManager.cleanupPythonProcess();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    windowManager.createWindow();
  }
});