import React, { useState } from 'react';

function DocumentsWindow() {
  const [documents, setDocuments] = useState([
    { id: 1, name: 'Project_Report.pdf', type: 'PDF', size: '2.4 MB', date: '2024-01-15' },
    { id: 2, name: 'Meeting_Notes.docx', type: 'DOCX', size: '1.1 MB', date: '2024-01-14' },
    { id: 3, name: 'Research_Paper.txt', type: 'TXT', size: '0.8 MB', date: '2024-01-13' },
    { id: 4, name: 'Financial_Data.xlsx', type: 'XLSX', size: '3.2 MB', date: '2024-01-12' }
  ]);
  
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    setIsUploading(true);
    
    // Simulate upload process
    setTimeout(() => {
      const newDocuments = files.map((file, index) => ({
        id: documents.length + index + 1,
        name: file.name,
        type: file.name.split('.').pop().toUpperCase(),
        size: `${ (file.size / 1024 / 1024).toFixed(1) } MB`,
        date: new Date().toISOString().split('T')[0]
      }));
      
      setDocuments(prev => [...newDocuments, ...prev]);
      setIsUploading(false);
    }, 1500);
  };

  const handleAnalyzeDocument = (doc) => {
    setSelectedDocument(doc);
    alert(`Analyzing document: ${ doc.name } \nThis would integrate with your document processing AI models.`);
  };

  const handleSummarizeDocument = (doc) => {
    alert(`Summarizing document: ${ doc.name } \nThis would generate a summary using your AI models.`);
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
        <h2>Document Management</h2>
        <p>Upload, analyze, and process your documents with AI assistance.</p>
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
            <h3>Upload Documents</h3>
            <div style={{ 
              border: '2px dashed #555',
              borderRadius: '6px',
              padding: '20px',
              textAlign: 'center',
              marginBottom: '15px'
            }}>
              <p>Drag & drop files here or click to browse</p>
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                id="file-upload"
              />
              <label 
                htmlFor="file-upload"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007acc',
                  color: 'white',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'inline-block',
                  marginTop: '10px'
                }}
              >
                Select Files
              </label>
            </div>
            {isUploading && (
              <div style={{ textAlign: 'center', color: '#007acc' }}>
                Uploading files...
              </div>
            )}
          </div>
          
          <div style={{ 
            backgroundColor: '#2d2d2d',
            borderRadius: '6px',
            padding: '15px'
          }}>
            <h3>Document Statistics</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <p style={{ margin: '5px 0', color: '#aaa' }}>Total Documents</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>{documents.length}</p>
              </div>
              <div>
                <p style={{ margin: '5px 0', color: '#aaa' }}>Total Size</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold' }}>
                  {documents.reduce((acc, doc) => {
                    const size = parseFloat(doc.size);
                    return acc + size;
                  }, 0).toFixed(1)} MB
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div style={{ flex: 2, minWidth: '400px' }}>
          <div style={{ 
            backgroundColor: '#2d2d2d',
            borderRadius: '6px',
            padding: '15px'
          }}>
            <h3>Recent Documents</h3>
            <div style={{ 
              maxHeight: '400px', 
              overflowY: 'auto' 
            }}>
              {documents.map(doc => (
                <div 
                  key={doc.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px',
                    borderBottom: '1px solid #444',
                    backgroundColor: selectedDocument?.id === doc.id ? '#3d3d3d' : 'transparent',
                    borderRadius: '4px',
                    marginBottom: '5px'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '500' }}>{doc.name}</div>
                    <div style={{ fontSize: '12px', color: '#aaa' }}>
                      {doc.type} • {doc.size} • {doc.date}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => handleAnalyzeDocument(doc)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#007acc',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Analyze
                    </button>
                    <button
                      onClick={() => handleSummarizeDocument(doc)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#555',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      Summarize
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {selectedDocument && (
        <div style={{ 
          backgroundColor: '#2d2d2d',
          borderRadius: '6px',
          padding: '15px',
          marginTop: '15px'
        }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '10px'
          }}>
            <h3>Document Analysis: {selectedDocument.name}</h3>
            <button
              onClick={() => setSelectedDocument(null)}
              style={{
                padding: '6px 12px',
                backgroundColor: '#555',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
          <div style={{ 
            backgroundColor: '#3d3d3d',
            borderRadius: '4px',
            padding: '15px',
            minHeight: '150px'
          }}>
            <p>This is where the document analysis results would appear.</p>
            <p>Integration points:</p>
            <ul>
              <li>Document parsing with docling</li>
              <li>Content extraction and analysis</li>
              <li>Key insights generation</li>
              <li>Entity recognition</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentsWindow;

