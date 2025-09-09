// src/main.js
const { app, BrowserWindow, ipcMain, nativeTheme, dialog, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const { registerIpcHandlers } = require('./ipcHandlers');

if (require('electron-squirrel-startup')) {
  app.quit();
}

let pythonProcess = null;

nativeTheme.themeSource = 'dark';

// --- Python Process Management ---

function getPythonPath() {
  const venvPath = path.join(app.getAppPath(), 'backend', '.venv');
  try {
    fs.accessSync(venvPath);
    console.log('[Electron] Virtual environment found.');
    const pythonExe = process.platform === 'win32'
      ? path.join(venvPath, 'Scripts', 'python.exe')
      : path.join(venvPath, 'bin', 'python');
    fs.accessSync(pythonExe);
    console.log(`[Electron] Resolved Python executable: ${pythonExe}`);
    return pythonExe;
  } catch (e) {
    console.error(`[Electron] CRITICAL ERROR: Python executable not found in .venv or .venv itself is missing. Error: ${e.message}`);
    console.warn('[Electron] Falling back to global "python". This may not work correctly.');
    return 'python';
  }
}

function getScriptPath() {
  const scriptPath = path.join(app.getAppPath(), 'backend', 'main.py');
  console.log(`[Electron] Resolved Script Path: ${scriptPath}`);
  return scriptPath;
}

function startPythonBackend() {
  return new Promise((resolve, reject) => {
    const pythonExe = getPythonPath();
    const script = getScriptPath();
    console.log(`[Electron] Attempting to spawn Python process with command: "${pythonExe}" and script: "${script}"`);
    const isWindows = process.platform === 'win32';
    pythonProcess = spawn(pythonExe, [script], { shell: isWindows });

    const checkForReadySignal = (data) => {
      const output = data.toString();
      if (
        output.includes('Running on http://') ||
        output.includes('* Running on') ||
        output.includes('PYTHON_SERVER_READY')
      ) {
        console.log('[Electron] ✅ Python backend is ready and listening.');
        resolve();
      }
    };

    pythonProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`[Python Backend - STDOUT]: ${output}`);
      checkForReadySignal(output);
    });

    pythonProcess.stderr.on('data', (data) => {
      const output = data.toString();
      console.error(`[Python Backend - STDERR]: ${output}`);
      checkForReadySignal(output);
    });

    pythonProcess.on('error', (err) => {
      console.error('[Electron] FATAL: Failed to start Python sub-process.', err);
      reject(err);
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error(`[Python Backend] Process exited unexpectedly with code ${code}.`);
        reject(new Error(`Python backend exited with code ${code}`));
      }
    });

    setTimeout(() => {
      reject(new Error('Python backend did not start within 10 seconds.'));
    }, 10000);
  });
}

// --- ✅ [RESTORED] Window Creation ---
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: path.join(__dirname, 'assets', 'app-icon.ico'), // Make sure you have this icon or change the path
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  });
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
  // For easy debugging, you can uncomment this line:
  // mainWindow.webContents.openDevTools();
}


// --- ✅ [RESTORED] App Menu ---
function createMenu() {
  const template = [
    { label: 'File', submenu: [{ role: 'quit' }] },
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }] },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'togglefullscreen' }] }
  ];
  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}


// --- App Lifecycle ---
app.on('ready', async () => {
  try {
    await startPythonBackend(); // 👈 Now we wait!
    registerIpcHandlers(ipcMain, dialog); // 👈 Safe to register now
    createWindow(); // 👈 Safe to show UI now
    createMenu();
  } catch (err) {
    console.error('[Electron] ❌ Failed to start backend. Shutting down.', err);
    dialog.showErrorBox('Startup Error', `Failed to start Python backend: ${err.message}`);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (pythonProcess) {
    console.log('[Electron] Killing Python process...');
    pythonProcess.kill();
  }
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});