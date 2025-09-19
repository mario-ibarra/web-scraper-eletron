// src/features/models/ModelDownloadModal.tsx
import React, { useState } from 'react';
import { LocalModel } from '@/services/modelService';
import { useModelStore } from './modelStore';
import toast from 'react-hot-toast';

interface ModelDownloadModalProps {
  onModelDownloaded?: () => void;
}

const ModelDownloadModal: React.FC<ModelDownloadModalProps> = ({ onModelDownloaded }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedModel, setSelectedModel] = useState<LocalModel | null>(null);
  const { models, downloadModel } = useModelStore();

  const availableModels = models.filter(model => !model.downloaded);

  const handleDownload = async () => {
    if (!selectedModel) return;

    setIsOpen(false);
    const toastId = toast.loading(`Downloading ${selectedModel.name}...`);

    try {
      const success = await downloadModel(selectedModel.id);
      if (success) {
        toast.success(`Downloaded ${selectedModel.name} successfully!`, { id: toastId });
        onModelDownloaded?.();
      } else {
        toast.error(`Failed to download ${selectedModel.name}`, { id: toastId });
      }
    } catch (error) {
      toast.error(`Download failed: ${error}`, { id: toastId });
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
        Download Model
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-100">Download Model</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-200"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {availableModels.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400">All available models are already downloaded.</p>
              </div>
            ) : (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select a model to download
                  </label>
                  <select
                    value={selectedModel?.id || ''}
                    onChange={(e) => {
                      const model = availableModels.find(m => m.id === e.target.value);
                      setSelectedModel(model || null);
                    }}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Choose a model</option>
                    {availableModels.map((model) => (
                      <option key={model.id} value={model.id}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedModel && (
                  <div className="bg-gray-700 rounded p-3 mb-4">
                    <p className="text-sm text-gray-300 mb-1">{selectedModel.description}</p>
                    <p className="text-xs text-gray-400">
                      Size: {(selectedModel.size / (1024 * 1024)).toFixed(1)} MB
                    </p>
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="px-4 py-2 text-gray-300 hover:text-gray-100 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDownload}
                    disabled={!selectedModel}
                    className={`px-4 py-2 rounded transition-colors ${selectedModel
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      }`}
                  >
                    Download
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default ModelDownloadModal;