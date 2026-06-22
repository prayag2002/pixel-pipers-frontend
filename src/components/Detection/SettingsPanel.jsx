import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

const PRESETS = [
  { name: 'Red', hex: '#dc2626' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Yellow', hex: '#ca8a04' },
];

const SettingsPanel = ({ settings, onChange, recommendedThreshold }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleModeChange = (mode) => {
    onChange({ ...settings, annotation: mode });
  };

  const handleColorPreset = (hex) => {
    onChange({ ...settings, color: hex });
  };

  return (
    <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h2 style={{ fontSize: '0.9375rem', fontWeight: 600, paddingBottom: '12px', borderBottom: '1px solid var(--border)' }}>
        Detection Settings
      </h2>

      {/* Annotation Type */}
      <div className="form-group" style={{ margin: 0 }}>
        <label className="form-label">Annotation Style</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px', marginTop: '4px' }}>
          {['dots', 'numbers', 'none'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              className="btn"
              style={{
                padding: '7px',
                fontSize: '0.8125rem',
                textTransform: 'capitalize',
                background: settings.annotation === mode ? 'var(--accent)' : 'var(--bg-card)',
                color: settings.annotation === mode ? 'var(--text-inverse)' : 'var(--text-secondary)',
                border: settings.annotation === mode ? '1px solid var(--accent)' : '1px solid var(--border)',
              }}
              id={`btn-annotation-${mode}`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {settings.annotation !== 'none' && (
        <>
          {/* Marker Color */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Marker Color</label>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', marginTop: '4px' }}>
              {PRESETS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  onClick={() => handleColorPreset(p.hex)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: p.hex,
                    border: settings.color.toLowerCase() === p.hex.toLowerCase()
                      ? '2px solid var(--accent)'
                      : `1px solid ${p.hex === '#ffffff' ? 'var(--border-heavy)' : 'transparent'}`,
                    cursor: 'pointer',
                    transition: 'all 0.1s ease',
                    boxShadow: settings.color.toLowerCase() === p.hex.toLowerCase()
                      ? '0 0 0 2px var(--accent-light)'
                      : 'none',
                  }}
                  title={p.name}
                />
              ))}
              <input 
                type="color" 
                value={settings.color}
                onChange={(e) => onChange({ ...settings, color: e.target.value })}
                style={{
                  width: '24px',
                  height: '24px',
                  border: '1px solid var(--border)',
                  borderRadius: '50%',
                  background: 'none',
                  cursor: 'pointer',
                  padding: 0,
                }}
                title="Custom Color"
                id="input-color-picker"
              />
            </div>
          </div>

          {/* Font Scale (Only visible for numbers) */}
          {settings.annotation === 'numbers' && (
            <div className="form-group" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Number Scale</label>
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {settings.font_scale.toFixed(1)}x
                </span>
              </div>
              <input 
                type="range" 
                min="0.3" 
                max="1.5" 
                step="0.1" 
                value={settings.font_scale}
                onChange={(e) => onChange({ ...settings, font_scale: parseFloat(e.target.value) })}
                style={{ marginTop: '4px' }}
                id="input-font-scale"
              />
            </div>
          )}
        </>
      )}

      {/* Advanced Settings Toggle */}
      <button
        type="button"
        onClick={() => setShowAdvanced(!showAdvanced)}
        style={{
          background: 'none',
          border: 'none',
          color: 'var(--text-muted)',
          fontSize: '0.75rem',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          padding: '4px 0',
          fontFamily: 'var(--font-sans)',
        }}
        id="btn-toggle-advanced"
      >
        {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        Advanced Settings
      </button>

      {showAdvanced && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Confidence Threshold */}
          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                Confidence Threshold
                <span style={{ cursor: 'help' }} title="Higher values = fewer detections but more accurate. Lower values = more detections but possible false positives.">
                  <HelpCircle size={12} color="var(--text-muted)" />
                </span>
              </label>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)' }}>
                {settings.confidence.toFixed(2)}
              </span>
            </div>
            <input 
              type="range" 
              min="0.1" 
              max="0.9" 
              step="0.05" 
              value={settings.confidence}
              onChange={(e) => onChange({ ...settings, confidence: parseFloat(e.target.value) })}
              style={{ marginTop: '4px' }}
              id="input-confidence"
            />
            {/* Show recommendation if available */}
            {recommendedThreshold && recommendedThreshold !== settings.confidence && (
              <div style={{
                marginTop: '6px',
                fontSize: '0.75rem',
                color: 'var(--accent-text)',
                background: 'var(--accent-light)',
                padding: '6px 10px',
                borderRadius: 'var(--radius-sm)',
              }}>
                Recommended: <strong>{recommendedThreshold.toFixed(2)}</strong>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              <span>More detections</span>
              <span>Higher accuracy</span>
            </div>
          </div>

          {/* Response Format */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Response Format</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', marginTop: '4px' }}>
              {['base64', 'url'].map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onChange({ ...settings, response_format: fmt })}
                  className="btn"
                  style={{
                    padding: '7px',
                    fontSize: '0.8125rem',
                    background: settings.response_format === fmt ? 'var(--accent)' : 'var(--bg-card)',
                    color: settings.response_format === fmt ? 'var(--text-inverse)' : 'var(--text-secondary)',
                    border: settings.response_format === fmt ? '1px solid var(--accent)' : '1px solid var(--border)',
                  }}
                  id={`btn-format-${fmt}`}
                >
                  {fmt === 'base64' ? 'Base64' : 'Cloudinary'}
                </button>
              ))}
            </div>
            {settings.response_format === 'url' && (
              <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Requires Cloudinary credentials on the backend.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPanel;
