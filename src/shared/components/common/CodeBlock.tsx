// src/shared/components/common/CodeBlock.tsx
import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';

// Define component props
interface CodeBlockProps {
  node?: any;
  inline?: boolean;
  className?: string;
  children: React.ReactNode;
  [key: string]: any; // For spread props
}

const CodeBlock: React.FC<CodeBlockProps> = ({ node, inline, className, children, ...props }) => {
  const [isCopied, setIsCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeString = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // This handles multi-line code blocks (```)
  if (!inline && match) {
    return (
      <div className="relative my-4 rounded-md bg-[#2d2d2d] text-sm">
        <div className="flex items-center justify-between px-4 py-1.5 bg-gray-800 rounded-t-md">
          <span className="text-xs font-sans text-gray-400">{match[1]}</span>
          <CopyToClipboard text={codeString} onCopy={handleCopy}>
            <button className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors">
              {isCopied ? (
                <><CheckIcon className="h-4 w-4 text-green-400" /> Copied!</>
              ) : (
                <><ClipboardDocumentIcon className="h-4 w-4" /> Copy code</>
              )}
            </button>
          </CopyToClipboard>
        </div>
        <SyntaxHighlighter
          style={atomDark}
          language={match[1]}
          PreTag="div"
          wrapLongLines={true}
          customStyle={{
            padding: '1rem',
            margin: 0,
            overflow: 'auto',
            whiteSpace: 'pre-wrap',   // Wraps normal long lines
            wordBreak: 'break-all',   // Forces breaks in unbreakable words
          }}
          {...props}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>
    );
  }

  // ✅ FIX: This handles inline code (`code`) and applies aggressive breaking.
  // The combination of these classes ensures even long classNames will wrap.
  return (
    <code
      className="bg-gray-700/50 text-red-300 px-1.5 py-0.5 rounded-sm text-sm font-mono break-all whitespace-pre-wrap"
      {...props}
    >
      {children}
    </code>
  );
};

export default React.memo(CodeBlock);