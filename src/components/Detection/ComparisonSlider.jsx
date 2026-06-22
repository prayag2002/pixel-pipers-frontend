import React, { useState, useRef, useEffect } from 'react';

const ComparisonSlider = ({ originalUrl, resultUrl }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e) => {
    if (!isDragging) return;
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  useEffect(() => {
    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('touchend', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove, { passive: false });
    }

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isDragging]);

  return (
    <div 
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'ew-resize',
        border: '1px solid var(--border)',
        background: '#fafafa',
      }}
      onMouseDown={() => setIsDragging(true)}
      onTouchStart={() => setIsDragging(true)}
    >
      {/* Background (Result / Annotated Image) */}
      <img 
        src={resultUrl} 
        alt="Annotated" 
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          pointerEvents: 'none',
        }}
      />

      {/* Foreground (Original Image) - clipped */}
      <div 
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
          clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <img 
          src={originalUrl} 
          alt="Original" 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Slider Line & Handle */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${sliderPosition}%`,
          width: '2px',
          background: 'var(--accent)',
          cursor: 'ew-resize',
          zIndex: 3,
          transform: 'translateX(-50%)',
        }}
      >
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '32px',
          height: '32px',
          backgroundColor: 'var(--bg-card)',
          border: '2px solid var(--accent)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-raised)',
          color: 'var(--accent)',
          fontSize: '0.75rem',
          fontWeight: 700,
        }}>
          ⇔
        </div>
      </div>

      {/* Labels */}
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        padding: '3px 8px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.6875rem',
        color: 'var(--text-secondary)',
        fontWeight: 500,
        zIndex: 5,
        pointerEvents: 'none',
        boxShadow: 'var(--shadow-card)',
      }}>
        Original
      </div>

      <div style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        background: 'var(--accent)',
        padding: '3px 8px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.6875rem',
        color: 'var(--text-inverse)',
        fontWeight: 500,
        zIndex: 5,
        pointerEvents: 'none',
      }}>
        Annotated
      </div>
    </div>
  );
};

export default ComparisonSlider;
