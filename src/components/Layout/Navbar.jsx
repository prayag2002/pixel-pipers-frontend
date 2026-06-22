import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Settings, LogIn, LogOut, Check } from 'lucide-react';

const Navbar = ({ onOpenLogin }) => {
  const { isAuthenticated, logout, apiUrl, updateApiUrl } = useAuth();
  const [showConfig, setShowConfig] = useState(false);
  const [urlInput, setUrlInput] = useState(apiUrl);
  const [saved, setSaved] = useState(false);

  const handleSaveConfig = (e) => {
    e.preventDefault();
    updateApiUrl(urlInput);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setShowConfig(false);
    }, 1200);
  };

  return (
    <nav style={{
      background: 'var(--bg-card)',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: '56px',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      {/* Brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '28px',
          height: '28px',
          borderRadius: '6px',
          background: 'var(--accent)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="white" strokeWidth="2" fill="none" />
            <circle cx="8" cy="8" r="2.5" fill="white" />
          </svg>
        </div>
        <div>
          <h1 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2, letterSpacing: '-0.01em' }}>
            Pixel Pipers
          </h1>
          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 400 }}>
            Pipe Detection System
          </span>
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
        <button 
          onClick={() => setShowConfig(!showConfig)}
          className="btn btn-secondary" 
          style={{ padding: '6px 10px' }}
          title="Connection Settings"
          id="btn-api-settings"
        >
          <Settings size={15} />
        </button>

        {isAuthenticated ? (
          <button onClick={logout} className="btn btn-secondary" style={{ padding: '6px 12px', gap: '5px' }} id="btn-logout">
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        ) : (
          <button onClick={onOpenLogin} className="btn btn-primary" style={{ padding: '6px 12px', gap: '5px' }} id="btn-login">
            <LogIn size={15} />
            <span>Sign In</span>
          </button>
        )}

        {/* API URL Config Dropdown */}
        {showConfig && (
          <div className="card" style={{
            position: 'absolute',
            top: '44px',
            right: '0',
            width: '320px',
            padding: '16px',
            zIndex: 100,
            boxShadow: 'var(--shadow-dropdown)',
          }}>
            <h3 style={{ fontSize: '0.8125rem', fontWeight: 600, marginBottom: '12px', color: 'var(--text-primary)' }}>
              Backend Connection
            </h3>
            
            <form onSubmit={handleSaveConfig} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>API URL</label>
                <input 
                  type="text" 
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '0.8125rem' }}
                  required
                  id="input-api-url"
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  onClick={() => { setShowConfig(false); setUrlInput(apiUrl); }}
                  className="btn btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                  id="btn-save-api"
                >
                  {saved ? <Check size={14} /> : 'Save'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
