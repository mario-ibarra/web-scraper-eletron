// src/components/VideoProgressIndicator.jsx

import React from 'react';

const VideoProgressIndicator = ({ progress = 0, isProcessing = false }) => {
  return (
    <div className="progress-indicator p-6 bg-gray-800 rounded-lg border border-gray-700">
      <h3 className="text-xl font-semibold mb-2 text-white">Processing Video...</h3>
      <p className="text-gray-300 mb-4">This may take a few minutes.</p>

      {isProcessing && (
        <>
          {/* Spinner */}
          <div className="flex justify-center mb-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-gray-700 rounded-full h-2.5 mb-4">
            <div
              className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-in-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <p className="text-center text-gray-400">
            {progress > 0 ? `Progress: ${Math.round(progress)}%` : 'Starting processing...'}
          </p>
        </>
      )}

      {!isProcessing && (
        <div className="text-center text-green-400 font-medium">
          Processing completed successfully!
        </div>
      )}
    </div>
  );
};

export default VideoProgressIndicator;