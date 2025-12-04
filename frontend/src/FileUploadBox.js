import React, { useRef, useState } from "react";
import "./FileUploadBox.css";

function FileUploadBox({ onFileSelect, uploading, uploadProgress = 0 }) {
  const fileInputRef = useRef();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      onFileSelect(file);
      fileInputRef.current.value = "";
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    onFileSelect(file);
  };

  return (
    <div className="file-upload-wrapper">
      <h2 className="file-upload-title">Upload your Document</h2>
      <p className="file-upload-subtitle">Supported format: PDF (max 20MB)</p>
      
      <div
        className={`file-upload-box ${isDragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <div className="upload-box-glow"></div>
        
        <div className="file-upload-content">
          <div className="file-upload-icon">
            <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path className="cloud-body" d="M52 28C52 28 52 27.6 52 27.2C52 18.4 44.8 11.2 36 11.2C29.2 11.2 23.4 15.6 21.2 21.6C20.4 21.4 19.6 21.2 18.8 21.2C13.2 21.2 8.8 25.6 8.8 31.2C8.8 32 8.8 32.8 9 33.6C5.6 35.2 3.2 38.8 3.2 42.8C3.2 48.8 8.4 53.6 14.4 53.6H49.6C56.4 53.6 61.6 48 61.6 41.6C61.6 35.2 57.2 29.6 52 28Z" fill="url(#cloudGradient)" stroke="url(#cloudStroke)" strokeWidth="2"/>
              <path className="upload-arrow" d="M32 44V28M32 28L40 36M32 28L24 36" stroke="url(#arrowGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="cloudGradient" x1="3" y1="11" x2="62" y2="54" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#eff6ff"/>
                  <stop offset="1" stopColor="#dbeafe"/>
                </linearGradient>
                <linearGradient id="cloudStroke" x1="3" y1="11" x2="62" y2="54" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#60a5fa"/>
                  <stop offset="1" stopColor="#3b82f6"/>
                </linearGradient>
                <linearGradient id="arrowGradient" x1="24" y1="28" x2="40" y2="44" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#3b82f6"/>
                  <stop offset="1" stopColor="#2563eb"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          
          <div className="file-upload-text">
            <span className="file-upload-primary">Drag and drop your file here</span>
            <span className="file-upload-secondary">or</span>
          </div>
          
          <label htmlFor="file-upload-input" className="file-upload-label">
            <span className="file-upload-btn">
              <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="12" y1="18" x2="12" y2="12"/>
                <line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
              Browse Files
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
          
          {selectedFile && !uploading && (
            <div className="file-upload-selected">
              <svg className="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <span className="file-name">{selectedFile.name}</span>
              <span className="file-size">({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
            </div>
          )}
          
          {uploading && (
            <div className="upload-progress-container">
              <div className="upload-progress-info">
                <svg className="uploading-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <span>Uploading {selectedFile?.name}</span>
              </div>
              <div className="upload-progress-bar">
                <div 
                  className="upload-progress-fill" 
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <span className="upload-progress-text">{uploadProgress}%</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FileUploadBox;
