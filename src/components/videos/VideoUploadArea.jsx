// src/components/VideoUploadArea.jsx

import React, { useState } from 'react';

const VideoUploadArea = ({ onProcess }) => {
  const [videoPath, setVideoPath] = useState('');
  const [isYoutube, setIsYoutube] = useState(false);

  const handleSubmit = () => {
    if (!videoPath.trim()) return;
    onProcess(videoPath, isYoutube);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideoPath(file.path || file.name);
    }
  };

  return (
    <div className="upload-area p-6">
      <h3 className="text-xl font-semibold mb-4">Upload Video or Enter YouTube Link</h3>

      {/* Drag & Drop Zone */}
      <div
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files[0];
          if (file) {
            setVideoPath(file.path || file.name);
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        className="drop-zone border-2 border-dashed border-gray-600 rounded-lg p-8 text-center mb-4 cursor-pointer hover:border-blue-500 transition-colors relative"
      >
        <input
          type="file"
          accept="video/*"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <p className="text-gray-400">Drag and drop video file here</p>
        <p className="text-blue-400 mt-2 font-medium">Click to browse files</p>
      </div>

      {/* Input Field */}
      <input
        type="text"
        placeholder="Local file path or YouTube URL"
        value={videoPath}
        onChange={(e) => setVideoPath(e.target.value)}
        className="w-full p-3 rounded bg-gray-700 border border-gray-600 mb-4"
      />

      {/* YouTube Checkbox */}
      <label className="flex items-center mb-6">
        <input
          type="checkbox"
          checked={isYoutube}
          onChange={(e) => setIsYoutube(e.target.checked)}
          className="mr-2 h-5 w-5"
        />
        <span>Is YouTube Link?</span>
      </label>

      {/* Process Button */}
      <button
        onClick={handleSubmit}
        disabled={!videoPath.trim()}
        className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
      >
        Process Video
      </button>
    </div>
  );
};

export default VideoUploadArea;