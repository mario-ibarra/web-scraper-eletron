// src/components/CodeBlock.jsx
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyToClipboard } from 'react-copy-to-clipboard';

const CodeBlock = ({ node, inline, className, children, ...props }) => {
  const [isCopied, setIsCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 1500); // Reset after 1.5 seconds
  };

  return !inline && match ? (
    <div className="relative my-4 rounded-md bg-[#2d2d2d]">
      <div className="flex items-center justify-between px-4 py-1 bg-gray-700 rounded-t-md">
        <span className="text-xs text-gray-400">{match[1]}</span>
        <CopyToClipboard text={codeString} onCopy={handleCopy}>
          <button className="text-xs text-gray-300 hover:text-white">
            {isCopied ? 'Copied!' : 'Copy code'}
          </button>
        </CopyToClipboard>
      </div>
      <SyntaxHighlighter
        style={atomDark}
        language={match[1]}
        PreTag="div"
        {...props}
      >
        {codeString}
      </SyntaxHighlighter>
    </div>
  ) : (
    <code className="bg-gray-700 text-red-300 px-1 rounded-sm" {...props}>
      {children}
    </code>
  );
};

export default CodeBlock;