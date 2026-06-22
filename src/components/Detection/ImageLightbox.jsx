import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Download, ZoomIn, ZoomOut, Maximize, Plus, Trash2, Send, RotateCcw } from 'lucide-react';

const ImageLightbox = ({
  isOpen,
  onClose,
  imageUrl,
  originalUrl,
  count,
  responseFormat,
  filename,
  boxes,
  confidence,
  onSubmitCorrections,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showOriginal, setShowOriginal] = useState(false);
  const [correctionMode, setCorrectionMode] = useState(false);
  const [corrections, setCorrections] = useState([]);
  const [imageNaturalSize, setImageNaturalSize] = useState({ w: 0, h: 0 });
  const containerRef = useRef(null);
  const imageRef = useRef(null);

  const displayUrl = showOriginal
    ? originalUrl
    : (responseFormat === 'base64' ? `data:image/jpeg;base64,${imageUrl}` : imageUrl);

  // Reset state when opening
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setPan({ x: 0, y: 0 });
      setShowOriginal(false);
      setCorrectionMode(false);
      setCorrections([]);
    }
  }, [isOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '=' || e.key === '+') handleZoomIn();
      else if (e.key === '-') handleZoomOut();
      else if (e.key === '0') handleFit();
      else if (e.key === '1') setZoom(1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen]);

  const handleZoomIn = () => setZoom(z => Math.min(z * 1.3, 8));
  const handleZoomOut = () => setZoom(z => Math.max(z / 1.3, 0.25));
  const handleFit = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom(z => Math.max(0.25, Math.min(8, z * delta)));
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !isOpen) return;
    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [isOpen, handleWheel]);

  const handleMouseDown = (e) => {
    if (correctionMode) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging || correctionMode) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleImageClick = (e) => {
    if (!correctionMode || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
      setCorrections(prev => [...prev, {
        id: Date.now(),
        x: parseFloat(x.toFixed(6)),
        y: parseFloat(y.toFixed(6)),
        note: '',
      }]);
    }
  };

  const removeCorrection = (id) => {
    setCorrections(prev => prev.filter(c => c.id !== id));
  };

  const handleSubmit = () => {
    if (corrections.length === 0) return;
    onSubmitCorrections({
      image_filename: filename || 'unknown.jpg',
      original_detection: {
        count: count,
        confidence_used: confidence,
        boxes: boxes || [],
      },
      added_pipes: corrections.map(c => ({
        x: c.x,
        y: c.y,
        note: c.note,
      })),
      corrected_count: (count || 0) + corrections.length,
    });
    setCorrectionMode(false);
    setCorrections([]);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    if (responseFormat === 'base64') {
      link.href = `data:image/jpeg;base64,${imageUrl}`;
      link.download = `pixel_pipers_${count || 0}_pipes.jpg`;
    } else {
      link.href = imageUrl;
      link.target = '_blank';
      link.download = 'pixel_pipers_result.jpg';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImageLoad = (e) => {
    setImageNaturalSize({ w: e.target.naturalWidth, h: e.target.naturalHeight });
  };

  if (!isOpen) return null;

  return (
    <div className="lightbox-overlay">
      {/* Toolbar */}
      <div className="lightbox-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {showOriginal ? 'Original Image' : 'Annotated Result'}
          </span>
          {imageNaturalSize.w > 0 && (
            <span className="badge badge-blue" style={{ fontSize: '0.6875rem' }}>
              {imageNaturalSize.w}×{imageNaturalSize.h}
            </span>
          )}
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {Math.round(zoom * 100)}%
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {/* Correction mode toggle */}
          <button
            onClick={() => { setCorrectionMode(!correctionMode); if (correctionMode) setCorrections([]); }}
            className={`btn ${correctionMode ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '5px 10px', fontSize: '0.75rem', gap: '4px' }}
            id="btn-correction-mode"
          >
            <Plus size={13} />
            {correctionMode ? 'Cancel Corrections' : 'Add Missed Pipes'}
          </button>

          <div style={{ width: '1px', height: '20px', background: 'var(--border)', margin: '0 2px' }} />

          {/* View toggle */}
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="btn btn-secondary"
            style={{ padding: '5px 10px', fontSize: '0.75rem' }}
            id="btn-toggle-original"
          >
            {showOriginal ? 'Show Annotated' : 'Show Original'}
          </button>

          {/* Zoom controls */}
          <button onClick={handleZoomOut} className="btn btn-secondary" style={{ padding: '5px 8px' }} title="Zoom Out (-)">
            <ZoomOut size={14} />
          </button>
          <button onClick={handleZoomIn} className="btn btn-secondary" style={{ padding: '5px 8px' }} title="Zoom In (+)">
            <ZoomIn size={14} />
          </button>
          <button onClick={handleFit} className="btn btn-secondary" style={{ padding: '5px 8px' }} title="Fit to Screen (0)">
            <Maximize size={14} />
          </button>

          <div style={{ width: '1px', height: '20px', background: 'var(--border)', margin: '0 2px' }} />

          <button onClick={handleDownload} className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.75rem', gap: '4px' }}>
            <Download size={13} />
            Download
          </button>
          <button onClick={onClose} className="btn btn-secondary" style={{ padding: '5px 8px' }} title="Close (Esc)" id="btn-close-lightbox">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Image area + optional correction sidebar */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Image container */}
        <div
          ref={containerRef}
          className={`lightbox-image-container ${correctionMode ? 'correction-mode' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={handleImageClick}
          style={{ position: 'relative' }}
        >
          <div style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.1s ease',
            position: 'relative',
            display: 'inline-block',
          }}>
            <img
              ref={imageRef}
              src={displayUrl}
              alt={showOriginal ? 'Original' : 'Annotated'}
              style={{
                maxWidth: '100%',
                maxHeight: '100%',
                objectFit: 'contain',
                pointerEvents: correctionMode ? 'auto' : 'none',
                display: 'block',
              }}
              onLoad={handleImageLoad}
              draggable={false}
            />

            {/* Render correction markers on image */}
            {correctionMode && corrections.map((c, idx) => (
              <div
                key={c.id}
                className="correction-marker"
                style={{
                  left: `${c.x * 100}%`,
                  top: `${c.y * 100}%`,
                }}
                onClick={(e) => { e.stopPropagation(); removeCorrection(c.id); }}
                title={`Click to remove marker ${idx + 1}`}
              >
                {idx + 1}
              </div>
            ))}
          </div>
        </div>

        {/* Correction sidebar */}
        {correctionMode && (
          <div className="correction-sidebar">
            <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: '12px' }}>
              Missed Pipes
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              Click on the image to mark missed pipes. Click a marker to remove it.
            </p>

            {corrections.length === 0 ? (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No markers added yet.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                {corrections.map((c, idx) => (
                  <div key={c.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 8px',
                    background: 'var(--bg-page)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    fontSize: '0.75rem',
                  }}>
                    <span style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: 'var(--error-light)',
                      color: 'var(--error)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.625rem',
                      fontWeight: 700,
                      flexShrink: 0,
                    }}>
                      {idx + 1}
                    </span>
                    <span style={{ flex: 1, color: 'var(--text-secondary)' }}>
                      ({c.x.toFixed(3)}, {c.y.toFixed(3)})
                    </span>
                    <button
                      onClick={() => removeCorrection(c.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '2px',
                      }}
                      onMouseOver={(e) => e.currentTarget.style.color = 'var(--error)'}
                      onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                padding: '8px',
                background: 'var(--bg-page)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
              }}>
                Model detected: <strong>{count || 0}</strong><br />
                Your additions: <strong>{corrections.length}</strong><br />
                Corrected total: <strong>{(count || 0) + corrections.length}</strong>
              </div>

              <button
                onClick={handleSubmit}
                disabled={corrections.length === 0}
                className={`btn ${corrections.length > 0 ? 'btn-primary' : 'btn-disabled'}`}
                style={{ width: '100%', padding: '8px', fontSize: '0.8125rem', gap: '5px' }}
                id="btn-submit-corrections"
              >
                <Send size={13} />
                Submit Corrections
              </button>

              <button
                onClick={() => setCorrections([])}
                className="btn btn-secondary"
                style={{ width: '100%', padding: '6px', fontSize: '0.75rem', gap: '4px' }}
              >
                <RotateCcw size={12} />
                Clear All Markers
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageLightbox;
