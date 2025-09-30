// src/main/windowManager.js
const { BrowserWindow, Menu } = require('electron');
const path = require('path');

class WindowManager {
  constructor(isDev, mainWindowWebpackEntry, mainWindowPreloadWebpackEntry) {
    this.isDev = isDev;
    this.mainWindowWebpackEntry = mainWindowWebpackEntry;
    this.mainWindowPreloadWebpackEntry = mainWindowPreloadWebpackEntry;
  }

  createWindow() {
    const mainWindow = new BrowserWindow({
      width: 1280,
      height: 800,
      icon: this.isDev
        ? path.join(__dirname, '..', 'assets', 'app-icon.ico') // Updated path
        : path.join(process.resourcesPath, 'src', 'assets', 'app-icon.ico'),
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: this.mainWindowPreloadWebpackEntry,
      },
    });
    mainWindow.loadURL(this.mainWindowWebpackEntry);
    return mainWindow;
  }

  createMenu() {
    const template = [
      { label: 'File', submenu: [{ role: 'quit' }] },
      { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }] },
      { label: 'View', submenu: [{ role: 'reload' }, { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'togglefullscreen' }] }
    ];
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }
}

module.exports = WindowManager;