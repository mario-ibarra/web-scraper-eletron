// src/components/WelcomeScreen.jsx
import React from 'react';

function WelcomeScreen() {
  return (
    <div style={{
      flex: 1,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      color: '#aaa'
    }}>
      <div>
        <h3>Start a conversation</h3>
        <p>Type a message, paste code, or attach images to begin</p>
      </div>
    </div>
  );
}

export default WelcomeScreen;