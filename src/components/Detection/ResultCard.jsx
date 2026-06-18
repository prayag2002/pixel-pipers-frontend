import React, { useEffect, useState } from 'react';
import ComparisonSlider from './ComparisonSlider';
import { Download, RefreshCw, Cpu, Award, Zap } from 'lucide-react';

const ResultCard = ({ originalUrl, resultUrl, count, loading, processingTime, responseFormat, onReset }) => {
  const [animatedCount, setAnimatedCount] = useState(0);

  // Smooth count-up animation when count changes
  useEffect(() => {
    if (loading) {
      setAnimatedCount(0);
      return;
    }
    
    let start = 0;
    const end = parseInt(count, 10) || 0;
    if (end === 0) return;
    
    const duration = 1000; // 1 second
    const increment = end / (duration / 16); // ~60fps
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        clearInterval(timer);
        setAnimatedCount(end);
      } else {
        setAnimatedCount(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [count, loading]);

  const handleDownload = () => {
    if (!resultUrl) return;
    
    // Create download link
    const link = document.createElement('a');
    
    if (responseFormat === 'base64') {
      link.href = `data:image/jpeg;base64,${resultUrl}`;
      link.download = `pixel_pipers_count_${count}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // For URL from Cloudinary, open in new tab or attempt download
      link.href = resultUrl;
      link.target = '_blank';
      link.download = 'pixel_pipers_result.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '400px', justifyContent: loading ? 'center' : 'space-between' }}>
      
      {loading ? (
        /* Custom AI Scanner Loader */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          padding: '48px 0'
        }}>
          <div style={{ position: 'relative', width: '80px', height: '80px' }}>
            <div className="animate-spin-slow" style={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              border: '3px solid transparent',
              borderTopColor: 'var(--accent-primary)',
              borderBottomColor: 'var(--accent-secondary)',
              borderRadius: '50%'
            }} />
            <div style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              right: '10px',
              bottom: '10px',
              border: '2px solid rgba(255,255,255,0.05)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Cpu size={24} className="animate-pulse-glow" color="var(--accent-secondary)" style={{ borderRadius: '50%' }} />
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ color: 'white', fontSize: '1.05rem', fontWeight: 600 }}>Analyzing Pipeline Structure</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '6px' }}>Running YOLOv8 inference model...</p>
          </div>
        </div>
      ) : resultUrl ? (
        /* Inference Results View */
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Award size={18} color="var(--accent-secondary)" />
              Detection Output
            </h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={handleDownload} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '4px' }}>
                <Download size={14} />
                Download
              </button>
              <button onClick={onReset} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '4px' }}>
                <RefreshCw size={14} />
                Reset
              </button>
            </div>
          </div>

          {/* Interactive Comparison Slider */}
          <div style={{ width: '100%', marginTop: '4px' }}>
            <ComparisonSlider 
              originalUrl={originalUrl} 
              resultUrl={responseFormat === 'base64' ? `data:image/jpeg;base64,${resultUrl}` : resultUrl} 
            />
          </div>

          {/* Inference Stats Footer */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr',
            gap: '12px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 20px',
            marginTop: '8px'
          }}>
            {/* Count Panel */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                background: 'linear-gradient(135deg, var(--accent-primary) 0%, #4f46e5 100%)',
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 800,
                fontSize: '1.25rem',
                boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)'
              }}>
                {animatedCount}
              </div>
              <div>
                <h4 style={{ color: 'white', fontSize: '0.9rem', fontWeight: 600 }}>Total Pipes Counted</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '2px' }}>Objects localized by AI</p>
              </div>
            </div>

            {/* Performance Panel */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid var(--border-color)', paddingLeft: '16px' }}>
              <Zap size={18} color="var(--accent-secondary)" />
              <div>
                <h4 style={{ color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>Inference speed</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '2px' }}>
                  ~{processingTime || 280} ms
                </p>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Empty State */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          padding: '80px 0',
          color: 'var(--text-secondary)',
          textAlign: 'center'
        }}>
          <Award size={40} color="var(--text-muted)" />
          <div>
            <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 600 }}>Awaiting Upload</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', maxWidth: '240px' }}>
              Upload a pipeline image on the left and trigger analysis.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
