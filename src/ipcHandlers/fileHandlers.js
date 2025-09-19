// src/ipcHandlers/fileHandlers.js
const fs = require('fs');
const mime = require('mime-types');

function register(ipcMain, dialog) {
  ipcMain.handle('dialog:open-image', async (event) => {
    const { canceled, filePaths } = await dialog.showOpenDialog({
      properties: ['openFile'],
      filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp'] }],
    });
    if (!canceled && filePaths.length > 0) {
      try {
        const imagePath = filePaths[0];
        const data = fs.readFileSync(imagePath);
        const base64 = data.toString('base64');
        const mimeType = mime.lookup(imagePath) || 'application/octet-stream';
        return { canceled: false, file: { path: imagePath, mimeType, base64 } };
      } catch (err) {
        console.error('Failed to read image file:', err);
        return { canceled: true, error: err.message };
      }
    }
    return { canceled: true, filePaths: [] };
  });

  ipcMain.handle('dialog:save', async (event, options) => {
    return await dialog.showSaveDialog(options);
  });

  ipcMain.handle('file:write', async (event, filePath, content) => {
    try {
      fs.writeFileSync(filePath, content, 'utf-8');
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  });
}

module.exports = { register };