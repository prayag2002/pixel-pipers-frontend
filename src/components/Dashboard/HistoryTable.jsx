import React from 'react';
import { Clock, Trash2, Eye, Layers } from 'lucide-react';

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
      <div className="card" style={{
        padding: '32px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '8px',
      }}>
        <Layers size={28} color="var(--text-muted)" />
        <div>
          <h3 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-secondary)' }}>No Detection History</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Your analysis records will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid var(--border)' }}>
        <h2 style={{ fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={15} color="var(--text-muted)" />
          Detection History
          <span className="badge badge-blue" style={{ marginLeft: '4px' }}>{history.length}</span>
        </h2>
        <button 
          onClick={onClear} 
          className="btn btn-danger" 
          style={{ padding: '5px 10px', fontSize: '0.75rem' }}
          id="btn-clear-history"
        >
          Clear All
        </button>
      </div>

      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Filename</th>
              <th style={{ textAlign: 'center' }}>Count</th>
              <th>Parameters</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {history.map((record) => (
              <tr key={record.id}>
                <td style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {formatDate(record.timestamp)}
                </td>
                <td style={{ fontWeight: 500, maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {record.filename}
                </td>
                <td style={{ textAlign: 'center' }}>
                  <span className="badge badge-blue">
                    {record.count}
                  </span>
                </td>
                <td style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                  Conf: {record.confidence.toFixed(2)} · {record.annotation}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                    <button 
                      onClick={() => onSelect(record)} 
                      className="btn btn-secondary" 
                      style={{ padding: '4px 8px', fontSize: '0.6875rem', gap: '3px' }}
                      title="View Results"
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
                        borderRadius: 'var(--radius-sm)',
                      }}
                      onMouseOver={(e) => e.currentTarget.style.color = 'var(--error)'}
                      onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                      title="Delete Record"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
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
