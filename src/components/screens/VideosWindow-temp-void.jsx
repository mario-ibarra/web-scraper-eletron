import React, { useState } from 'react';

function VideosWindow() {
  const [videos, setVideos] = useState([
    { id: 1, name: 'Product_Demo.mp4', duration: '12:34', size: '45.2 MB', date: '2024-01-15' },
    { id: 2, name: 'Training_Video.mov', duration: '25:17', size: '120.5 MB', date: '2024-01-14' },
    { id: 3, name: 'Meeting_Recording.webm', duration: '45:22', size: '89.7 MB', date: '2024-01-13' },
    { id: 4, name: 'Tutorial_Series.mp4', duration: '38:45', size: '67.3 MB', date: '2024-01-12' }
  ]);

  const [selectedVideo, setSelectedVideo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleVideoUpload = (event) => {
    const files = Array.from(event.target.files);
    setIsProcessing(true);

    // Simulate upload process
    setTimeout(() => {
      const newVideos = files.map((file, index) => ({
        id: videos.length + index + 1,
        name: file.name,
        duration: '00:00', // Would be extracted from video metadata
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        date: new Date().toISOString().split('T')[0]
      }));

      setVideos(prev => [...newVideos, ...prev]);
      setIsProcessing(false);
    }, 1500);
  };

  const handleSummarizeVideo = (video) => {
    setSelectedVideo(video);
    alert(`Summarizing video: ${video.name}\nThis would generate a summary using your video analysis AI models.`);
  };

  const handleTranscribeVideo = (video) => {
    alert(`Transcribing video: ${video.name}\nThis would extract audio and generate transcript.`);
  };

  const handleAnalyzeVideo = (video) => {
    alert(`Analyzing video: ${video.name}\nThis would perform content analysis and object detection.`);
  };

  return (
    <div style={{
      padding: '20px',
      color: 'white',
      height: '100%',
      backgroundColor: '#1e1e1e',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{ marginBottom: '20px' }}>
        <h2>Video Processing</h2>
        <p>Analyze, transcribe, and summarize your videos with AI assistance.</p>
      </div>

      <div style={{
        display: 'flex',
        gap: '15px',
        marginBottom: '20px',
        flexWrap: 'wrap'
      }}>
        <div style={{ flex: 1, minWidth: '300px' }}>
          <div style={{
            backgroundColor: '#2d2d2d',
            borderRadius: '6px',
            padding: '15px',
            marginBottom: '15px'
          }}>
            <h3>Upload Videos</h3>
            <div style={{
              border: '2px dashed #555',
              borderRadius: '6px',
              padding: '20px',
              textAlign: 'center',
              marginBottom: '15px'
            }}>
              <p>Drag & drop video files here or click to browse</p>
              <input
                type="file"
                multiple
                accept="video/*"
                onChange={handleVideoUpload}
                style={{ display: 'none' }}
                id="video-upload"
              />
              <button
                onClick={() => document.getElementById('video-upload').click()}
                style={{
                  backgroundColor: '#007acc',
                  color: 'white',
                  border: 'none',
                  padding: '8px 16px',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Browse Files
              </button>
            </div>
            {isProcessing && (
              <div style={{ textAlign: 'center', marginTop: '10px' }}>
                Processing videos...
              </div>
            )}
          </div>

          <div style={{
            backgroundColor: '#2d2d2d',
            borderRadius: '6px',
            padding: '15px'
          }}>
            <h3>Video Library</h3>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {videos.map(video => (
                <div
                  key={video.id}
                  style={{
                    backgroundColor: '#363636',
                    borderRadius: '4px',
                    padding: '10px',
                    marginBottom: '10px'
                  }}
                >
                  <div style={{ marginBottom: '8px' }}>
                    <strong>{video.name}</strong>
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '10px',
                    fontSize: '0.9em',
                    color: '#ccc'
                  }}>
                    <span>{video.duration}</span>
                    <span>•</span>
                    <span>{video.size}</span>
                    <span>•</span>
                    <span>{video.date}</span>
                  </div>
                  <div style={{
                    display: 'flex',
                    gap: '8px',
                    marginTop: '10px'
                  }}>
                    <button
                      onClick={() => handleSummarizeVideo(video)}
                      style={{
                        backgroundColor: '#2c5282',
                        color: 'white',
                        border: 'none',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Summarize
                    </button>
                    <button
                      onClick={() => handleTranscribeVideo(video)}
                      style={{
                        backgroundColor: '#2d3748',
                        color: 'white',
                        border: 'none',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Transcribe
                    </button>
                    <button
                      onClick={() => handleAnalyzeVideo(video)}
                      style={{
                        backgroundColor: '#2a4365',
                        color: 'white',
                        border: 'none',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      Analyze
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VideosWindow;