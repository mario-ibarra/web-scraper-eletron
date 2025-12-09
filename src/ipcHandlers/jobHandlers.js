// src/ipcHandlers/jobHandlers.js
const { ipcMain, shell } = require('electron');

const BACKEND_URL = 'http://127.0.0.1:5500';

/**
 * Register job scraper IPC handlers
 * @param {BrowserWindow} mainWindow - The main application window for sending progress events
 */
function registerJobHandlers(mainWindow) {
  console.log('[IPC] Registering job scraper handlers...');

  // Search for jobs
  ipcMain.handle('searchJobs', async (event, filters) => {
    console.log('[IPC] searchJobs called with filters:', filters);

    try {
      const response = await fetch(`${BACKEND_URL}/api/search_jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          keywords: filters.keywords,
          location: filters.location,
          sources: filters.sources,
          jobType: filters.jobType,
          datePosted: filters.datePosted,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('[IPC] Job search failed:', errorData);
        return {
          success: false,
          error: errorData.error || `HTTP ${response.status}`,
          jobs: [],
        };
      }

      const result = await response.json();
      console.log(`[IPC] Job search returned ${result.jobs?.length || 0} jobs`);

      return {
        success: result.success !== false,
        jobs: result.jobs || [],
        errors: result.errors,
        totalFound: result.total_found,
      };
    } catch (error) {
      console.error('[IPC] Error in searchJobs:', error);
      return {
        success: false,
        error: error.message,
        jobs: [],
      };
    }
  });

  // Open external URL in default browser
  ipcMain.handle('openExternal', async (event, url) => {
    console.log('[IPC] Opening external URL:', url);
    try {
      await shell.openExternal(url);
      return { success: true };
    } catch (error) {
      console.error('[IPC] Error opening URL:', error);
      return { success: false, error: error.message };
    }
  });

  console.log('[IPC] Job scraper handlers registered successfully');
}

module.exports = { registerJobHandlers };
