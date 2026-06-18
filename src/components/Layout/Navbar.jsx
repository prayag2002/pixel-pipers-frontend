import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Settings, LogIn, LogOut, Terminal, Check, ShieldAlert } from 'lucide-react';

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
    <nav className="glass-panel" style={{
      margin: '16px',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'relative',
      zIndex: 10,
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-md)'
    }}>
      {/* Brand Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          background: 'linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px var(--accent-glow)'
        }}>
          <Terminal size={20} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>PIXEL PIPERS</h1>
          <span style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', letterSpacing: '0.15em', fontWeight: 600 }}>AI PIPE COUNTING</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
        {/* Connection Settings Button */}
        <button 
          onClick={() => setShowConfig(!showConfig)}
          className="btn btn-secondary" 
          style={{ padding: '8px 12px' }}
          title="Connection Settings"
        >
          <Settings size={16} />
          <span style={{ display: 'none', md: 'inline' }}>API config</span>
        </button>

        {/* Auth Button */}
        {isAuthenticated ? (
          <button onClick={logout} className="btn btn-secondary" style={{ padding: '8px 16px', gap: '6px' }}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        ) : (
          <button onClick={onOpenLogin} className="btn btn-primary" style={{ padding: '8px 16px', gap: '6px' }}>
            <LogIn size={16} />
            <span>Login</span>
          </button>
        )}

        {/* API URL Config Overlay */}
        {showConfig && (
          <div className="glass-panel" style={{
            position: 'absolute',
            top: '55px',
            right: '0',
            width: '320px',
            padding: '16px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(17, 24, 39, 0.95)',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <h3 style={{ fontSize: '0.95rem', color: 'white', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={16} color="var(--accent-secondary)" />
              Backend Connection Settings
            </h3>
            
            <form onSubmit={handleSaveConfig} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ fontSize: '0.75rem' }}>API GATEWAY URL</label>
                <input 
                  type="text" 
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="form-input"
                  style={{ fontSize: '0.85rem', padding: '8px' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                <button 
                  type="button" 
                  onClick={() => { setShowConfig(false); setUrlInput(apiUrl); }}
                  className="btn btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem' }}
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
