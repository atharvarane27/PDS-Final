import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import SalesPrediction from './pages/SalesPrediction';
import ProfitabilityCheck from './pages/ProfitabilityCheck';
import ChurnAnalysis from './pages/ChurnAnalysis';
import AnomalyDetection from './pages/AnomalyDetection';
import DataUpload from './pages/DataUpload';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-appBg flex items-center justify-center p-4 lg:p-8">
        <div className="flex w-full max-w-[1400px] h-[90vh] bg-surface rounded-[2rem] shadow-soft overflow-hidden">
          <Sidebar />
          
          <main className="flex-1 p-8 overflow-y-auto bg-surface relative">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/predict/sales" element={<SalesPrediction />} />
              <Route path="/predict/profit" element={<ProfitabilityCheck />} />
              <Route path="/predict/churn" element={<ChurnAnalysis />} />
              <Route path="/predict/anomaly" element={<AnomalyDetection />} />
              <Route path="/upload" element={<DataUpload />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
