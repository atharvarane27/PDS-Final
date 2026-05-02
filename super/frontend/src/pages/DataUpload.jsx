import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle } from 'lucide-react';
import { uploadFile } from '../api/client';

const DataUpload = () => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setSuccess(false);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError(null);
    
    try {
      await uploadFile(file);
      setUploading(false);
      setSuccess(true);
      // Signal data update to Dashboard
      localStorage.setItem('dataUpdated', Date.now().toString());
    } catch (err) {
      setUploading(false);
      setError(err.response?.data?.detail || err.message || 'Upload failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-full">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-textDark">Upload Dataset</h1>
        <p className="text-textGray mt-2">Upload a new CSV or Excel file to update the ML models and dashboard insights.</p>
      </header>

      <div className="flex-1 bg-white rounded-2xl p-8 shadow-soft border border-gray-100 flex flex-col items-center justify-center">
        
        <div 
          className="w-full max-w-lg border-2 border-dashed border-gray-300 rounded-2xl p-12 flex flex-col items-center justify-center text-center transition-colors hover:border-primary hover:bg-appBg/50 relative group cursor-pointer"
          onClick={() => document.getElementById('file-upload').click()}
        >
          <input 
            id="file-upload" 
            type="file" 
            className="hidden" 
            accept=".csv, .xlsx" 
            onChange={handleFileChange}
          />
          
          {!file ? (
            <>
              <div className="w-16 h-16 bg-appBg rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-textDark mb-1">Click or drag file to this area to upload</h3>
              <p className="text-sm text-textGray">Support for CSV and Excel files.</p>
            </>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-textDark mb-1">{file.name}</h3>
              <p className="text-sm text-textGray">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              
              <button 
                onClick={(e) => { e.stopPropagation(); setFile(null); setSuccess(false); }}
                className="mt-4 text-sm text-red-500 hover:text-red-700"
              >
                Remove file
              </button>
            </div>
          )}
        </div>

        {file && !success && (
          <button 
            onClick={handleUpload}
            disabled={uploading}
            className={`mt-8 px-8 py-3 bg-primary text-white font-semibold rounded-xl transition-all shadow-[0_4px_12px_rgba(31,116,255,0.4)] ${uploading ? 'opacity-70 cursor-not-allowed' : 'hover:bg-primary/90'}`}
          >
            {uploading ? 'Uploading...' : 'Process Dataset'}
          </button>
        )}

        {success && (
          <div className="mt-8 flex items-center gap-3 text-emerald-600 bg-emerald-50 px-6 py-4 rounded-xl border border-emerald-100 animate-in fade-in slide-in-from-bottom-4">
            <CheckCircle className="w-6 h-6" />
            <div>
              <p className="font-semibold">Upload Successful!</p>
              <p className="text-sm opacity-90">The dataset has been processed and models are updated.</p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-8 flex items-center gap-3 text-red-600 bg-red-50 px-6 py-4 rounded-xl border border-red-100">
            <div>
              <p className="font-semibold">Upload Failed</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default DataUpload;
