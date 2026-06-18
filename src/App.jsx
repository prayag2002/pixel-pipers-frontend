import React, { useState, useEffect } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import ParticleBackground from './components/Layout/ParticleBackground';
import Navbar from './components/Layout/Navbar';
import LoginModal from './components/Auth/LoginModal';
import SettingsPanel from './components/Detection/SettingsPanel';
import ImageUploader from './components/Detection/ImageUploader';
import ResultCard from './components/Detection/ResultCard';
import HistoryTable from './components/Dashboard/HistoryTable';
import { detectionService } from './services/api';
import { saveRecord, getRecords, deleteRecord, clearAllRecords } from './services/db';
import { ShieldAlert, Play, Info } from 'lucide-react';

const Dashboard = () => {
  const { isAuthenticated } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [settings, setSettings] = useState({
    confidence: 0.60,
    annotation: 'dots',
    color: '#ff3333',
    font_scale: 0.5,
    response_format: 'base64'
  });
  
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [processingTime, setProcessingTime] = useState(0);
  const [history, setHistory] = useState([]);
  
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Load history from IndexedDB
  const loadHistoryData = async () => {
    try {
      const records = await getRecords();
      setHistory(records);
    } catch (e) {
      console.error('Failed to load history:', e);
    }
  };

  useEffect(() => {
    loadHistoryData();
  }, []);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleFileChange = (file, dataUrl) => {
    setSelectedFile(file);
    setPreviewUrl(dataUrl);
    setResultData(null); // Clear previous results
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResultData(null);
  };

  const handleReset = () => {
    setResultData(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      addToast('Please upload an image first.', 'error');
      return;
    }

    if (!isAuthenticated) {
      addToast('Please login to execute detection.', 'error');
      setIsLoginOpen(true);
      return;
    }

    setLoading(true);
    setResultData(null);
    const startTime = Date.now();

    const formData = new FormData();
    formData.append('uploadImage', selectedFile);
    formData.append('confidence', settings.confidence);
    formData.append('annotation', settings.annotation);
    formData.append('color', settings.color);
    formData.append('font_scale', settings.font_scale);
    formData.append('response_format', settings.response_format);

    try {
      const response = await detectionService.detect(formData);
      const endTime = Date.now();
      const elapsed = endTime - startTime;
      
      if (response.success && response.data) {
        setResultData(response.data);
        setProcessingTime(elapsed);
        addToast(`Successfully counted ${response.data.count} pipes!`);

        // Save record to IndexedDB
        const record = {
          id: Math.random().toString(36).substring(2, 11),
          timestamp: new Date().toISOString(),
          filename: selectedFile.name,
          count: response.data.count,
          confidence: settings.confidence,
          annotation: settings.annotation,
          originalPreview: previewUrl, // Cache full base64 preview
          resultImage: response.data.image, // Cache full response image
          responseFormat: response.data.format,
          processingTime: elapsed
        };
        await saveRecord(record);
        loadHistoryData();
      } else {
        addToast(response.message || 'Detection failed', 'error');
      }
    } catch (error) {
      console.error('Detection request error:', error);
      const message = error.response?.data?.message || 'Error communicating with detection server';
      addToast(message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreRecord = (record) => {
    setPreviewUrl(record.originalPreview);
    setSelectedFile({ name: record.filename });
    setResultData({
      count: record.count,
      image: record.resultImage,
      format: record.responseFormat
    });
    setProcessingTime(record.processingTime);
    setSettings((prev) => ({
      ...prev,
      confidence: record.confidence,
      annotation: record.annotation
    }));
    addToast('Restored historical analysis results.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteRecord = async (id) => {
    try {
      await deleteRecord(id);
      loadHistoryData();
      addToast('Record deleted.');
    } catch (e) {
      addToast('Failed to delete record.', 'error');
    }
  };

  const handleClearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      try {
        await clearAllRecords();
        loadHistoryData();
        addToast('History cleared.');
      } catch (e) {
        addToast('Failed to clear history.', 'error');
      }
    }
  };

  return (
    <div className="app-container">
      <ParticleBackground />
      <div className="glow-bg" />
      
      <Navbar onOpenLogin={() => setIsLoginOpen(true)} />

      {/* Main Content Area */}
      <main style={{
        flex: 1,
        width: '100%',
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 24px 48px 24px',
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        {/* Banner Alert if not logged in */}
        {!isAuthenticated && (
          <div className="glass-panel animate-fade-in" style={{
            padding: '16px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'rgba(245, 158, 11, 0.05)',
            borderColor: 'rgba(245, 158, 11, 0.15)',
            borderRadius: 'var(--radius-md)',
            color: '#fef3c7',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldAlert size={20} color="var(--warning)" style={{ flexShrink: 0 }} />
              <div>
                <h4 style={{ fontWeight: 600, fontSize: '0.9rem' }}>Authentication Required</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '2px' }}>
                  Please login to run AI predictions. You can explore settings and upload files in preview mode.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsLoginOpen(true)}
              className="btn btn-secondary" 
              style={{ borderColor: 'rgba(245, 158, 11, 0.3)', padding: '6px 12px', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
            >
              Sign In
            </button>
          </div>
        )}

        {/* Dashboard Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '24px',
          alignItems: 'start'
        }} className="dashboard-grid">
          
          {/* Custom style adjustment for desktop column display */}
          <style dangerouslySetInnerHTML={{__html: `
            @media (min-width: 900px) {
              .dashboard-grid {
                grid-template-columns: 380px 1fr !important;
              }
            }
          `}} />

          {/* Left Column: Settings Panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <SettingsPanel settings={settings} onChange={setSettings} />
            
            <button 
              onClick={handleSubmit} 
              disabled={loading || !selectedFile}
              className={`btn btn-primary ${(!selectedFile || loading) ? 'btn-disabled' : ''}`}
              style={{
                padding: '14px',
                fontSize: '1rem',
                boxShadow: (selectedFile && !loading) ? '0 10px 20px rgba(99, 102, 241, 0.3)' : 'none'
              }}
            >
              <Play size={18} />
              {loading ? 'Processing inference...' : 'Run Analysis'}
            </button>
          </div>

          {/* Right Column: Upload Area & Result View */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '24px'
            }} className="upload-results-grid">
              <style dangerouslySetInnerHTML={{__html: `
                @media (min-width: 1200px) {
                  .upload-results-grid {
                    grid-template-columns: 1fr 1fr !important;
                  }
                }
              `}} />

              {/* Uploader Card */}
              <ImageUploader 
                selectedFile={selectedFile}
                previewUrl={previewUrl}
                onFileChange={handleFileChange}
                onClear={handleClear}
              />

              {/* Inference Output Card */}
              <ResultCard 
                originalUrl={previewUrl}
                resultUrl={resultData?.image}
                count={resultData?.count}
                loading={loading}
                processingTime={processingTime}
                responseFormat={resultData?.format || settings.response_format}
                onReset={handleReset}
              />
            </div>
          </div>
        </div>

        {/* History Table */}
        <div style={{ marginTop: '12px' }}>
          <HistoryTable 
            history={history}
            onSelect={handleRestoreRecord}
            onDelete={handleDeleteRecord}
            onClear={handleClearHistory}
          />
        </div>
      </main>

      {/* Login Modal */}
      <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

      {/* Floating Toast Notification Stack */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}
          >
            <Info size={16} />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
};

export default App;
