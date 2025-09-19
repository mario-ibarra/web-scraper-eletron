// src/features/models/ModelCard.tsx
import React from 'react';
import { LocalModel } from '@/services/modelService';
import { useModelStore } from './modelStore';
import toast from 'react-hot-toast';

interface ModelCardProps {
  model: LocalModel;
}

const ModelCard: React.FC<ModelCardProps> = ({ model }) => {
  const { activeModelId, setActiveModel, downloadModel, deleteModel } = useModelStore();
  const isActive = activeModelId === model.id;

  const handleSetActive = async () => {
    if (!model.downloaded) {
      toast.error('Please download the model first');
      return;
    }

    await setActiveModel(model.id);
    toast.success(`Switched to ${model.name}`);
  };

  const handleDownload = async () => {
    const toastId = toast.loading(`Downloading ${model.name}...`);
    try {
      const success = await downloadModel(model.id);
      if (success) {
        toast.success(`Downloaded ${model.name} successfully!`, { id: toastId });
      } else {
        toast.error(`Failed to download ${model.name}`, { id: toastId });
      }
    } catch (error) {
      toast.error(`Download failed: ${error}`, { id: toastId });
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete ${model.name}?`)) {
      return;
    }

    const toastId = toast.loading(`Deleting ${model.name}...`);
    try {
      const success = await deleteModel(model.id);
      if (success) {
        toast.success(`Deleted ${model.name} successfully!`, { id: toastId });
      } else {
        toast.error(`Failed to delete ${model.name}`, { id: toastId });
      }
    } catch (error) {
      toast.error(`Deletion failed: ${error}`, { id: toastId });
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={`bg-gray-800 rounded-lg border ${isActive ? 'border-blue-500' : 'border-gray-700'} overflow-hidden`}>
      <div className="p-4">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-gray-100 truncate">{model.name}</h3>
          {isActive && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-900 text-blue-200">
              Active
            </span>
          )}
        </div>

        <p className="text-sm text-gray-400 mb-4 line-clamp-2">
          {model.description || 'No description available'}
        </p>

        <div className="flex items-center justify-between text-sm text-gray-400 mb-4">
          <span>{formatSize(model.size)}</span>
          <span className={`px-2 py-1 rounded ${model.downloaded ? 'bg-green-900 text-green-200' : 'bg-yellow-900 text-yellow-200'}`}>
            {model.downloaded ? 'Downloaded' : 'Not Downloaded'}
          </span>
        </div>

        <div className="flex gap-2">
          {!model.downloaded ? (
            <button
              onClick={handleDownload}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded text-sm transition-colors"
            >
              Download
            </button>
          ) : (
            <>
              {!isActive && (
                <button
                  onClick={handleSetActive}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded text-sm transition-colors"
                >
                  Use Model
                </button>
              )}
              <button
                onClick={handleDelete}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm transition-colors"
                disabled={isActive}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelCard;