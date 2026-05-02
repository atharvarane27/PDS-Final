import React, { useState, useEffect } from 'react';
import PredictionForm from '../components/PredictionForm';
import client from '../api/client';

const churnFields = [
  { name: 'recency', label: 'Recency (Days since last order)', type: 'number', min: '0' },
  { name: 'frequency', label: 'Frequency (Total unique orders)', type: 'number', min: '1' },
  { name: 'monetary', label: 'Monetary (Total sales value in $)', type: 'number', step: '0.01', min: '0' },
];

const ChurnAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [datasetAnalysis, setDatasetAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(true);
  const [analysisError, setAnalysisError] = useState(null);

  // Load dataset churn analysis on component mount
  useEffect(() => {
    const loadChurnAnalysis = async () => {
      try {
        setAnalysisLoading(true);
        const res = await client.get('/predict/churn-analysis');
        setDatasetAnalysis(res.data);
        setAnalysisError(null);
      } catch (err) {
        setAnalysisError(err.response?.data?.detail || err.message || 'Failed to load analysis');
        setDatasetAnalysis(null);
      } finally {
        setAnalysisLoading(false);
      }
    };
    
    loadChurnAnalysis();
  }, []);

  const handleSubmit = async (data) => {
    setLoading(true);
    setResult(null);
    setError(null);
    // Convert types
    const payload = {
      recency: parseInt(data.recency),
      frequency: parseInt(data.frequency),
      monetary: parseFloat(data.monetary)
    };
    try {
      const res = await client.post('/predict/churn', payload);
      setResult(res.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Prediction failed');
      setLoading(false);
    }
  };

  const getGaugeColor = (prob) => {
    if (prob < 30) return 'bg-green-500';
    if (prob < 60) return 'bg-yellow-400';
    return 'bg-red-500';
  };

  const getRiskLevelColor = (level) => {
    switch(level) {
      case 'Low': return 'text-green-600 bg-green-50';
      case 'Medium': return 'text-yellow-600 bg-yellow-50';
      case 'High': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Churn Analysis</h1>
        <p className="text-gray-500 mt-2">Predict customer churn probability and analyze overall churn risk.</p>
      </header>
      
      {/* Dataset Churn Analysis Overview */}
      {analysisLoading ? (
        <div className="text-center text-gray-500 mb-8">Loading dataset analysis...</div>
      ) : analysisError ? (
        <div className="mt-6 text-red-600 bg-red-50 border border-red-200 rounded-lg p-4 mb-8">{analysisError}</div>
      ) : datasetAnalysis ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card glass-card-red p-6 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">High Risk Customers</h3>
            <p className="text-3xl font-bold text-red-600">{datasetAnalysis.high_risk_percentage}%</p>
            <p className="text-xs text-gray-500 mt-1">{datasetAnalysis.high_risk_customers} of {datasetAnalysis.total_customers}</p>
          </div>
          
          <div className="glass-card glass-card-yellow p-6 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">Medium Risk Customers</h3>
            <p className="text-3xl font-bold text-yellow-600">{datasetAnalysis.medium_risk_percentage}%</p>
            <p className="text-xs text-gray-500 mt-1">{datasetAnalysis.medium_risk_customers} of {datasetAnalysis.total_customers}</p>
          </div>
          
          <div className="glass-card glass-card-green p-6 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">Low Risk Customers</h3>
            <p className="text-3xl font-bold text-green-600">{datasetAnalysis.low_risk_percentage}%</p>
            <p className="text-xs text-gray-500 mt-1">{datasetAnalysis.low_risk_customers} of {datasetAnalysis.total_customers}</p>
          </div>
          
          <div className="glass-card glass-card-blue p-6 rounded-lg">
            <h3 className="text-sm font-semibold text-gray-600 mb-2">Average Churn Probability</h3>
            <p className="text-3xl font-bold text-blue-600">{datasetAnalysis.average_churn_probability}%</p>
            <p className="text-xs text-gray-500 mt-1">Across all customers</p>
          </div>
        </div>
      ) : null}
      
      {/* Individual Prediction Form */}
      <div className="mb-8">
        <PredictionForm 
          title="Customer RFM Profile"
          description="Enter the customer's Recency, Frequency, and Monetary values to predict individual churn risk."
          fields={churnFields}
          onSubmit={handleSubmit}
          loading={loading}
          buttonText="Analyze Churn Risk"
          glowColor="purple"
        />
      </div>
      
      {error && (
        <div className="mt-6 text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">{error}</div>
      )}
      
      {result && (
        <div className="mt-8 glass-card glass-card-purple p-8 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h3 className="text-lg font-semibold text-gray-700 text-center mb-6">Individual Churn Risk Assessment</h3>
          
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Churn Probability</span>
              <span className="text-2xl font-bold text-gray-900">{result.churn_probability.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div 
                className={`h-4 rounded-full transition-all duration-1000 ${getGaugeColor(result.churn_probability)}`} 
                style={{ width: `${result.churn_probability}%` }}
              ></div>
            </div>
          </div>
          
          <div className="text-center">
            <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${getRiskLevelColor(result.risk_level)}`}>
              {result.risk_level} Risk
            </div>
            <p className="mt-4 text-gray-600">
              {result.churn_probability < 30 && '✓ Customer is likely to stay and remain loyal.'}
              {result.churn_probability >= 30 && result.churn_probability < 60 && '⚠ Customer needs retention attention.'}
              {result.churn_probability >= 60 && '✗ Customer is at high risk of churning - immediate action needed!'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChurnAnalysis;
