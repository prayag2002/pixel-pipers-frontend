import React from 'react';
import { Clock, Trash2, Eye, EyeOff, FileSpreadsheet, Layers } from 'lucide-react';

const HistoryTable = ({ history, onSelect, onDelete, onClear }) => {
  const formatDate = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString();
    } catch (e) {
      return isoString;
    }
  };

  if (!history || history.length === 0) {
    return (
      <div className="glass-panel" style={{
        padding: '32px',
        textAlign: 'center',
        color: 'var(--text-muted)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px'
      }}>
        <Layers size={32} color="var(--text-muted)" />
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No Detection History</h3>
          <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Your analysis records will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '24px', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '1.1rem', color: 'white', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} color="var(--accent-secondary)" />
          Analysis History
        </h2>
        <button 
          onClick={onClear} 
          className="btn btn-secondary" 
          style={{ padding: '6px 12px', fontSize: '0.8rem', color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
        >
          Clear All
        </button>
      </div>

      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table style={{
          width: '100%',
          borderCollapse: 'collapse',
          textAlign: 'left',
          fontSize: '0.875rem'
        }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Timestamp</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Filename</th>
              <th style={{ padding: '12px 8px', fontWeight: 600, textAlign: 'center' }}>Count</th>
              <th style={{ padding: '12px 8px', fontWeight: 600 }}>Parameters</th>
              <th style={{ padding: '12px 8px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.map((record) => (
              <tr 
                key={record.id} 
                style={{ 
                  borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                  transition: 'background-color 0.15s ease'
                }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)'}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <td style={{ padding: '12px 8px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                  {formatDate(record.timestamp)}
                </td>
                <td style={{ padding: '12px 8px', fontWeight: 500, color: 'white', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {record.filename}
                </td>
                <td style={{ padding: '12px 8px', textAlign: 'center' }}>
                  <span style={{
                    background: 'rgba(99, 102, 241, 0.15)',
                    color: 'var(--accent-secondary)',
                    padding: '2px 8px',
                    borderRadius: 'var(--radius-sm)',
                    fontWeight: 700,
                    fontSize: '0.8rem'
                  }}>
                    {record.count}
                  </span>
                </td>
                <td style={{ padding: '12px 8px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  Conf: {record.confidence.toFixed(2)} | Overlay: {record.annotation}
                </td>
                <td style={{ padding: '12px 8px', textAlign: 'right', display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button 
                    onClick={() => onSelect(record)} 
                    className="btn btn-secondary" 
                    style={{ padding: '4px 8px', fontSize: '0.75rem', gap: '4px' }}
                    title="Restore Results"
                  >
                    <Eye size={12} />
                    View
                  </button>
                  <button 
                    onClick={() => onDelete(record.id)} 
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.color = 'var(--error)'}
                    onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                    title="Delete Record"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryTable;
