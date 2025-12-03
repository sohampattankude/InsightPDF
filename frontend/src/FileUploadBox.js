import React, { useRef } from "react";
import "./FileUploadBox.css";

function FileUploadBox({ onFileSelect, uploading }) {
  const fileInputRef = useRef();

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Accept a file prop to show the selected file name
  const [selectedFile, setSelectedFile] = React.useState(null);

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    onFileSelect(file);
  };

  return (
    <div
      className="file-upload-box"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
    >
      <div className="file-upload-content">
        <div className="file-upload-icon">
          {/* Simple PDF icon SVG */}
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <rect width="80" height="80" rx="16" fill="#0a48d1" />
            <rect x="18" y="22" width="44" height="36" rx="4" fill="#fff" />
            <text x="40" y="48" textAnchor="middle" fontSize="20" fontWeight="bold" fill="#0a48d1">PDF</text>
          </svg>
        </div>
        <label htmlFor="file-upload-input" className="file-upload-label">
          <span className="file-upload-btn">
            <span className="file-upload-btn-icon">+</span> CHOOSE FILES
          </span>
        </label>
        <input
          id="file-upload-input"
          type="file"
          accept="application/pdf"
          style={{ display: "none" }}
          ref={fileInputRef}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFileSelect(e.target.files[0]);
            }
          }}
        />
        <div className="file-upload-drop-text">or drop files here</div>
        {selectedFile && (
          <div className="file-upload-selected">
            <span>Selected file:</span> <strong>{selectedFile.name}</strong>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileUploadBox;
