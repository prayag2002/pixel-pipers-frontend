import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, AlertCircle } from 'lucide-react';

const ImageUploader = ({ selectedFile, previewUrl, onFileChange, onClear }) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const processFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onFileChange(file, reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      alert("Please upload a valid image file.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div style={{ width: '100%' }}>
      {previewUrl ? (
        <div className="glass-panel" style={{
          position: 'relative',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          aspectRatio: '16/10',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(5, 7, 12, 0.4)',
          border: '1px solid var(--border-color)'
        }}>
          {/* Image preview */}
          <img 
            src={previewUrl} 
            alt="Preview" 
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'contain'
            }}
          />

          {/* Remove file button */}
          <button 
            onClick={onClear}
            style={{
              position: 'absolute',
              top: '16px',
              right: '16px',
              background: 'rgba(17, 24, 39, 0.8)',
              border: '1px solid var(--border-color)',
              color: 'white',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(4px)',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'var(--error)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(17, 24, 39, 0.8)'}
          >
            <X size={18} />
          </button>

          {/* Suffix filename badge */}
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '16px',
            background: 'rgba(17, 24, 39, 0.8)',
            backdropFilter: 'blur(4px)',
            border: '1px solid var(--border-color)',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <ImageIcon size={14} color="var(--accent-secondary)" />
            <span style={{ maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {selectedFile?.name || 'Uploaded Image'}
            </span>
          </div>
        </div>
      ) : (
        <div 
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
          className="glass-panel"
          style={{
            border: isDragActive ? '2px dashed var(--accent-primary)' : '2px dashed rgba(255, 255, 255, 0.15)',
            background: isDragActive ? 'rgba(99, 102, 241, 0.04)' : 'rgba(17, 24, 39, 0.4)',
            borderRadius: 'var(--radius-lg)',
            padding: '48px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            aspectRatio: '16/10'
          }}
          onMouseOver={(e) => {
            if (!isDragActive) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
          }}
          onMouseOut={(e) => {
            if (!isDragActive) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
          }}
        >
          <input 
            ref={fileInputRef}
            type="file" 
            onChange={handleChange}
            accept="image/*"
            style={{ display: 'none' }}
          />

          <div style={{
            background: isDragActive ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.03)',
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            color: isDragActive ? 'var(--accent-primary)' : 'var(--text-secondary)'
          }}>
            <UploadCloud size={30} />
          </div>

          <h3 style={{ fontSize: '1.1rem', color: 'white', fontWeight: 600 }}>
            {isDragActive ? "Drop your image here" : "Upload Pipeline Image"}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '6px', maxWidth: '320px' }}>
            Drag and drop your image file here, or click to browse local files.
          </p>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '16px' }}>
            Supports PNG, JPG, JPEG up to 10MB
          </span>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
