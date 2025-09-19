// src/modelManager.js
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { spawn } = require('child_process');

class ModelManager {
  constructor(baseDir) {
    this.baseDir = path.resolve(baseDir);
    this.modelsDir = path.join(this.baseDir, 'models');
    this.cacheDir = path.join(this.modelsDir, 'cache');
    this.binDir = path.join(this.modelsDir, 'bin');
    this.metadataFile = path.join(this.modelsDir, 'local_models.json');

    // Create directories if they don't exist
    [this.cacheDir, this.binDir].forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    });

    // Initialize metadata file if it doesn't exist
    if (!fs.existsSync(this.metadataFile)) {
      this._createDefaultMetadata();
    }

    // Download llama.cpp binary if not present
    this._ensureLlamaBinary();
  }

  _createDefaultMetadata() {
    const defaultMetadata = {
      "tinyllama": {
        "id": "tinyllama",
        "name": "TinyLlama",
        "path": "tinyllama.gguf",
        "size": 700000000,
        "downloaded": false,
        "downloadUrl": "https://huggingface.co/TheBloke/TinyLlama-1.1B-Chat-v1.0-GGUF/resolve/main/tinyllama-1.1b-chat-v1.0.Q4_K_M.gguf",
        "description": "A compact 1.1B parameter model optimized for chat tasks. Fast and efficient for local inference."
      },
      "llama3": {
        "id": "llama3",
        "name": "Llama 3 8B",
        "path": "llama3-8b.gguf",
        "size": 4600000000,
        "downloaded": false,
        "downloadUrl": "https://huggingface.co/QuantFactory/Meta-Llama-3-8B-Instruct-GGUF/resolve/main/Meta-Llama-3-8B-Instruct.Q4_K_M.gguf",
        "description": "Meta's Llama 3 8B model optimized for instruction following and chat tasks."
      }
    };
    this._saveMetadata(defaultMetadata);
  }

  _getLlamaBinaryName() {
    if (process.platform === 'win32') {
      return 'llama-cli.exe';
    } else if (process.platform === 'darwin') {
      return 'llama-cli-mac';
    } else {
      return 'llama-cli-linux';
    }
  }

  _ensureLlamaBinary() {
    const binaryName = this._getLlamaBinaryName();
    const binaryPath = path.join(this.binDir, binaryName);

    if (!fs.existsSync(binaryPath)) {
      console.log(`[ModelManager] Llama binary not found at ${binaryPath}`);
      // In a real implementation, you would download the appropriate binary
      // For now, we'll just log that it's missing
    } else {
      // Make binary executable on Unix systems
      if (process.platform !== 'win32') {
        try {
          fs.chmodSync(binaryPath, 0o755);
        } catch (e) {
          console.error(`[ModelManager] Failed to make binary executable: ${e.message}`);
        }
      }
    }
  }

  getModelMetadata() {
    if (!fs.existsSync(this.metadataFile)) {
      return {};
    }

    const metadata = JSON.parse(fs.readFileSync(this.metadataFile, 'utf8'));

    // Check if models are actually downloaded
    for (const [modelId, modelInfo] of Object.entries(metadata)) {
      const modelPath = path.join(this.cacheDir, modelInfo.path);
      metadata[modelId].downloaded = fs.existsSync(modelPath);
    }

    return metadata;
  }

  _saveMetadata(metadata) {
    fs.writeFileSync(this.metadataFile, JSON.stringify(metadata, null, 2), 'utf8');
  }

  async downloadModel(modelId) {
    const metadata = this.getModelMetadata();
    if (!metadata[modelId]) {
      throw new Error(`Model ${modelId} not found in metadata`);
    }

    const modelInfo = metadata[modelId];
    if (!modelInfo.downloadUrl) {
      throw new Error(`No download URL for model ${modelId}`);
    }

    const modelPath = path.join(this.cacheDir, modelInfo.path);

    return new Promise((resolve, reject) => {
      const file = fs.createWriteStream(modelPath);

      const url = modelInfo.downloadUrl;
      const protocol = url.startsWith('https') ? https : http;

      const request = protocol.get(url, (response) => {
        if (response.statusCode !== 200) {
          fs.unlink(modelPath, () => { }); // Delete partial file
          reject(new Error(`HTTP ${response.statusCode}: ${response.statusMessage}`));
          return;
        }

        response.pipe(file);

        file.on('finish', () => {
          file.close(() => {
            // Update metadata
            metadata[modelId].downloaded = true;
            this._saveMetadata(metadata);
            resolve(true);
          });
        });

        file.on('error', (err) => {
          fs.unlink(modelPath, () => { }); // Delete partial file
          reject(err);
        });
      });

      request.on('error', (err) => {
        fs.unlink(modelPath, () => { }); // Delete partial file
        reject(err);
      });
    });
  }

  async deleteModel(modelId) {
    const metadata = this.getModelMetadata();
    if (!metadata[modelId]) {
      return false;
    }

    const modelInfo = metadata[modelId];
    const modelPath = path.join(this.cacheDir, modelInfo.path);

    try {
      if (fs.existsSync(modelPath)) {
        fs.unlinkSync(modelPath);
      }

      // Update metadata
      metadata[modelId].downloaded = false;
      this._saveMetadata(metadata);

      return true;
    } catch (error) {
      console.error(`Error deleting model ${modelId}:`, error);
      return false;
    }
  }

  async setActiveModel(modelId) {
    const metadata = this.getModelMetadata();
    if (!metadata[modelId]) {
      return false;
    }

    // In a real implementation, you would configure the inference engine here
    // For now, we'll just validate the model exists
    return true;
  }

  isLlamaAvailable() {
    const binaryName = this._getLlamaBinaryName();
    const binaryPath = path.join(this.binDir, binaryName);
    return fs.existsSync(binaryPath);
  }
}

module.exports = { ModelManager };