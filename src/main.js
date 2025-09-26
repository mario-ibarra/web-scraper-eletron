// src/main.js (updated)
const { app, BrowserWindow, ipcMain, nativeTheme, dialog, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const { registerIpcHandlers } = require('./ipcHandlers');

// Define webpack entry points (these should be available from your webpack config)
const MAIN_WINDOW_WEBPACK_ENTRY = process.env.MAIN_WINDOW_WEBPACK_ENTRY;
const MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY = process.env.MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY;

const isDev = !app.isPackaged;

if (require('electron-squirrel-startup')) {
  app.quit();
}

let pythonProcess = null;

nativeTheme.themeSource = 'dark';

// --- Python Process Management ---

function getBackendPath() {
  if (isDev) {
    return path.join(__dirname, '..', '..', 'backend');
  } else {
    return path.join(process.resourcesPath, 'backend');
  }
}

function getPythonPath() {
  const backendPath = getBackendPath();
  const venvPath = path.join(backendPath, '.venv');

  console.log(`[Electron] Checking for virtual environment at: ${venvPath}`);

  try {
    fs.accessSync(backendPath);
    console.log(`[Electron] Backend directory found at: ${backendPath}`);

    fs.accessSync(venvPath);
    console.log('[Electron] Virtual environment found.');

    const pythonExe = process.platform === 'win32'
      ? path.join(venvPath, 'Scripts', 'python.exe')
      : path.join(venvPath, 'bin', 'python');

    fs.accessSync(pythonExe);
    console.log(`[Electron] Resolved Python executable: ${pythonExe}`);
    return pythonExe;
  } catch (e) {
    console.error(`[Electron] CRITICAL ERROR: ${e.message}`);
    console.warn('[Electron] Falling back to global "python". This may not work correctly.');
    return 'python';
  }
}

function getScriptPath() {
  const backendPath = getBackendPath();
  const scriptPath = path.join(backendPath, 'main.py');
  console.log(`[Electron] Checking for script at: ${scriptPath}`);

  try {
    fs.accessSync(scriptPath);
    console.log(`[Electron] Script found at: ${scriptPath}`);
  } catch (e) {
    console.error(`[Electron] Script NOT found at: ${scriptPath}`);
    try {
      console.error(`[Electron] Available files in backend directory:`, fs.readdirSync(backendPath));
    } catch (dirError) {
      console.error(`[Electron] Could not read backend directory: ${dirError.message}`);
    }
  }

  return scriptPath;
}

// Wait for the Server to be ready
function waitForServerReady(maxAttempts = 30, interval = 500) {
  return new Promise((resolve, reject) => {
    const http = require('http');
    let attempts = 0;

    const checkServer = () => {
      attempts++;

      const options = {
        hostname: '127.0.0.1',
        port: 5000,
        path: '/health',
        method: 'GET',
        timeout: 2000
      };

      const req = http.request(options, (res) => {
        if (res.statusCode === 200) {
          console.log('[Electron] ✅ Flask server is fully ready and responding to HTTP requests.');
          resolve();
        } else {
          if (attempts < maxAttempts) {
            setTimeout(checkServer, interval);
          } else {
            reject(new Error(`Server not ready after ${maxAttempts} attempts`));
          }
        }
      });

      req.on('error', (err) => {
        if (attempts < maxAttempts) {
          setTimeout(checkServer, interval);
        } else {
          reject(new Error(`Server not ready after ${maxAttempts} attempts: ${err.message}`));
        }
      });

      req.setTimeout(2000, () => {
        req.destroy();
        if (attempts < maxAttempts) {
          setTimeout(checkServer, interval);
        } else {
          reject(new Error('Server timeout after max attempts'));
        }
      });

      req.end();
    };

    setTimeout(checkServer, 1000); // Initial delay before first check
  });
}

function startPythonBackend() {
  return new Promise((resolve, reject) => {
    const pythonExe = getPythonPath();
    const script = getScriptPath();

    console.log(`[Electron] Attempting to spawn Python process with command: "${pythonExe}" and script: "${script}"`);
    console.log(`[Electron] Python executable exists: ${fs.existsSync(pythonExe)}`);
    console.log(`[Electron] Script exists: ${fs.existsSync(script)}`);

    const isWindows = process.platform === 'win32';
    pythonProcess = spawn(pythonExe, [script], { shell: isWindows });

    let serverReady = false;

    const checkForReadySignal = (data) => {
      const output = data.toString();
      if (
        output.includes('Running on http://') ||
        output.includes('* Running on') ||
        output.includes('PYTHON_SERVER_READY')
      ) {
        console.log('[Electron] ✅ Python backend process started, waiting for HTTP server...');
        // Now wait for the actual HTTP server to be ready
        waitForServerReady()
          .then(() => {
            serverReady = true;
            resolve();
          })
          .catch((err) => {
            console.error('[Electron] ❌ Server readiness check failed:', err);
            reject(err);
          });
      }
    };

    pythonProcess.stdout.on('data', (data) => {
      const output = data.toString();
      console.log(`[Python Backend - STDOUT]: ${output}`);
      if (!serverReady) {
        checkForReadySignal(output);
      }
    });

    pythonProcess.stderr.on('data', (data) => {
      const output = data.toString();
      console.error(`[Python Backend - STDERR]: ${output}`);
      if (!serverReady) {
        checkForReadySignal(output);
      }
    });

    pythonProcess.on('error', (err) => {
      console.error('[Electron] FATAL: Failed to start Python sub-process.', err);
      reject(err);
    });

    pythonProcess.on('close', (code) => {
      if (!serverReady && code !== 0) {
        console.error(`[Python Backend] Process exited unexpectedly with code ${code}.`);
        reject(new Error(`Python backend exited with code ${code}`));
      }
    });

    // Increase timeout since we're now doing additional server readiness checks
    setTimeout(() => {
      if (!serverReady) {
        reject(new Error('Python backend did not start and become ready within 15 seconds.'));
      }
    }, 15000);
  });
}

function cleanupPythonProcess() {
  if (pythonProcess) {
    console.log('[Electron] Cleaning up Python process...');
    try {
      // On Windows, use taskkill for thorough cleanup
      if (process.platform === 'win32') {
        const { exec } = require('child_process');
        exec(`taskkill /PID ${pythonProcess.pid} /F`, (error, stdout, stderr) => {
          if (error) {
            console.log(`[Electron] Python process already terminated (PID: ${pythonProcess.pid})`);
          } else {
            console.log(`[Electron] Force killed Python process (PID: ${pythonProcess.pid})`);
          }
        });
      } else {
        // On Unix-like systems
        pythonProcess.kill('SIGTERM');
      }
    } catch (e) {
      console.error('[Electron] Error killing Python process:', e);
    }
    pythonProcess = null;
  }
}

// --- Window Creation ---
function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: isDev
      ? path.join(__dirname, 'assets', 'app-icon.ico')
      : path.join(process.resourcesPath, 'src', 'assets', 'app-icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  });
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
}

// --- App Menu ---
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
  // Clean up any existing Python process before starting new one
  cleanupPythonProcess();

  try {
    await startPythonBackend();
    registerIpcHandlers(ipcMain, dialog);
    createWindow();
    createMenu();
  } catch (err) {
    console.error('[Electron] ❌ Failed to start backend. Shutting down.', err);
    if (app.isReady()) {
      dialog.showErrorBox('Startup Error', `Failed to start Python backend: ${err.message}`);
    }
    app.quit();
  }
});

app.on('before-quit', () => {
  cleanupPythonProcess();
});

app.on('window-all-closed', () => {
  cleanupPythonProcess(); // Use the new cleanup function instead of manual kill
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});