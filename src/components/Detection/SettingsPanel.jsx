import React from 'react';
import { Sliders, Eye, Palette, Type, HelpCircle, HardDrive } from 'lucide-react';

const PRESETS = [
  { name: 'Neon Red', hex: '#ff3333' },
  { name: 'Neon Green', hex: '#33ff33' },
  { name: 'Neon Cyan', hex: '#33ffff' },
  { name: 'Pure White', hex: '#ffffff' },
  { name: 'Hot Pink', hex: '#ff33aa' },
];

const SettingsPanel = ({ settings, onChange }) => {
  const handleModeChange = (mode) => {
    onChange({ ...settings, annotation: mode });
  };

  const handleColorPreset = (hex) => {
    onChange({ ...settings, color: hex });
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h2 style={{ fontSize: '1.1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '4px' }}>
        <Sliders size={18} color="var(--accent-primary)" />
        Detection Parameters
      </h2>

      {/* Confidence Threshold */}
      <div className="form-group" style={{ margin: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            Confidence Threshold
            <span style={{ cursor: 'help' }} title="Higher values filter out uncertain detections. Lower values find more pipes but may trigger false positives.">
              <HelpCircle size={13} color="var(--text-muted)" />
            </span>
          </label>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>{settings.confidence.toFixed(2)}</span>
        </div>
        <input 
          type="range" 
          min="0.1" 
          max="0.9" 
          step="0.05" 
          value={settings.confidence}
          onChange={(e) => onChange({ ...settings, confidence: parseFloat(e.target.value) })}
          style={{
            width: '100%',
            height: '6px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-tertiary)',
            accentColor: 'var(--accent-primary)',
            cursor: 'pointer',
            marginTop: '8px'
          }}
        />
      </div>

      {/* Annotation Type */}
      <div className="form-group" style={{ margin: 0 }}>
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Eye size={15} />
          Annotation Overlay
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginTop: '8px' }}>
          {['dots', 'numbers', 'none'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              className="btn"
              style={{
                padding: '8px',
                fontSize: '0.8rem',
                textTransform: 'capitalize',
                background: settings.annotation === mode ? 'linear-gradient(135deg, var(--accent-primary) 0%, #4f46e5 100%)' : 'rgba(255, 255, 255, 0.03)',
                color: settings.annotation === mode ? 'white' : 'var(--text-secondary)',
                border: settings.annotation === mode ? 'none' : '1px solid var(--border-color)',
                boxShadow: settings.annotation === mode ? '0 4px 10px rgba(99, 102, 241, 0.3)' : 'none'
              }}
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
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Palette size={15} />
              Overlay Color
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '8px' }}>
              {PRESETS.map((p) => (
                <button
                  key={p.hex}
                  type="button"
                  onClick={() => handleColorPreset(p.hex)}
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: p.hex,
                    border: settings.color.toLowerCase() === p.hex.toLowerCase() ? '2px solid white' : '1px solid rgba(0,0,0,0.5)',
                    boxShadow: settings.color.toLowerCase() === p.hex.toLowerCase() ? '0 0 8px rgba(255,255,255,0.8)' : 'none',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  title={p.name}
                />
              ))}
              <input 
                type="color" 
                value={settings.color}
                onChange={(e) => onChange({ ...settings, color: e.target.value })}
                style={{
                  width: '32px',
                  height: '26px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer'
                }}
                title="Custom Color"
              />
            </div>
          </div>

          {/* Font Scale (Only visible for numbers) */}
          {settings.annotation === 'numbers' && (
            <div className="form-group" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Type size={15} />
                  Number Scale
                </label>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{settings.font_scale.toFixed(1)}x</span>
              </div>
              <input 
                type="range" 
                min="0.3" 
                max="1.5" 
                step="0.1" 
                value={settings.font_scale}
                onChange={(e) => onChange({ ...settings, font_scale: parseFloat(e.target.value) })}
                style={{
                  width: '100%',
                  height: '6px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--bg-tertiary)',
                  accentColor: 'var(--accent-primary)',
                  cursor: 'pointer',
                  marginTop: '8px'
                }}
              />
            </div>
          )}
        </>
      )}

      {/* Storage Response Format */}
      <div className="form-group" style={{ margin: 0 }}>
        <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <HardDrive size={15} />
          Response Format
        </label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginTop: '8px' }}>
          {['base64', 'url'].map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => onChange({ ...settings, response_format: fmt })}
              className="btn"
              style={{
                padding: '8px',
                fontSize: '0.8rem',
                textTransform: 'uppercase',
                background: settings.response_format === fmt ? 'linear-gradient(135deg, var(--accent-primary) 0%, #4f46e5 100%)' : 'rgba(255, 255, 255, 0.03)',
                color: settings.response_format === fmt ? 'white' : 'var(--text-secondary)',
                border: settings.response_format === fmt ? 'none' : '1px solid var(--border-color)'
              }}
            >
              {fmt === 'base64' ? 'Base64' : 'Cloudinary'}
            </button>
          ))}
        </div>
        {settings.response_format === 'url' && (
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
            Requires Cloudinary credentials configured on the backend.
          </span>
        )}
      </div>
    </div>
  );
};

export default SettingsPanel;
