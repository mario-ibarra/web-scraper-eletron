const http = require('http');

let currentLocalRequest = null;

function register(ipcMain) {
  // Remove Ollama handlers - we're now 100% local

  function checkServerReachable() {
    return new Promise((resolve) => {
      const http = require('http');

      const options = {
        hostname: '127.0.0.1',
        port: 5001, // Changed from 5000 to 5001 to match your main.py
        path: '/api/test',
        method: 'GET',
        timeout: 1000
      };

      const req = http.request(options, (res) => {
        resolve(res.statusCode === 200);
      });

      req.on('error', () => resolve(false));
      req.setTimeout(1000, () => {
        req.destroy();
        resolve(false);
      });

      req.end();
    });
  }

  // --- Local Model Streaming ---
  ipcMain.on('local-stream', async (event, { model, messages }) => {
    console.log(`[IPC] CORRECT HANDLER: Handling "local-stream" for model: ${model}`);

    // Check if server is reachable before attempting the request
    const serverReachable = await checkServerReachable();
    if (!serverReachable) {
      console.error('[IPC] Local inference server is not reachable');
      event.sender.send('local-stream-error', { error: 'Local inference server is not ready. Please restart the application.' });
      return;
    }

    if (currentLocalRequest) {
      currentLocalRequest.destroy();
    }

    const payload = { model, messages, stream: true };
    const postData = JSON.stringify(payload);
    const options = {
      hostname: '127.0.0.1',
      port: 5001, // Changed from 5000 to 5001 to match your main.py
      path: '/api/local_stream', // Changed path to match main.py
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    currentLocalRequest = http.request(options, (res) => {
      console.log(`[IPC] Local stream request received response with status: ${res.statusCode}`);
      console.log(`[IPC] Response headers:`, res.headers);

      let buffer = ''; // Buffer to accumulate data chunks

      res.on('data', (chunk) => {
        buffer += chunk.toString(); // Add chunk to buffer

        // Split by double newlines (SSE message separator)
        const messages = buffer.split('\n\n');
        // Keep last incomplete message in buffer
        buffer = messages.pop() || '';

        for (const message of messages) {
          if (message.trim() === '') continue;

          // Parse SSE format: "data: {...}"
          const lines = message.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.substring(6).trim(); // Remove "data: " prefix
              if (data) {
                try {
                  const parsed = JSON.parse(data);
                  console.log(`[IPC] Parsed chunk:`, parsed);
                  if (parsed.error) {
                    event.sender.send('local-stream-error', { error: parsed.error });
                  }
                  else if (parsed.done) {
                    console.log('[IPC] Local stream completed');
                    event.sender.send('local-stream-end');
                    currentLocalRequest = null;
                  }
                  else if (parsed.content) {
                    event.sender.send('local-stream-chunk', { content: parsed.content });
                  }
                } catch (e) {
                  console.error('[IPC] Error parsing local chunk:', e, 'Raw data:', data);
                }
              }
            }
          }
        }
      });

      res.on('end', () => {
        // Process any remaining buffer
        if (buffer.trim()) {
          try {
            const parsed = JSON.parse(buffer.trim());
            console.log(`[IPC] Final parsed chunk:`, parsed);
            if (parsed.error) {
              event.sender.send('local-stream-error', { error: parsed.error });
            }
            else if (parsed.done) {
              console.log('[IPC] Local stream completed');
              event.sender.send('local-stream-end');
              currentLocalRequest = null;
            }
            else if (parsed.content) {
              event.sender.send('local-stream-chunk', { content: parsed.content });
            }
          } catch (e) {
            console.error('[IPC] Error parsing final chunk:', e, 'Raw data:', buffer);
          }
        }

        if (currentLocalRequest) {
          console.log('[IPC] Local stream ended');
          event.sender.send('local-stream-end');
          currentLocalRequest = null;
        }
      });
    });

    currentLocalRequest.on('error', (e) => {
      console.error('[IPC] Local stream error:', e);
      event.sender.send('local-stream-error', { error: `Local inference error: ${e.message}` });
      currentLocalRequest = null;
    });

    console.log('[IPC] Sending local stream request to Python backend...');
    currentLocalRequest.write(postData);
    currentLocalRequest.end();
  });

  // --- Local Stream Stop ---
  ipcMain.on('stop-local-stream', () => {
    if (currentLocalRequest) {
      currentLocalRequest.destroy();
      currentLocalRequest = null;
      console.log('[IPC] Local stream stopped');
    }
  });
}

module.exports = { register };