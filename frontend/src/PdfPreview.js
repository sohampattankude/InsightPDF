import React from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import './PdfPreview.css';
pdfjs.GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL}/pdf.worker.min.js`;

function PdfPreview({ file }) {
  const [numPages, setNumPages] = React.useState(null);
  const [error, setError] = React.useState(null);
  const [zoom, setZoom] = React.useState(1.5);
  const containerRef = React.useRef(null);

  React.useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = 0;
        }
      }, 500);
    }
  }, [file, numPages]);

  const handleLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
    setError(null);
  };

  if (!file) {
    return (
      <div className="pdf-preview-loading">
        No PDF selected.
      </div>
    );
  }

  const handleZoomIn = () => setZoom(z => Math.min(z + 0.1, 2));
  const handleZoomOut = () => setZoom(z => Math.max(z - 0.1, 0.5));

  return (
    <div className="pdf-preview-container" ref={containerRef}>
      <Document
        file={file}
        onLoadSuccess={handleLoadSuccess}
        onLoadError={err => {
          setError(err.message || "Failed to load PDF");
          console.error('PDF load error:', err);
        }}
        loading={<div className="pdf-preview-loading">Loading PDF...</div>}
      >
        {error ? (
          <div className="pdf-preview-loading" style={{ color: 'red', fontWeight: 'bold', fontSize: '1.2rem' }}>Error: {error}</div>
        ) : (
          numPages && Array.from({ length: numPages }, (_, i) => (
            <Page key={i + 1} pageNumber={i + 1} width={containerRef.current ? containerRef.current.offsetWidth * 0.95 : 600} />
          ))
        )}
      </Document>
    </div>
  );
}

export default PdfPreview;
