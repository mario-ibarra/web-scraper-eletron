// src/shared/components/common/ModelLoadingStatus.tsx
import React from 'react';
import LoadingSpinner from './LoadingSpinner';

interface ModelLoadingStatusProps {
  isLoading: boolean;
  status: 'idle' | 'loading' | 'ready' | 'error';
  error?: string;
  currentModel?: string;
}

const ModelLoadingStatus: React.FC<ModelLoadingStatusProps> = ({
  isLoading,
  status,
  error,
  currentModel
}) => {
  if (!isLoading && status !== 'loading') {
    return null; // Don't show when not loading
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-gray-800 border border-gray-600 rounded-lg p-3 shadow-lg max-w-xs">
      <div className="flex items-center gap-2">
        <LoadingSpinner size="sm" />
        <div className="text-sm">
          <div className="font-semibold text-gray-200">
            {status === 'loading' ? 'Loading Model...' : 'Processing...'}
          </div>
          {currentModel && (
            <div className="text-gray-400 text-xs">
              Model: {currentModel}
            </div>
          )}
          {error && (
            <div className="text-red-400 text-xs mt-1">
              Error: {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModelLoadingStatus;