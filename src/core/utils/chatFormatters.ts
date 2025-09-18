// src/core/utils/chatFormatters.ts
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';

// Define interfaces for our data structures
interface Message {
  role: string;
  content: string;
  images?: string[];
}

interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt?: string;
  updatedAt?: string;
}

interface SaveDialogOptions {
  title?: string;
  defaultPath?: string;
  filters?: Array<{ name: string; extensions: string[] }>;
}

interface SaveDialogResult {
  canceled: boolean;
  filePath?: string;
}

export const formatChatAsText = (chat: Chat): string => {
  if (!chat || !chat.messages) return '';
  return chat.messages.map(msg => {
    const sender = msg.role === 'user' ? '👤 You' : '🤖 AI';
    return `${sender}:\n${msg.content}\n`;
  }).join('\n----------------------------------------\n');
};

export const formatChatAsMarkdown = (chat: Chat): string => {
  if (!chat || !chat.messages) return '';
  return chat.messages.map(msg => {
    const sender = msg.role === 'user' ? '**You**' : '**AI**';
    return `${sender}:\n\n${msg.content}\n`;
  }).join('\n___\n');
};

export const copyToClipboard = (text: string): void => {
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    toast.success('Copied to clipboard!');
  }).catch(err => {
    console.error('Failed to copy: ', err);
    toast.error('Failed to copy to clipboard.');
  });
};

export const saveFile = (content: string, filename: string, filters?: Array<{ name: string; extensions: string[] }>): void => {
  // Use Electron's native save dialog if available (in the main app)
  if (window.electronAPI?.showSaveDialog) {
    const options: SaveDialogOptions = {
      title: 'Save Chat As',
      defaultPath: filename,
      filters: filters || [{ name: 'All Files', extensions: ['*'] }]
    };

    window.electronAPI.showSaveDialog(options).then((result: SaveDialogResult) => {
      if (!result.canceled && result.filePath) {
        window.electronAPI.writeFile(result.filePath, content)
          .then(() => toast.success('File saved successfully!'))
          .catch((err: Error) => toast.error(`Failed to save file: ${err.message}`));
      }
    });
  } else {
    // Fallback for running in a standard web browser
    console.warn("Electron API not found. Using browser download fallback.");
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloading file...');
  }
};

// -----------------------------------------------------------------------------
// PDF export helper – the "new kid on the block"
// -----------------------------------------------------------------------------
export const exportChatAsPDF = (chat: Chat): void => {
  const doc = new jsPDF({
    unit: 'pt',          // Points – default PDF units
    format: 'a4',        // Standard paper size
    compress: true,      // Enable compression (slightly smaller files)
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;                     // 40pt margin around the page
  const lineHeight = 14;                 // 14pt line height (≈ 1.15 * 12pt)
  const titleFontSize = 20;
  const speakerFontSize = 12;
  const bodyFontSize = 12;

  let y = margin;

  /* ---------- Title ---------- */
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(titleFontSize);
  doc.text(chat.title, margin, y);
  y += lineHeight + 4; // add a bit more space after the title

  /* ---------- Messages ---------- */
  doc.setFont('helvetica', 'normal');

  const maxTextWidth = pageWidth - margin * 2; // usable width for text

  chat.messages.forEach((msg, idx) => {
    const speaker = msg.role === 'user' ? 'You' : 'AI';
    // ---- Speaker label ----
    doc.setFontSize(speakerFontSize);
    doc.setFont('helvetica', 'bold');
    doc.text(`${speaker}:`, margin, y);
    y += lineHeight;

    // ---- Message body ----
    doc.setFontSize(bodyFontSize);
    doc.setFont('helvetica', 'normal');
    const split = doc.splitTextToSize(msg.content, maxTextWidth);
    split.forEach((line: string) => {
      // If the next line would overflow the page, add a new page
      if (y + lineHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });

    // ---- Separator line ----
    if (idx < chat.messages.length - 1) {
      // Add a thin line
      const lineY = y + 6;
      if (lineY > pageHeight - margin) {
        doc.addPage();
        y = margin;
      } else {
        y = lineY;
      }
      doc.setDrawColor(200, 200, 200); // light gray
      doc.setLineWidth(0.5);
      doc.line(margin, y, pageWidth - margin, y);
      y += lineHeight; // space after the line
    }
  });

  // ---------------------------------------------------------------------------

  // Show a toast so the user knows the file is ready
  toast.success('PDF created!');

  // Trigger download – you can also send the Blob to Electron's file API
  doc.save(`${chat.title}.pdf`);
};