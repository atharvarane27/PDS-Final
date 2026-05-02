import React, { useState } from 'react';
import PredictionForm from '../components/PredictionForm';
import ResultBadge from '../components/ResultBadge';
import client from '../api/client';

const salesFields = [
  { name: 'discount', label: 'Discount (0.0 - 0.5)', type: 'number', step: '0.01', min: '0', max: '0.5' },
  { name: 'quantity', label: 'Quantity (1 - 50)', type: 'number', min: '1', max: '50' },
  { name: 'month', label: 'Month (1-12)', type: 'number', min: '1', max: '12' },
  { name: 'quarter', label: 'Quarter (1-4)', type: 'number', min: '1', max: '4' },
];

const SalesPrediction = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (data) => {
    setLoading(true);
    setResult(null);
    setError(null);
    // Convert types
    const payload = {
      discount: parseFloat(data.discount),
      quantity: parseInt(data.quantity),
      month: parseInt(data.month),
      quarter: parseInt(data.quarter)
    };
    try {
      const res = await client.post('/predict/sales', payload);
      setResult({ predicted_sales: res.data.predicted_sales });
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Prediction failed');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Sales Forecast</h1>
        <p className="text-gray-500 mt-2">Predict transaction revenue using the XGBoost model.</p>
      </header>
      <PredictionForm 
        title="Transaction Details"
        description="Enter the attributes of the transaction to predict expected sales."
        fields={salesFields}
        onSubmit={handleSubmit}
        loading={loading}
        buttonText="Predict Sales"
        glowColor="primary"
      />
      {error && (
        <div className="mt-6 text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">{error}</div>
      )}
      {result && (
        <ResultBadge 
          type="info"
          text={`Predicted Sales: $${result.predicted_sales.toFixed(2)}`}
        />
      )}
    </div>
  );
};

export default SalesPrediction;
