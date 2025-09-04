import React, { useState } from 'react';
import VideoUploadArea from '../videos/VideoUploadArea';
import VideoProgressIndicator from '../videos/VideoProgressIndicator';
import SummaryOutput from '../videos/SummaryOutput';

const VideoProcessingWindow = () => {
  const [step, setStep] = useState('upload'); // 'upload', 'processing', 'summary'
  const [summary, setSummary] = useState('');
  const [progress, setProgress] = useState(0);

  window.electron.ipcRenderer.on('video-summary-complete', (_, data) => {
    setSummary(data.summary);
    setStep('summary');
  });

  window.electron.ipcRenderer.on('video-processing-error', (_, data) => {
    alert(`Error: ${data.error}`);
    setStep('upload');
  });

  const handleProcess = (videoPath, isYoutube) => {
    setStep('processing');
    setProgress(0);

    // Listen for progress updates
    window.electron.ipcRenderer.on('video-processing-progress', (_, data) => {
      setProgress(data.progress);
    });

    window.electron.ipcRenderer.send('process-video', { videoPath, isYoutube });
  };

  return (
    <div className="video-processing-window p-4">
      {step === 'upload' && <VideoUploadArea onProcess={handleProcess} />}
      {step === 'processing' && <VideoProgressIndicator progress={progress} isProcessing={true} />}
      {step === 'summary' && <SummaryOutput summary={summary} />}
    </div>
  );
};

export default VideoProcessingWindow;