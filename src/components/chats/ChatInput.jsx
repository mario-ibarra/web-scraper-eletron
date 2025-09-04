import React, { useState, useRef } from 'react';


function ChatInput({ isThinking, onSubmit, onStop, onSpeakLastResponse, lastAssistantMessage }) {
  const [prompt, setPrompt] = useState('');
  const [attachedImages, setAttachedImages] = useState([]);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  };

  const handlePaste = async (e) => {
    const items = e.clipboardData.items;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const imageData = { id: Date.now(), name: `pasted-image.png`, data: event.target.result };
            setAttachedImages(prev => [...prev, imageData]);
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const imageData = { id: Date.now() + Math.random(), name: file.name, data: event.target.result };
          setAttachedImages(prev => [...prev, imageData]);
        };
        reader.readAsDataURL(file);
      }
    });
    e.target.value = ''; // Reset file input
  };

  const removeImage = (imageId) => {
    setAttachedImages(prev => prev.filter(img => img.id !== imageId));
  };

  const handleSpeak = () => {
    if (lastAssistantMessage && !isSpeaking) {
      setIsSpeaking(true);
      onSpeakLastResponse(lastAssistantMessage);
      // Reset speaking state after a delay (approximate)
      setTimeout(() => setIsSpeaking(false), Math.max(1000, lastAssistantMessage.length * 50));
    }
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    if ((!prompt.trim() && attachedImages.length === 0) || isThinking) return;

    onSubmit({ prompt: prompt.trim(), attachedImages });

    setPrompt('');
    setAttachedImages([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <form onSubmit={handleSubmitForm} style={{
      display: 'flex', flexDirection: 'column', gap: '10px',
      paddingTop: '15px', borderTop: '1px solid #555', flexShrink: 0
    }}>
      {attachedImages.length > 0 && (
        <div style={{ padding: '10px', backgroundColor: '#2d2d2d', borderRadius: '4px', border: '1px solid #555' }}>
          <div style={{ marginBottom: '8px', fontSize: '12px', color: '#aaa' }}>Attached Images:</div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {attachedImages.map((img) => (
              <div key={img.id} style={{ position: 'relative' }}>
                <img src={img.data} alt={img.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} />
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  style={{ position: 'absolute', top: '-5px', right: '-5px', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#dc3545', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '5px' }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{ padding: '5px 10px', backgroundColor: '#555', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
            >
              📎 Attach Image
            </button>
            {lastAssistantMessage && (
              <button
                type="button"
                onClick={handleSpeak}
                disabled={isSpeaking}
                style={{ padding: '5px 10px', backgroundColor: isSpeaking ? '#555' : '#007acc', color: 'white', border: 'none', borderRadius: '4px', cursor: isSpeaking ? 'not-allowed' : 'pointer', fontSize: '12px' }}
              >
                {isSpeaking ? '🔊 Speaking...' : '🔊 Speak'}
              </button>
            )}
          </div>
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => { setPrompt(e.target.value); autoResize(); }}
            onPaste={handlePaste}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmitForm(e); } }}
            placeholder="Type your message..."
            disabled={isThinking}
            rows={1}
            style={{
              padding: '12px', backgroundColor: '#3d3d3d', border: '1px solid #555',
              borderRadius: '6px', color: 'white', fontSize: 'inherit', fontFamily: 'inherit',
              resize: 'none', minHeight: '44px', maxHeight: '120px', lineHeight: '1.4'
            }}
          />
        </div>
        <button type="submit" disabled={isThinking || (!prompt.trim() && attachedImages.length === 0)} style={{ padding: '12px 20px', backgroundColor: isThinking ? '#555' : '#007acc', color: 'white', border: 'none', borderRadius: '6px', cursor: isThinking ? 'not-allowed' : 'pointer', minHeight: '44px' }}>
          {isThinking ? '...' : 'Send'}
        </button>
        {isThinking && (
          <button type="button" onClick={onStop} style={{ padding: '12px 20px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', minHeight: '44px' }}>
            Stop
          </button>
        )}
      </div>

      <input ref={fileInputRef} type="file" accept="image/*" multiple style={{ display: 'none' }} onChange={handleImageSelect} />
    </form>
  );
}

export default ChatInput;