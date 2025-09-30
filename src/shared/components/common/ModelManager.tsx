// src/shared/components/common/ModelManager.tsx
import React, { useState } from 'react';
import { FolderOpenIcon, ArrowDownTrayIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAppContext } from '@/core/contexts/AppContext';

declare global {
  interface Window {
    electronAPI: {
      openModelsFolder: () => void;
      downloadModel: (url: string, filename: string) => Promise<{ success: boolean }>;
      // deleteModel?: (modelPath: string) => Promise<{ success: boolean }>;
    };
  }
}

interface ModelManagerProps {
  refreshModels: () => void;
  modelsLoading: boolean;
}

const ModelManager: React.FC<ModelManagerProps> = ({
  refreshModels,
  modelsLoading
}) => {
  const { models } = useAppContext();
  const [downloadUrl, setDownloadUrl] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);

  const handleOpenModelsFolder = () => {
    window.electronAPI.openModelsFolder();
  };

  const handleDownloadModel = async () => {
    if (!downloadUrl || isDownloading) return;

    const filename = downloadUrl.split('/').pop() || 'model.gguf';
    setIsDownloading(true);

    try {
      const result = await window.electronAPI.downloadModel(downloadUrl, filename);
      if (result.success) {
        setDownloadUrl('');
        await refreshModels();
      }
    } catch (error) {
      console.error('Download error:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDeleteModel = async (modelPath: string) => {
    if (!confirm(`Are you sure you want to delete this model? ${modelPath}`)) return;

    try {
      // const result = await window.electronAPI.deleteModel(modelPath);
      // if (result.success) await refreshModels();
    } catch (error) {
      console.error('Delete error:', error);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-gray-300">Model Management</h3>

      {/* Download Model */}
      <div className="bg-gray-800 rounded-md p-3">
        <h4 className="text-xs font-medium text-gray-300 mb-2">Download Model</h4>
        <div className="space-y-2">
          <input
            type="text"
            value={downloadUrl}
            onChange={(e) => setDownloadUrl(e.target.value)}
            placeholder="https://huggingface.co/..."
            className="w-full bg-gray-700 text-white text-sm rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
          <button
            onClick={handleDownloadModel}
            disabled={!downloadUrl || isDownloading}
            className="w-full flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-sm py-1.5 rounded transition-colors disabled:opacity-50"
          >
            <ArrowDownTrayIcon className="h-4 w-4 mr-1" />
            Download
          </button>
        </div>
      </div>

      {/* Manage Local Models */}
      <div className="bg-gray-800 rounded-md p-3">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-medium text-gray-300">Local Models</h4>
          <button
            onClick={handleOpenModelsFolder}
            className="p-1 text-blue-400 hover:text-blue-300 transition-colors"
            title="Open Models Folder"
          >
            <FolderOpenIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-40 overflow-y-auto">
          {modelsLoading ? (
            <p className="text-xs text-gray-500">Loading models...</p>
          ) : models.length === 0 ? (
            <p className="text-xs text-gray-500">No models found</p>
          ) : (
            <ul className="space-y-1">
              {models.map((model) => (
                <li
                  key={model.model}
                  className="flex items-center justify-between text-xs text-gray-300 bg-gray-700 px-2 py-1 rounded"
                >
                  <span className="truncate max-w-[140px]">{model.name}</span>
                  <div className="flex space-x-1">
                    <span className="text-gray-500">
                      {Math.round(model.size! / (1024 * 1024 * 1024))}GB
                    </span>
                    <button
                      onClick={() => handleDeleteModel(model.model)}
                      className="p-0.5 text-red-500 hover:text-red-400"
                      title="Delete Model"
                    >
                      <TrashIcon className="h-3 w-3" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelManager;