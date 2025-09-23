// src/features/settings/SettingsView.tsx
import React, { useState, useEffect } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

// Define the font settings interface
interface FontSettings {
  fontSize: number;
  fontFamily: string;
}

// Define component props
interface SettingsViewProps {
  onSettingsChange?: (settings: FontSettings) => void;
  fontSettings?: FontSettings;
}

// Define font option interface
interface FontOption {
  value: string;
  label: string;
}

interface SettingsViewProps {
  isOpen: boolean;
  onClose: () => void;
  onSettingsChange?: (settings: FontSettings) => void;
  fontSettings?: FontSettings;
}

const SettingsView: React.FC<SettingsViewProps> = ({isOpen,
  onSettingsChange,onClose,
  fontSettings = { fontSize: 14, fontFamily: 'Inter, system-ui, sans-serif' }
}) => {
  const [fontSize, setFontSize] = useState<number>(fontSettings?.fontSize || 14);
  const [fontFamily, setFontFamily] = useState<string>(fontSettings?.fontFamily || 'Inter, system-ui, sans-serif');

  // Available font options (using system fonts to avoid CSP issues)
  const fontOptions: FontOption[] = [
    { value: 'Inter, system-ui, sans-serif', label: 'Inter (Default)' },
    { value: 'Monaco, "Lucida Console", monospace', label: 'Monaco (Code)' },
    { value: 'Georgia, "Times New Roman", serif', label: 'Georgia (Serif)' },
    { value: 'Arial, Helvetica, sans-serif', label: 'Arial' },
    { value: 'Helvetica, Arial, sans-serif', label: 'Helvetica' },
    { value: '"Times New Roman", Times, serif', label: 'Times New Roman' },
    { value: '"Courier New", Courier, monospace', label: 'Courier New' },
    { value: 'Verdana, Geneva, sans-serif', label: 'Verdana' },
    { value: 'Tahoma, Geneva, sans-serif', label: 'Tahoma' }
  ];

  // Initialize with current settings
  useEffect(() => {
    if (fontSettings) {
      setFontSize(fontSettings.fontSize || 14);
      setFontFamily(fontSettings.fontFamily || 'Inter, system-ui, sans-serif');
    }
  }, [fontSettings?.fontSize, fontSettings?.fontFamily]);

  // Handle font size change
  const handleFontSizeChange = (newSize: number) => {
    const size = newSize;
    setFontSize(size);
    const newSettings: FontSettings = {
      fontSize: size,
      fontFamily: fontFamily
    };
    console.log('Font size changing to:', size, newSettings); // Debug log
    if (onSettingsChange) {
      onSettingsChange(newSettings);
    }
  };

  // Handle font family change
  const handleFontFamilyChange = (newFamily: string) => {
    setFontFamily(newFamily);
    const newSettings: FontSettings = {
      fontSize: fontSize,
      fontFamily: newFamily
    };
    console.log('Font family changing to:', newFamily, newSettings); // Debug log
    if (onSettingsChange) {
      onSettingsChange(newSettings);
    }
  };

  const resetToDefaults = () => {
    const defaults: FontSettings = { fontSize: 14, fontFamily: 'Inter, system-ui, sans-serif' };
    setFontSize(defaults.fontSize);
    setFontFamily(defaults.fontFamily);
    if (onSettingsChange) {
      onSettingsChange(defaults);
    }
  };

  return (
    <>
    <button
          onClick={onClose}
          className="p-1 rounded hover:bg-gray-700 transition-colors"
        >
          <XMarkIcon className="h-5 w-5 text-white" />
        </button>
    
    <div style={{
      padding: '20px',
      color: 'white',
      height: '100%',
      backgroundColor: '#1e1e1e',
      fontSize: `${fontSize}px`,
      fontFamily: fontFamily
    }}>
      <h2 style={{ marginBottom: '30px', fontSize: '24px' }}>Settings</h2>

      {/* Font Settings Section */}
      <div style={{
        backgroundColor: '#2d2d2d',
        borderRadius: '8px',
        padding: '20px',
        marginBottom: '20px'
      }}>
        <h3 style={{
          marginBottom: '20px',
          fontSize: '18px',
          color: '#fff',
          borderBottom: '1px solid #555',
          paddingBottom: '10px'
        }}>
          Font Settings
        </h3>

        {/* Font Size Setting */}
        <div style={{ marginBottom: '25px' }}>
          <label style={{
            display: 'block',
            marginBottom: '10px',
            fontSize: '14px',
            color: '#ccc',
            fontWeight: '500'
          }}>
            Font Size: {fontSize}px
          </label>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => handleFontSizeChange(Math.max(10, fontSize - 1))}
              disabled={fontSize <= 10}
              style={{
                padding: '8px 12px',
                backgroundColor: fontSize <= 10 ? '#444' : '#007acc',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: fontSize <= 10 ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                minWidth: '40px'
              }}
            >
              -
            </button>

            <input
              type="range"
              min="10"
              max="28"
              value={fontSize}
              onChange={(e) => handleFontSizeChange(parseInt(e.target.value))}
              style={{
                flex: 1,
                height: '6px',
                backgroundColor: '#555',
                borderRadius: '3px',
                outline: 'none',
                cursor: 'pointer',
                accentColor: '#007acc'
              }}
            />

            <button
              onClick={() => handleFontSizeChange(Math.min(28, fontSize + 1))}
              disabled={fontSize >= 28}
              style={{
                padding: '8px 12px',
                backgroundColor: fontSize >= 28 ? '#444' : '#007acc',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: fontSize >= 28 ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                minWidth: '40px'
              }}
            >
              +
            </button>
          </div>
        </div>

        {/* Font Family Setting */}
        <div style={{ marginBottom: '25px' }}>
          <label style={{
            display: 'block',
            marginBottom: '10px',
            fontSize: '14px',
            color: '#ccc',
            fontWeight: '500'
          }}>
            Font Family
          </label>

          <select
            value={fontFamily}
            onChange={(e) => handleFontFamilyChange(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              backgroundColor: '#3d3d3d',
              border: '1px solid #555',
              borderRadius: '4px',
              color: 'white',
              fontSize: '14px',
              cursor: 'pointer'
            }}
          >
            {fontOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Preview Text */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            marginBottom: '10px',
            fontSize: '14px',
            color: '#ccc',
            fontWeight: '500'
          }}>
            Preview
          </label>

          <div style={{
            padding: '15px',
            backgroundColor: '#3d3d3d',
            borderRadius: '4px',
            border: '1px solid #555',
            fontFamily: fontFamily,
            fontSize: `${fontSize}px`
          }}>
            <p style={{ margin: '0 0 10px 0' }}>
              This is how your text will look in the chat window.
            </p>
            <p style={{ margin: '0', fontStyle: 'italic', opacity: 0.8 }}>
              The quick brown fox jumps over the lazy dog.
            </p>
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={resetToDefaults}
          style={{
            padding: '10px 20px',
            backgroundColor: '#555',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'background-color 0.2s ease'
          }}
          onMouseEnter={(e) => {
            const target = e.target as HTMLButtonElement;
            target.style.backgroundColor = '#666';
          }}
          onMouseLeave={(e) => {
            const target = e.target as HTMLButtonElement;
            target.style.backgroundColor = '#555';
          }}
        >
          Reset to Defaults
        </button>
      </div>

      {/* Other Settings Placeholder */}
      <div style={{
        backgroundColor: '#2d2d2d',
        borderRadius: '8px',
        padding: '20px'
      }}>
        <h3 style={{
          marginBottom: '15px',
          fontSize: '18px',
          color: '#fff',
          borderBottom: '1px solid #555',
          paddingBottom: '10px'
        }}>
          Other Settings
        </h3>

        <p style={{ color: '#aaa', fontStyle: 'italic' }}>
          More settings will be added here in the future...
        </p>
      </div>
    </div>
    </>
  );
};

export default SettingsView;