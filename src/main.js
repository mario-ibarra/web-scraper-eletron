// src/main.js
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
// --- CHANGE 1: Import the 'exec' function ---
const { spawn, exec } = require('child_process');
const fetch = require('node-fetch');
const ipcHandlers = require('./ipcHandlers');

let pythonProcess = null;
let mainWindow;

// ... (The spawnPythonProcess, waitForFlask, and createWindow functions remain unchanged) ...
function spawnPythonProcess() {
  const appPath = app.getAppPath();
  const venvPath = path.join(appPath, 'backend', '.venv', 'Scripts', 'python.exe');
  const scriptPath = path.join(appPath, 'backend', 'main.py');

  console.log('[Electron] Resolved Python executable:', venvPath);
  console.log('[Electron] Resolved Script path:', scriptPath);

  const options = {
    env: {
      ...process.env,
      PYTHONUTF8: '1',
    },
  };

  console.log(`[Electron] Attempting to spawn Python process...`);
  pythonProcess = spawn(venvPath, [scriptPath], options);

  pythonProcess.stdout.on('data', (data) => {
    console.log(`[Python Backend - STDOUT]: ${data.toString().trim()}`);
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`[Python Backend - STDERR]: ${data.toString().trim()}`);
  });

  pythonProcess.on('close', (code) => {
    console.log(`[Electron] Python backend process exited with code ${code}`);
    pythonProcess = null;
  });

  pythonProcess.on('error', (err) => {
    console.error('[Electron] Failed to start Python backend process.', err);
  });
}

async function waitForFlask() {
  console.log('[Electron] 🚀 Python backend process started, waiting for HTTP server...');
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch('http://127.0.0.1:5500/api/health');
      if (response.ok) {
        console.log('[Electron] ✅ Flask server is fully ready.');
        return true;
      }
    } catch (e) { /* Wait and retry */ }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  console.error('[Electron] ❌ Timed out waiting for Flask server to start.');
  return false;
}

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  });

  if (MAIN_WINDOW_WEBPACK_ENTRY) {
    mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
    //mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }
};


app.on('ready', async () => {
  spawnPythonProcess();
  const flaskReady = await waitForFlask();

  if (!flaskReady) {
    console.error("Could not initialize app, Flask backend did not start.");
    app.quit();
    return;
  }

  createWindow();

  // Register IPC handlers after window is created
  ipcHandlers.registerAll(ipcMain, mainWindow);
});

// --- CHANGE 2: Replace the entire 'window-all-closed' handler ---
app.on('window-all-closed', () => {
  if (pythonProcess) {
    console.log('[Electron] Cleaning up Python process...');

    // Use the robust taskkill command on Windows
    if (process.platform === 'win32') {
      const pid = pythonProcess.pid;
      const command = `taskkill /PID ${pid} /T /F`; // /T kills child processes, /F forces it
      exec(command, (err, stdout, stderr) => {
        if (err) {
          console.error(`[Electron] Failed to kill process ${pid}:`, err);
          return;
        }
        console.log(`[Electron] Successfully killed process tree for PID ${pid}.`);
      });
    } else {
      // Use the standard kill command on other platforms
      pythonProcess.kill();
    }
  }

  if (process.platform !== 'darwin') {
    app.quit();
  }
});


app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});