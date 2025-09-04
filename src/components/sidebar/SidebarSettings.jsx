import React, { useState } from 'react';

function SidebarSettings({ fontSettings, onSettingsChange, onOpenFullSettings }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleFontSizeChange = (newSize) => {
    if (onSettingsChange) {
      onSettingsChange({
        ...fontSettings,
        fontSize: newSize
      });
    }
  };

  return (
    <div style={{
      borderBottom: '1px solid #555',
      marginBottom: '10px'
    }}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        style={{
          width: '100%',
          padding: '12px',
          backgroundColor: 'transparent',
          border: 'none',
          color: 'white',
          textAlign: 'left',
          cursor: 'pointer',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '14px',
          fontWeight: '500'
        }}
      >
        <span>⚙️ Quick Settings</span>
        <span style={{
          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease'
        }}>
          ▼
        </span>
      </button>

      {isExpanded && (
        <div style={{
          padding: '12px',
          backgroundColor: '#2a2a2a',
          borderRadius: '4px',
          margin: '0 8px 8px 8px'
        }}>
          {/* Quick Font Size Control */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{
              display: 'block',
              marginBottom: '6px',
              fontSize: '11px',
              color: '#aaa'
            }}>
              Font Size: {fontSettings.fontSize}px
            </label>

            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={() => handleFontSizeChange(Math.max(10, fontSettings.fontSize - 1))}
                disabled={fontSettings.fontSize <= 10}
                style={{
                  flex: 1,
                  padding: '4px',
                  backgroundColor: fontSettings.fontSize <= 10 ? '#444' : '#007acc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: fontSettings.fontSize <= 10 ? 'not-allowed' : 'pointer',
                  fontSize: '11px'
                }}
              >
                A-
              </button>

              <button
                onClick={() => handleFontSizeChange(Math.min(24, fontSettings.fontSize + 1))}
                disabled={fontSettings.fontSize >= 24}
                style={{
                  flex: 1,
                  padding: '4px',
                  backgroundColor: fontSettings.fontSize >= 24 ? '#444' : '#007acc',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: fontSettings.fontSize >= 24 ? 'not-allowed' : 'pointer',
                  fontSize: '11px'
                }}
              >
                A+
              </button>
            </div>
          </div>

        

          {/* Link to Full Settings */}
          <button
            onClick={() => {
              setIsExpanded(false);
              if (onOpenFullSettings) {
                onOpenFullSettings();
              }
            }}
            style={{
              width: '100%',
              padding: '6px',
              backgroundColor: '#555',
              color: 'white',
              border: 'none',
              borderRadius: '3px',
              cursor: 'pointer',
              fontSize: '11px'
            }}
          >
            More Settings →
          </button>
        </div>
      )}
    </div>
  );
}

export default SidebarSettings;