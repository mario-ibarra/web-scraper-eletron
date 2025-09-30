// src/main/backendManager.js
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

class BackendManager {
  constructor(isDev) {
    this.pythonProcess = null;
    this.isDev = isDev;
  }

  getBackendPath() {
    if (this.isDev) {
      return path.join(__dirname, '..', '..', 'backend');
    } else {
      return path.join(process.resourcesPath, 'backend');
    }
  }

  getPythonPath() {
    const backendPath = this.getBackendPath();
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

  getScriptPath() {
    const backendPath = this.getBackendPath();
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
  waitForServerReady(maxAttempts = 30, interval = 500) {
    return new Promise((resolve, reject) => {
      const http = require('http');
      let attempts = 0;

      const checkServer = () => {
        attempts++;

        const options = {
          hostname: '127.0.0.1',
          port: 5001, // CHANGED FROM 5000 TO 5001
          path: '/api/test', // CHANGED FROM /health TO /api/test (matches main.py)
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

  startPythonBackend() {
    return new Promise((resolve, reject) => {
      const pythonExe = this.getPythonPath();
      const script = this.getScriptPath();

      console.log(`[Electron] Attempting to spawn Python process with command: "${pythonExe}" and script: "${script}"`);
      console.log(`[Electron] Python executable exists: ${fs.existsSync(pythonExe)}`);
      console.log(`[Electron] Script exists: ${fs.existsSync(script)}`);

      const isWindows = process.platform === 'win32';
      this.pythonProcess = spawn(pythonExe, [script], { shell: isWindows });

      let serverReady = false;

      const checkForReadySignal = (data) => {
        const output = data.toString();
        if (
          output.includes('Running on http://') ||
          output.includes('* Running on') ||
          output.includes('PYTHON_SERVER_READY') ||
          output.includes('Starting server...') // Add this to catch our startup message
        ) {
          console.log('[Electron] ✅ Python backend process started, waiting for HTTP server...');
          // Now wait for the actual HTTP server to be ready
          this.waitForServerReady()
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

      this.pythonProcess.stdout.on('data', (data) => {
        const output = data.toString();
        console.log(`[Python Backend - STDOUT]: ${output}`);
        if (!serverReady) {
          checkForReadySignal(output);
        }
      });

      this.pythonProcess.stderr.on('data', (data) => {
        const output = data.toString();
        console.error(`[Python Backend - STDERR]: ${output}`);
        if (!serverReady) {
          checkForReadySignal(output);
        }
      });

      this.pythonProcess.on('error', (err) => {
        console.error('[Electron] FATAL: Failed to start Python sub-process.', err);
        reject(err);
      });

      this.pythonProcess.on('close', (code) => {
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

  cleanupPythonProcess() {
    if (this.pythonProcess) {
      console.log('[Electron] Cleaning up Python process...');
      try {
        // On Windows, use taskkill for thorough cleanup
        if (process.platform === 'win32') {
          const { exec } = require('child_process');
          exec(`taskkill /PID ${this.pythonProcess.pid} /F`, (error, stdout, stderr) => {
            if (error) {
              console.log(`[Electron] Python process already terminated (PID: ${this.pythonProcess.pid})`);
            } else {
              console.log(`[Electron] Force killed Python process (PID: ${this.pythonProcess.pid})`);
            }
          });
        } else {
          // On Unix-like systems
          this.pythonProcess.kill('SIGTERM');
        }
      } catch (e) {
        console.error('[Electron] Error killing Python process:', e);
      }
      this.pythonProcess = null;
    }
  }
}

module.exports = BackendManager;