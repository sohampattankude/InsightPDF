import React from 'react';
import './PdfPreview.css';

function PdfPreview({ file }) {
  if (!file) {
    return (
      <div className="pdf-preview-loading">
        No PDF selected.
      </div>
    );
  }

  return (
    <div className="pdf-preview-container">
      <iframe
        src={`${file}#toolbar=0&view=FitH`}
        title="PDF Preview"
        width="100%"
        height="100%"
        style={{ border: 'none', display: 'block' }}
      />
    </div>
  );
}

export default PdfPreview;
