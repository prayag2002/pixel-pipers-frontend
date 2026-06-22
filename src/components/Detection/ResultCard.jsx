import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Maximize, ChevronDown, ChevronUp, Loader } from 'lucide-react';

const ResultCard = ({
  originalUrl,
  resultUrl,
  count,
  loading,
  processingTime,
  responseFormat,
  onReset,
  pipes,
  imageAnalysis,
  onOpenLightbox,
}) => {
  const [animatedCount, setAnimatedCount] = useState(0);
  const [showPipeDetails, setShowPipeDetails] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);

  // Count-up animation
  useEffect(() => {
    if (loading) { setAnimatedCount(0); return; }
    let start = 0;
    const end = parseInt(count, 10) || 0;
    if (end === 0) return;
    const duration = 800;
    const increment = end / (duration / 16);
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
    const link = document.createElement('a');
    if (responseFormat === 'base64') {
      link.href = `data:image/jpeg;base64,${resultUrl}`;
      link.download = `pixel_pipers_count_${count}.jpg`;
    } else {
      link.href = resultUrl;
      link.target = '_blank';
      link.download = 'pixel_pipers_result.jpg';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getConfidenceBadge = (conf) => {
    if (conf >= 0.8) return 'badge-green';
    if (conf >= 0.5) return 'badge-yellow';
    return 'badge-red';
  };

  const getQualityBadge = (level) => {
    if (level === 'good' || level === 'normal') return 'badge-green';
    if (level === 'high') return 'badge-yellow';
    return 'badge-red';
  };

  const resultImageSrc = resultUrl
    ? (responseFormat === 'base64' ? `data:image/jpeg;base64,${resultUrl}` : resultUrl)
    : null;

  return (
    <div className="card" style={{
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '16px',
      minHeight: '280px',
      justifyContent: loading ? 'center' : 'flex-start',
    }}>
      
      {loading ? (
        /* Loading State */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          padding: '48px 0',
        }}>
          <Loader size={28} className="animate-spin" color="var(--accent)" />
          <div style={{ textAlign: 'center' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>Analyzing...</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '4px' }}>
              Running pipe detection model
            </p>
          </div>
        </div>
      ) : resultUrl ? (
        /* Results View */
        <>
          {/* Header with actions */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '0.9375rem', fontWeight: 600 }}>
              Detection Results
            </h2>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={handleDownload} className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.75rem', gap: '4px' }} id="btn-download-result">
                <Download size={13} />
                Download
              </button>
              <button onClick={onReset} className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.75rem', gap: '4px' }} id="btn-reset-result">
                <RefreshCw size={13} />
                Reset
              </button>
            </div>
          </div>

          {/* Annotated image — large display */}
          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: '#fafafa',
              cursor: 'pointer',
            }}
            onClick={onOpenLightbox}
            title="Click to view full size"
            id="result-image-container"
          >
            <img
              src={resultImageSrc}
              alt="Detection result"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                objectFit: 'contain',
              }}
            />
            {/* Full size hint */}
            <div style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              padding: '4px 8px',
              fontSize: '0.6875rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxShadow: 'var(--shadow-card)',
            }}>
              <Maximize size={11} />
              View Full Size
            </div>
          </div>

          {/* Stats row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
          }}>
            <div className="stat-card">
              <span className="stat-value">{animatedCount}</span>
              <span className="stat-label">Pipes Detected</span>
            </div>
            <div className="stat-card">
              <span className="stat-value" style={{ fontSize: '1.25rem' }}>
                {pipes && pipes.length > 0
                  ? `${(Math.min(...pipes.map(p => p.confidence)) * 100).toFixed(0)}–${(Math.max(...pipes.map(p => p.confidence)) * 100).toFixed(0)}%`
                  : '—'}
              </span>
              <span className="stat-label">Confidence Range</span>
            </div>
            <div className="stat-card">
              <span className="stat-value" style={{ fontSize: '1.25rem' }}>{processingTime || '—'}ms</span>
              <span className="stat-label">Processing Time</span>
            </div>
          </div>

          {/* Pipe Details (collapsible) */}
          {pipes && pipes.length > 0 && (
            <div>
              <div
                className="collapsible-header"
                onClick={() => setShowPipeDetails(!showPipeDetails)}
              >
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                  Pipe Details ({pipes.length})
                </span>
                {showPipeDetails ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </div>
              {showPipeDetails && (
                <div style={{ maxHeight: '240px', overflowY: 'auto', marginTop: '4px' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Confidence</th>
                        <th>Rel. Size</th>
                        <th>Position</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pipes.map((pipe) => (
                        <tr key={pipe.id}>
                          <td style={{ fontWeight: 600 }}>{pipe.id}</td>
                          <td>
                            <span className={`badge ${getConfidenceBadge(pipe.confidence)}`}>
                              {(pipe.confidence * 100).toFixed(1)}%
                            </span>
                          </td>
                          <td style={{ color: 'var(--text-secondary)' }}>
                            {(pipe.relative_size * 10000).toFixed(2)}
                          </td>
                          <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            ({pipe.center_x.toFixed(3)}, {pipe.center_y.toFixed(3)})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Image Analysis (collapsible) */}
          {imageAnalysis && Object.keys(imageAnalysis).length > 0 && (
            <div>
              <div
                className="collapsible-header"
                onClick={() => setShowAnalysis(!showAnalysis)}
              >
                <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                  Image Analysis
                </span>
                {showAnalysis ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </div>
              {showAnalysis && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '8px',
                  marginTop: '8px',
                }}>
                  <div style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Resolution</span>
                    <div style={{ fontWeight: 600, marginTop: '2px' }}>{imageAnalysis.resolution}</div>
                  </div>
                  <div style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Quality</span>
                    <div style={{ marginTop: '2px' }}>
                      <span className={`badge ${getQualityBadge(imageAnalysis.image_quality)}`}>
                        {imageAnalysis.image_quality}
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Brightness</span>
                    <div style={{ fontWeight: 500, marginTop: '2px' }}>
                      {imageAnalysis.brightness} <span style={{ color: 'var(--text-muted)' }}>({imageAnalysis.brightness_level})</span>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.75rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Contrast</span>
                    <div style={{ fontWeight: 500, marginTop: '2px' }}>
                      {imageAnalysis.contrast} <span style={{ color: 'var(--text-muted)' }}>({imageAnalysis.contrast_level})</span>
                    </div>
                  </div>
                  {imageAnalysis.arrangement && (
                    <div style={{ fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Arrangement</span>
                      <div style={{ fontWeight: 500, marginTop: '2px', textTransform: 'capitalize' }}>
                        {imageAnalysis.arrangement}
                      </div>
                    </div>
                  )}
                  {imageAnalysis.detection_density !== undefined && (
                    <div style={{ fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Density</span>
                      <div style={{ fontWeight: 500, marginTop: '2px' }}>
                        {imageAnalysis.detection_density} pipes/MP
                      </div>
                    </div>
                  )}
                  {imageAnalysis.coverage_percent !== undefined && (
                    <div style={{ fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Coverage</span>
                      <div style={{ fontWeight: 500, marginTop: '2px' }}>
                        {imageAnalysis.coverage_percent}%
                      </div>
                    </div>
                  )}
                  {imageAnalysis.size_variation !== undefined && (
                    <div style={{ fontSize: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Size Variation</span>
                      <div style={{ fontWeight: 500, marginTop: '2px' }}>
                        {(imageAnalysis.size_variation * 100).toFixed(1)}%
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* Empty State */
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '60px 0',
          textAlign: 'center',
        }}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <rect x="4" y="8" width="32" height="24" rx="3" stroke="var(--text-muted)" strokeWidth="1.5" fill="none" />
            <circle cx="14" cy="18" r="3" stroke="var(--text-muted)" strokeWidth="1.5" fill="none" />
            <path d="M4 26 L14 20 L22 26 L30 18 L36 22" stroke="var(--text-muted)" strokeWidth="1.5" fill="none" />
          </svg>
          <div>
            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              No Results Yet
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '2px', maxWidth: '220px' }}>
              Upload an image and run detection to see results here.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
