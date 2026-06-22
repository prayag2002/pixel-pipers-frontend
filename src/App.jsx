import React, { useState, useEffect } from 'react';
import { useAuth, AuthProvider } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';
import LoginModal from './components/Auth/LoginModal';
import SettingsPanel from './components/Detection/SettingsPanel';
import ImageUploader from './components/Detection/ImageUploader';
import ResultCard from './components/Detection/ResultCard';
import ImageLightbox from './components/Detection/ImageLightbox';
import HistoryTable from './components/Dashboard/HistoryTable';
import { detectionService, correctionService } from './services/api';
import { saveRecord, getRecords, deleteRecord, clearAllRecords } from './services/db';
import { AlertTriangle, Play, Info, Lightbulb } from 'lucide-react';

const Dashboard = () => {
  const { isAuthenticated } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [settings, setSettings] = useState({
    confidence: 0.50,
    annotation: 'dots',
    color: '#dc2626',
    font_scale: 0.5,
    response_format: 'base64'
  });
  
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [processingTime, setProcessingTime] = useState(0);
  const [history, setHistory] = useState([]);
  const [pipeDetails, setPipeDetails] = useState(null);
  const [imageAnalysis, setImageAnalysis] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [showLightbox, setShowLightbox] = useState(false);
  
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
    }, 3500);
  };

  const handleFileChange = (file, dataUrl) => {
    setSelectedFile(file);
    setPreviewUrl(dataUrl);
    setResultData(null);
    setPipeDetails(null);
    setImageAnalysis(null);
    setRecommendation(null);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setResultData(null);
    setPipeDetails(null);
    setImageAnalysis(null);
    setRecommendation(null);
  };

  const handleReset = () => {
    setResultData(null);
    setPipeDetails(null);
    setImageAnalysis(null);
    setRecommendation(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      addToast('Please upload an image first.', 'error');
      return;
    }

    if (!isAuthenticated) {
      addToast('Please sign in to run detection.', 'error');
      setIsLoginOpen(true);
      return;
    }

    setLoading(true);
    setResultData(null);
    setPipeDetails(null);
    setImageAnalysis(null);
    setRecommendation(null);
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
        setPipeDetails(response.data.pipes || null);
        setImageAnalysis(response.data.image_analysis || null);
        setRecommendation(response.data.recommendation || null);
        addToast(`Detected ${response.data.count} pipes.`);

        // Save record to IndexedDB
        const record = {
          id: Math.random().toString(36).substring(2, 11),
          timestamp: new Date().toISOString(),
          filename: selectedFile.name,
          count: response.data.count,
          confidence: settings.confidence,
          annotation: settings.annotation,
          originalPreview: previewUrl,
          resultImage: response.data.image,
          responseFormat: response.data.format,
          processingTime: elapsed,
          pipes: response.data.pipes || null,
          imageAnalysis: response.data.image_analysis || null,
          recommendation: response.data.recommendation || null,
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

  const handleApplyRecommendation = async () => {
    if (!recommendation) return;
    setSettings(prev => ({ ...prev, confidence: recommendation.suggested_threshold }));
    // Re-run detection with new threshold after state updates
    setTimeout(() => {
      const btn = document.getElementById('btn-run-analysis');
      if (btn) btn.click();
    }, 100);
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
    setPipeDetails(record.pipes || null);
    setImageAnalysis(record.imageAnalysis || null);
    setRecommendation(record.recommendation || null);
    setSettings((prev) => ({
      ...prev,
      confidence: record.confidence,
      annotation: record.annotation
    }));
    addToast('Restored previous analysis.');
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

  const handleSubmitCorrections = async (correctionData) => {
    try {
      const response = await correctionService.submitCorrections(correctionData);
      if (response.success) {
        addToast(`Corrections saved (${correctionData.added_pipes.length} pipes added).`);
        setShowLightbox(false);
      } else {
        addToast(response.message || 'Failed to save corrections.', 'error');
      }
    } catch (error) {
      console.error('Correction submission error:', error);
      addToast('Error saving corrections.', 'error');
    }
  };

  return (
    <div className="app-container">
      <Navbar onOpenLogin={() => setIsLoginOpen(true)} />

      {/* Main Content */}
      <main style={{
        flex: 1,
        width: '100%',
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '20px 24px 48px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
      }}>
        {/* Auth Banner */}
        {!isAuthenticated && (
          <div className="card animate-fade-in" style={{
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--warning-light)',
            borderColor: '#fde68a',
            gap: '12px',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={16} color="var(--warning)" style={{ flexShrink: 0 }} />
              <div>
                <h4 style={{ fontWeight: 600, fontSize: '0.8125rem' }}>Authentication Required</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginTop: '1px' }}>
                  Sign in to run pipe detection. You can configure settings and upload images first.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsLoginOpen(true)}
              className="btn btn-secondary" 
              style={{ padding: '5px 12px', fontSize: '0.75rem', whiteSpace: 'nowrap', borderColor: '#fde68a' }}
            >
              Sign In
            </button>
          </div>
        )}

        {/* Dashboard Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '20px',
          alignItems: 'start',
        }} className="dashboard-grid">
          
          <style dangerouslySetInnerHTML={{__html: `
            @media (min-width: 900px) {
              .dashboard-grid {
                grid-template-columns: 340px 1fr !important;
              }
            }
          `}} />

          {/* Left Column: Settings + Run */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <SettingsPanel
              settings={settings}
              onChange={setSettings}
              recommendedThreshold={recommendation?.suggested_threshold}
            />
            
            <button 
              onClick={handleSubmit} 
              disabled={loading || !selectedFile}
              className={`btn btn-primary ${(!selectedFile || loading) ? 'btn-disabled' : ''}`}
              style={{
                padding: '12px',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
              id="btn-run-analysis"
            >
              <Play size={16} />
              {loading ? 'Processing...' : 'Run Detection'}
            </button>
          </div>

          {/* Right Column: Upload + Results */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Recommendation Banner */}
            {recommendation && recommendation.suggested_threshold !== settings.confidence && resultData && (
              <div className="recommendation-banner animate-fade-in">
                <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
                <div style={{ flex: 1 }}>
                  <strong>Threshold recommendation</strong>
                  <p style={{ marginTop: '2px', fontSize: '0.8125rem', lineHeight: 1.4 }}>
                    Based on the confidence distribution, we suggest trying{' '}
                    <strong>{recommendation.suggested_threshold.toFixed(2)}</strong> — 
                    this could detect <strong>{recommendation.suggested_count}</strong> pipes
                    instead of {resultData.count}.
                  </p>
                  <button
                    onClick={handleApplyRecommendation}
                    className="btn btn-primary"
                    style={{ padding: '5px 12px', fontSize: '0.75rem', marginTop: '8px' }}
                    id="btn-apply-recommendation"
                  >
                    Apply & Re-run
                  </button>
                </div>
              </div>
            )}

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '20px',
            }} className="upload-results-grid">
              <style dangerouslySetInnerHTML={{__html: `
                @media (min-width: 1100px) {
                  .upload-results-grid {
                    grid-template-columns: 1fr 1fr !important;
                  }
                }
              `}} />

              {/* Uploader */}
              <ImageUploader 
                selectedFile={selectedFile}
                previewUrl={previewUrl}
                onFileChange={handleFileChange}
                onClear={handleClear}
              />

              {/* Results */}
              <ResultCard 
                originalUrl={previewUrl}
                resultUrl={resultData?.image}
                count={resultData?.count}
                loading={loading}
                processingTime={processingTime}
                responseFormat={resultData?.format || settings.response_format}
                onReset={handleReset}
                pipes={pipeDetails}
                imageAnalysis={imageAnalysis}
                onOpenLightbox={() => setShowLightbox(true)}
              />
            </div>
          </div>
        </div>

        {/* History */}
        <div style={{ marginTop: '4px' }}>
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

      {/* Image Lightbox */}
      <ImageLightbox
        isOpen={showLightbox && resultData?.image}
        onClose={() => setShowLightbox(false)}
        imageUrl={resultData?.image}
        originalUrl={previewUrl}
        count={resultData?.count}
        responseFormat={resultData?.format || settings.response_format}
        filename={selectedFile?.name}
        boxes={pipeDetails}
        confidence={settings.confidence}
        onSubmitCorrections={handleSubmitCorrections}
      />

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div 
            key={toast.id} 
            className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}
          >
            <Info size={14} />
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
