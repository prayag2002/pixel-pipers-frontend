import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';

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
        <div className="card" style={{
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#fafafa',
          minHeight: '280px',
        }}>
          {/* Image preview */}
          <img 
            src={previewUrl} 
            alt="Preview" 
            style={{
              maxWidth: '100%',
              maxHeight: '400px',
              objectFit: 'contain',
              display: 'block',
            }}
          />

          {/* Remove file button */}
          <button 
            onClick={onClear}
            style={{
              position: 'absolute',
              top: '10px',
              right: '10px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-card)',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'var(--error-light)'; e.currentTarget.style.color = 'var(--error)'; }}
            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-card)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            id="btn-clear-upload"
          >
            <X size={15} />
          </button>

          {/* Filename badge */}
          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            padding: '4px 10px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            boxShadow: 'var(--shadow-card)',
          }}>
            <ImageIcon size={12} color="var(--accent)" />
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
          className="card"
          style={{
            border: isDragActive ? '2px dashed var(--accent)' : '2px dashed var(--border-heavy)',
            background: isDragActive ? 'var(--accent-light)' : 'var(--bg-card)',
            padding: '48px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            minHeight: '280px',
            boxShadow: 'none',
          }}
          onMouseOver={(e) => {
            if (!isDragActive) e.currentTarget.style.borderColor = 'var(--accent)';
          }}
          onMouseOut={(e) => {
            if (!isDragActive) e.currentTarget.style.borderColor = 'var(--border-heavy)';
          }}
          id="dropzone-upload"
        >
          <input 
            ref={fileInputRef}
            type="file" 
            onChange={handleChange}
            accept="image/*"
            style={{ display: 'none' }}
            id="input-file-upload"
          />

          <UploadCloud size={32} color={isDragActive ? 'var(--accent)' : 'var(--text-muted)'} style={{ marginBottom: '12px' }} />

          <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {isDragActive ? "Drop your image here" : "Upload Pipe Image"}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', marginTop: '4px', maxWidth: '300px' }}>
            Drag and drop or click to browse
          </p>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '12px' }}>
            PNG, JPG, JPEG up to 10MB
          </span>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
