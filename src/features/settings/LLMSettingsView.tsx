import React, { useState, useEffect, useRef, useCallback } from 'react';
import { XMarkIcon, FolderOpenIcon, ArrowDownTrayIcon, TrashIcon } from '@heroicons/react/24/outline';
import { useAppContext } from '@/core/contexts/AppContext';
import toast from 'react-hot-toast';

interface SettingsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ImportProgress {
  progress: number;
  fileName: string;
  copiedSize: number;
  totalSize: number;
}

const MIN_WIDTH = 280;
const MAX_WIDTH = 600;
const DEFAULT_WIDTH = 384; // w-96 = 24rem = 384px

const LLMSettingsView: React.FC<SettingsSidebarProps> = ({ isOpen, onClose }) => {
  const {
    selectedModel,
    setSelectedModel,
    models,
    modelsLoading,
    modelsError,
    refreshModels,
  } = useAppContext();

  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState<ImportProgress | null>(null);
  const [deletingModel, setDeletingModel] = useState<string | null>(null);
  
  // Resizing state
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    
    // Listen for import progress updates
    const cleanup = window.electronAPI.onImportModelProgress((data: ImportProgress) => {
      setImportProgress(data);
    });

    return cleanup;
  }, [isOpen]);

  // Handle mouse move for resizing
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing) return;
    
    // Calculate new width from right edge
    const newWidth = window.innerWidth - e.clientX;
    
    // Clamp between min and max
    if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) {
      setWidth(newWidth);
    }
  }, [isResizing]);

  // Handle mouse up to stop resizing
  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  // Attach/detach event listeners
  useEffect(() => {
    if (isResizing) {
      document.body.style.cursor = 'ew-resize';
      document.body.style.userSelect = 'none';
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // Start resizing on mouse down
  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  };

  const handleOpenModelsFolder = () => {
    window.electronAPI.openModelsFolder();
  };

  const handleImportModel = async () => {
    setImporting(true);
    setImportProgress(null);

    try {
      const result = await window.electronAPI.importModel();
      
      if (result.canceled) {
        setImporting(false);
        return;
      }

      if (result.success) {
        toast.success(`Model "${result.fileName}" imported successfully!`, {
          duration: 4000,
          icon: '✅',
        });
        if (refreshModels) {
          await refreshModels();
        }
      } else {
        toast.error(result.error || 'Failed to import model', {
          duration: 5000,
        });
      }
    } catch (err) {
      toast.error(`Import failed: ${err}`, {
        duration: 5000,
      });
    } finally {
      setImporting(false);
      setImportProgress(null);
    }
  };

  const handleDeleteModel = async (model: { name: string; full_path: string }) => {
    const confirmed = window.confirm(`Are you sure you want to delete "${model.name}"?\n\nThis action cannot be undone.`);
    if (!confirmed) return;

    setDeletingModel(model.full_path);

    try {
      const windowsPath = model.full_path.replace(/\//g, '\\');
      const result = await window.electronAPI.deleteModel(windowsPath);
      
      if (result.success) {
        toast.success(`Model "${model.name}" deleted!`, {
          duration: 4000,
          icon: '🗑️',
        });
        if (selectedModel === model.full_path) {
          setSelectedModel('');
        }
        if (refreshModels) {
          await refreshModels();
        }
      } else {
        toast.error(result.error || 'Failed to delete model', {
          duration: 5000,
        });
      }
    } catch (err) {
      toast.error(`Delete failed: ${err}`, {
        duration: 5000,
      });
    } finally {
      setDeletingModel(null);
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={sidebarRef}
      className="fixed inset-y-0 right-0 bg-gray-900 border-l border-gray-700 z-50 flex"
      style={{ width: `${width}px` }}
    >
      {/* Resize Handle */}
      <div
        onMouseDown={handleResizeStart}
        className={`absolute left-0 top-0 bottom-0 w-1 cursor-ew-resize transition-colors hover:bg-blue-500 ${
          isResizing ? 'bg-blue-500' : 'bg-transparent'
        }`}
        style={{ marginLeft: '-2px' }}
      />
      
      {/* Main Content Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          <h2 className="text-lg font-semibold text-white">LLM Settings</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-700 transition-colors">
            <XMarkIcon className="h-5 w-5 text-white" />
          </button>
        </div>

        {/* Sidebar Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {/* Import Section */}
          <div>
            <h3 className="text-sm font-medium text-gray-300 mb-2">Import Model</h3>
            <div className="bg-gray-800 rounded-md p-3 space-y-3">
              <p className="text-xs text-gray-400">
                Import GGUF models from your computer.
              </p>
              
              {/* Import Model Button */}
              <button
                onClick={handleImportModel}
                disabled={importing}
              className="w-full flex items-center justify-center bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-not-allowed text-white text-sm py-2 px-4 rounded transition-colors"
            >
              <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
              {importing ? 'Importing...' : 'Import Model (.gguf)'}
            </button>

            {/* Progress Bar */}
            {importProgress && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span className="truncate max-w-[180px]">{importProgress.fileName}</span>
                  <span>{importProgress.progress}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${importProgress.progress}%` }}
                  />
                </div>
                <div className="text-xs text-gray-500 text-center">
                  {formatBytes(importProgress.copiedSize)} / {formatBytes(importProgress.totalSize)}
                </div>
              </div>
            )}

            {/* Open Folder Button */}
            <button
              onClick={handleOpenModelsFolder}
              className="w-full flex items-center justify-center bg-gray-700 hover:bg-gray-600 text-white text-sm py-2 px-4 rounded transition-colors"
            >
              <FolderOpenIcon className="h-5 w-5 mr-2" />
              Open Models Folder
            </button>
          </div>
        </div>

        {/* Installed Models Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-300">Installed Models</h3>
            <span className="text-xs text-gray-500">{models.length} model{models.length !== 1 ? 's' : ''}</span>
          </div>
          
          {modelsLoading ? (
            <div className="bg-gray-800 rounded-md p-4 text-center">
              <div className="animate-spin h-6 w-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-xs text-gray-400">Loading models...</p>
            </div>
          ) : models.length === 0 ? (
            <div className="bg-gray-800 rounded-md p-4 text-center">
              <p className="text-sm text-gray-400">No models installed</p>
              <p className="text-xs text-gray-500 mt-1">Import a GGUF model to get started</p>
            </div>
          ) : (
            <div className="space-y-2">
              {models.map((model) => (
                <div 
                  key={model.full_path}
                  className={`bg-gray-800 rounded-md p-3 border transition-colors ${
                    selectedModel === model.full_path 
                      ? 'border-blue-500' 
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div 
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => setSelectedModel(model.full_path)}
                    >
                      <h4 className="text-sm font-medium text-white truncate" title={model.name}>
                        {model.name}
                      </h4>
                      <p className="text-xs text-gray-400 mt-1">
                        {formatBytes(model.size_on_disk || model.size || 0)}
                      </p>
                      {model.description && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {model.description}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteModel(model)}
                      disabled={deletingModel === model.full_path}
                      className="flex-shrink-0 p-1.5 rounded hover:bg-red-600/20 text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
                      title="Delete model"
                    >
                      {deletingModel === model.full_path ? (
                        <div className="h-4 w-4 border-2 border-red-400 border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <TrashIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {selectedModel === model.full_path && (
                    <div className="mt-2 pt-2 border-t border-gray-700">
                      <span className="text-xs text-blue-400 font-medium">✓ Currently Selected</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          
          {modelsError && (
            <p className="text-xs text-red-400 mt-2">{modelsError}</p>
          )}
        </div>
        </div>
      </div>
    </div>
  );
};

export default LLMSettingsView;