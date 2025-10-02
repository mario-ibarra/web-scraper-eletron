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
      // Icon pathing is handled by forge.config.js, so we don't need complex logic here
      webPreferences: {
        preload: this.mainWindowPreloadWebpackEntry,
      },
    });

    // This logic correctly handles dev vs. production URLs
    mainWindow.loadURL(this.mainWindowWebpackEntry);

    if (this.isDev) {
      mainWindow.webContents.openDevTools();
    }
    return mainWindow;
  }

  createMenu() {
    // This is a good starter menu
    const template = [
      { role: 'fileMenu' },
      { role: 'editMenu' },
      { role: 'viewMenu' },
      { role: 'windowMenu' }
    ];
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
  }
}

module.exports = WindowManager;