// src/main/backendManager.js
const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

class BackendManager {
  constructor(isDev) {
    this.pythonProcess = null;
    this.isDev = isDev;
  }

  getBackendPath() {
    // This logic is correct for packaged vs. dev environments.
    return this.isDev
      ? path.join(__dirname, '..', 'backend')
      : path.join(process.resourcesPath, 'backend');
  }

  getPythonPath() {
    const backendPath = this.getBackendPath();

    const pythonExe = this.isDev
      ? path.join(backendPath, '.venv', 'Scripts', 'python.exe') // dev-only
      : path.join(backendPath, 'python.exe'); // bundled for production

    try {
      fs.accessSync(pythonExe);
      console.log(`[Electron] Resolved Python executable: ${pythonExe}`);
      return pythonExe;
    } catch (e) {
      console.error(`[Electron] CRITICAL ERROR finding Python executable: ${e.message}`);
      throw new Error('Python executable not found in the expected backend location.');
    }
  }

  getScriptPath() {
    const backendPath = this.getBackendPath();
    return path.join(backendPath, 'main.py');
  }

  startPythonBackend() {
    return new Promise((resolve, reject) => {
      const pythonExe = this.getPythonPath();
      const script = this.getScriptPath();

      console.log(`[Electron] Attempting to spawn Python process...`);

      // --- FIX 1: Add PYTHONUTF8 environment variable to the spawn options ---
      const options = {
        env: { ...process.env, PYTHONUTF8: '1' },
      };

      this.pythonProcess = spawn(pythonExe, [script], options);

      let serverReady = false;

      const onData = (data) => {
        const output = data.toString();
        // Log both stdout and stderr
        console.log(`[Python Backend]: ${output.trim()}`);

        if (!serverReady && (output.includes('Running on http://') || output.includes('* Running on'))) {
          console.log('[Electron] ✅ Python process has started server, waiting 1s before health check...');
          // Give Flask a moment to fully bind to the port
          setTimeout(() => {
            this.waitForServerReady().then(() => {
              if (!serverReady) {
                serverReady = true;
                resolve();
              }
            }).catch(reject);
          }, 1000);
        }
      };

      this.pythonProcess.stdout.on('data', onData);
      this.pythonProcess.stderr.on('data', onData);

      this.pythonProcess.on('error', (err) => {
        console.error('[Electron] FATAL: Failed to start Python sub-process.', err);
        reject(err);
      });

      this.pythonProcess.on('close', (code) => {
        if (!serverReady && code !== 0) {
          const errorMessage = `Python backend exited prematurely with code ${code}.`;
          console.error(`[Python Backend] ${errorMessage}`);
          reject(new Error(errorMessage));
        }
      });
    });
  }

  waitForServerReady(maxAttempts = 60, interval = 500) {
    return new Promise((resolve, reject) => {
      let attempts = 0;
      const checkServer = () => {
        attempts++;
        console.log(`[Electron] Health check attempt ${attempts}/${maxAttempts}...`);
        http.get('http://127.0.0.1:5500/api/health', (res) => {
          if (res.statusCode === 200) {
            console.log('[Electron] ✅ Flask server is responding to HTTP requests.');
            resolve();
          } else if (attempts < maxAttempts) {
            setTimeout(checkServer, interval);
          } else {
            reject(new Error(`Server responded with status ${res.statusCode} after ${attempts} attempts.`));
          }
        }).on('error', (err) => {
          if (attempts < maxAttempts) {
            setTimeout(checkServer, interval);
          } else {
            reject(new Error(`Server readiness check failed: ${err.message}`));
          }
        });
      };
      checkServer();
    });
  }

  cleanupPythonProcess() {
    if (this.pythonProcess && this.pythonProcess.pid) {
      console.log(`[Electron] Cleaning up Python process tree for PID: ${this.pythonProcess.pid}...`);
      if (process.platform === 'win32') {
        // --- FIX 2: Use the more robust /T flag to kill the entire process tree ---
        exec(`taskkill /PID ${this.pythonProcess.pid} /T /F`);
      } else {
        // process.kill accepts a negative PID to kill the process group
        process.kill(-this.pythonProcess.pid, 'SIGKILL');
      }
      this.pythonProcess = null;
    }
  }
}

module.exports = BackendManager;