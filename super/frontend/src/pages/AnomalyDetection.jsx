import React, { useState } from 'react';
import PredictionForm from '../components/PredictionForm';
import client from '../api/client';

const anomalyFields = [
  { name: 'sales', label: 'Sales ($)', type: 'number', step: '0.01', min: '0' },
  { name: 'profit', label: 'Profit ($)', type: 'number', step: '0.01' },
  { name: 'discount', label: 'Discount (0.0 - 0.5)', type: 'number', step: '0.01', min: '0', max: '0.5' },
];

const AnomalyDetection = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (data) => {
    setLoading(true);
    setResult(null);
    setError(null);
    
    const payload = {
      sales: parseFloat(data.sales),
      profit: parseFloat(data.profit),
      discount: parseFloat(data.discount)
    };
    
    try {
      const res = await client.post('/predict/anomaly', payload);
      setResult(res.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Prediction failed');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Anomaly Detection</h1>
        <p className="text-gray-500 mt-2">Identify outlier transactions using Isolation Forest. Works with any value range (small to large).</p>
      </header>
      
      <PredictionForm 
        title="Transaction Metrics"
        description="Enter financial metrics to check for anomalies. Supports values from dollars to lakhs."
        fields={anomalyFields}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Detect Anomaly"
        glowColor="warning"
      />
      
      {error && (
        <div className="mt-6 text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">{error}</div>
      )}
      
      {result && (
        <div className={`mt-8 p-6 rounded-lg animate-in fade-in slide-in-from-bottom-4 duration-500 ${
          result.is_anomaly 
            ? 'glass-card glass-card-red bg-red-50 border border-red-200' 
            : 'glass-card glass-card-green bg-green-50 border border-green-200'
        }`}>
          <div className="text-center mb-6">
            <div className={`text-4xl font-bold mb-2 ${
              result.is_anomaly ? 'text-red-600' : 'text-green-600'
            }`}>
              {result.is_anomaly ? '⚠️ Anomaly Detected' : '✅ Normal Transaction'}
            </div>
            <p className={`text-lg font-semibold ${
              result.is_anomaly ? 'text-red-700' : 'text-green-700'
            }`}>
              {result.label}
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase">Sales</p>
              <p className="text-xl font-bold text-gray-900">${result.sales?.toLocaleString('en-US', {maximumFractionDigits: 2})}</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase">Profit</p>
              <p className={`text-xl font-bold ${result.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${result.profit?.toLocaleString('en-US', {maximumFractionDigits: 2})}
              </p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase">Discount</p>
              <p className="text-xl font-bold text-gray-900">{(result.discount * 100).toFixed(1)}%</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs font-semibold text-gray-500 uppercase">Margin</p>
              <p className={`text-xl font-bold ${result.profit_margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {result.profit_margin?.toFixed(2)}%
              </p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-white rounded-lg">
            <p className="text-sm text-gray-600">
              {result.is_anomaly 
                ? '🚨 This transaction deviates from normal patterns. Please review for potential pricing errors, unusual discounts, or data entry mistakes.'
                : '✓ This transaction follows normal patterns and is within expected ranges.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomalyDetection;
