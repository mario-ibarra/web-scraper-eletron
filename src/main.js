// src/main.js
const { app, BrowserWindow, ipcMain, nativeTheme, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

if (require('electron-squirrel-startup')) {
  app.quit();
}

let pythonProcess = null;

// Enforce dark theme
nativeTheme.themeSource = 'dark';

// Python backend setup
function getPythonPath() {
  if (!app.isPackaged) {
    const venvPath = path.join(app.getAppPath(), 'backend', '.venv');
    try {
      fs.accessSync(venvPath);
      console.log('[Electron] Virtual environment found.');
      if (process.platform === 'win32') {
        return path.join(venvPath, 'Scripts', 'python.exe');
      }
      return path.join(venvPath, 'bin', 'python');
    } catch (e) {
      console.warn('[Electron] Virtual environment not found. Falling back to global python.');
      return 'python';
    }
  }
  return 'python';
}

function getScriptPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'backend', 'main.py');
  }
  return path.join(app.getAppPath(), 'backend', 'main.py');
}

function startPythonBackend() {
  const pythonExe = getPythonPath();
  const script = getScriptPath();
  console.log(`[Electron] Starting Python backend with executable: ${pythonExe}`);
  console.log(`[Electron] Running script: ${script}`);

  pythonProcess = spawn(pythonExe, [script]);

  pythonProcess.stdout.on('data', (data) => {
    console.log(`[Python Backend]: ${data}`);
  });
  pythonProcess.stderr.on('data', (data) => {
    console.error(`[Python Backend Error]: ${data}`);
  });
}

// Create main window
const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    icon: path.join(__dirname, 'assets', 'app-icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
    },
  });

  mainWindow.setMenu(null);
  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
};

// Upload window
function createUploadWindow() {
  const uploadWindow = new BrowserWindow({
    width: 800,
    height: 600,
    title: 'Upload Document',
    icon: path.join(__dirname, 'assets', 'app-icon.png'),
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  uploadWindow.setMenu(null);
  uploadWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY + '#/upload');
}

// ✅ NEW: Video Processing Integration
function getVideoProcessorPath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'backend', 'video_processor', 'service.py');
  }
  return path.join(app.getAppPath(), 'backend', 'video_processor', 'service.py');
}

ipcMain.handle('process-video', async (event, videoData) => {
  return new Promise((resolve, reject) => {
    try {
      const pythonExe = getPythonPath();
      const scriptPath = getVideoProcessorPath();

      console.log(`[Electron] Starting video processor: ${pythonExe} ${scriptPath}`);

      const videoProcess = spawn(pythonExe, [scriptPath]);

      // Send input data to Python script
      videoProcess.stdin.write(JSON.stringify(videoData));
      videoProcess.stdin.end();

      videoProcess.stdout.on('data', (data) => {
        try {
          const lines = data.toString().split('\n');
          lines.forEach(line => {
            if (line.trim()) {
              const response = JSON.parse(line);
              // Forward progress and status updates to renderer
              event.sender.send(`video-${response.type}`, response.data);

              // Resolve promise when complete
              if (response.type === 'complete') {
                resolve(response.data);
              } else if (response.type === 'error') {
                reject(new Error(response.data.error));
              }
            }
          });
        } catch (parseError) {
          console.error('[Video Processor] Error parsing output:', parseError);
        }
      });

      videoProcess.stderr.on('data', (data) => {
        console.error('[Video Processor Error]:', data.toString());
        const errorData = { error: data.toString() };
        event.sender.send('video-error', errorData);
      });

      videoProcess.on('close', (code) => {
        if (code !== 0) {
          const errorMsg = `Video processor exited with code ${code}`;
          console.error(`[Video Processor] ${errorMsg}`);
          reject(new Error(errorMsg));
        }
      });

      videoProcess.on('error', (error) => {
        console.error('[Video Processor] Failed to start:', error);
        reject(error);
      });

    } catch (error) {
      console.error('[Video Processor] Unexpected error:', error);
      reject(error);
    }
  });
});

// ✅ NEW: File dialog for local video selection
ipcMain.handle('dialog:open-video', async () => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters: [
      { name: 'Videos', extensions: ['mp4', 'avi', 'mov', 'mkv', 'webm', 'flv', 'wmv'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  return result;
});

// Existing file handlers (unchanged)
ipcMain.handle('dialog:save', async (event, options) => {
  const result = await dialog.showSaveDialog(options);
  return result;
});

ipcMain.handle('file:write', async (event, filePath, content) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  } catch (err) {
    console.error('[File Write Error]:', err);
    return { success: false, error: err.message };
  }
});

// App lifecycle
app.on('ready', () => {
  startPythonBackend();
  createWindow();

  const { Menu } = require('electron');

  const template = [
    {
      label: 'File',
      submenu: [
        { role: 'quit', label: 'Quit', accelerator: 'CmdOrCtrl+Q' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ],
    },
    {
      label: 'Selection',
      submenu: [
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);

  ipcMain.on('open-upload-window', () => {
    createUploadWindow();
  });
});

app.on('window-all-closed', () => {
  if (pythonProcess) {
    pythonProcess.kill();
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