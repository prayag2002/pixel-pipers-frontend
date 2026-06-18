import React, { useState, useRef, useEffect } from 'react';
import { Eye } from 'lucide-react';

const ComparisonSlider = ({ originalUrl, resultUrl }) => {
  const [sliderPosition, setSliderPosition] = useState(50); // percentage 0-100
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
        aspectRatio: '16/10',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'ew-resize',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-xl)',
        background: 'rgba(5, 7, 12, 0.4)'
      }}
      onMouseDown={() => setIsDragging(true)}
      onTouchStart={() => setIsDragging(true)}
    >
      {/* Background (Original Image) */}
      <img 
        src={originalUrl} 
        alt="Original" 
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          pointerEvents: 'none',
          position: 'absolute',
          top: 0,
          left: 0
        }}
      />

      {/* Foreground (Result Image / Annotated) */}
      <div 
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
          clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
          pointerEvents: 'none',
          zIndex: 2
        }}
      >
        <img 
          src={resultUrl} 
          alt="Annotated" 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none'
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
          background: 'white',
          boxShadow: '0 0 10px rgba(0, 0, 0, 0.5)',
          cursor: 'ew-resize',
          zIndex: 3,
          transform: 'translateX(-50%)'
        }}
      >
        {/* Handle Button */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '40px',
          height: '40px',
          backgroundColor: 'var(--bg-secondary)',
          border: '2px solid white',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-lg)',
          color: 'white',
          fontSize: '0.8rem'
        }}>
          <Eye size={16} color="var(--accent-secondary)" />
        </div>
      </div>

      {/* Before / After Labels */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        background: 'rgba(17, 24, 39, 0.8)',
        backdropFilter: 'blur(4px)',
        border: '1px solid var(--border-color)',
        padding: '4px 10px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.65rem',
        color: 'white',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        zIndex: 5,
        pointerEvents: 'none'
      }}>
        Original
      </div>

      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        background: 'rgba(99, 102, 241, 0.8)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(99, 102, 241, 0.2)',
        padding: '4px 10px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.65rem',
        color: 'white',
        letterSpacing: '0.05em',
        textTransform: 'uppercase',
        zIndex: 5,
        pointerEvents: 'none'
      }}>
        Annotated
      </div>
    </div>
  );
};

export default ComparisonSlider;
