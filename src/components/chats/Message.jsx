import React from 'react';
import ReactMarkdown from 'react-markdown';
import CodeBlock from '../common/CodeBlock';

function Message({ message }) {
  // Determine message type for styling
  const messageType = message.role || message.type;

  return (
    <div style={{
      marginBottom: '15px',
      padding: '10px 15px',
      borderRadius: '8px',
      backgroundColor: messageType === 'user' ? '#007acc' : '#3d3d3d',
      maxWidth: '90%',
      alignSelf: messageType === 'user' ? 'flex-end' : 'flex-start',
    }}>
      <strong>{messageType === 'user' ? 'You:' : 'AI:'}</strong>

      {/* Display images for user messages */}
      {messageType === 'user' && message.images && message.images.length > 0 && (
        <div style={{ margin: '10px 0', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {message.images.map((imageData, imgIndex) => {
            // Handle both base64 data URLs and regular URLs
            let src;
            if (typeof imageData === 'string' && imageData.startsWith('data:')) {
              src = imageData;
            } else if (typeof imageData === 'string') {
              src = imageData; // Already a data URL
            } else if (imageData && imageData.data) {
              src = imageData.data; // Object with data property
            } else {
              return null;
            }

            return (
              <img
                key={imgIndex}
                src={src}
                alt={`Uploaded image ${imgIndex + 1}`}
                style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '4px' }}
              />
            );
          })}
        </div>
      )}

      {/* Display content */}
      {message.content && (
        <ReactMarkdown
          children={message.content}
          components={{
            code({ node, inline, className, children, ...props }) {
              return !inline ? (
                <CodeBlock className={className} {...props}>
                  {children}
                </CodeBlock>
              ) : (
                <code style={{ backgroundColor: '#555', padding: '2px 4px', borderRadius: '4px', fontSize: '0.9em' }}>
                  {children}
                </code>
              );
            }
          }}
        />
      )}
    </div>
  );
}

export default Message;