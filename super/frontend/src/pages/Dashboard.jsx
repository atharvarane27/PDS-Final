import React, { useEffect, useState } from 'react';
import KPICard from '../components/KPICard';
import { DollarSign, ShoppingCart, TrendingUp, AlertTriangle, Percent, Activity, Search, Bell } from 'lucide-react';
import MonthlyTrendLine from '../components/charts/MonthlyTrendLine';
import RFMScatterPlot from '../components/charts/RFMScatterPlot';
import client from '../api/client';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ kpis: null, charts: null, error: null });

  const fetchData = async () => {
    try {
      // Fetch KPIs
      const { data: kpis } = await client.get('/analytics/kpis');
      
      // Fetch chart data
      const [categoryData, regionData, monthlyData] = await Promise.all([
        client.get('/analytics/sales-by-category'),
        client.get('/analytics/sales-by-region'),
        client.get('/analytics/monthly-trend')
      ]);
      
      setData({ 
        kpis, 
        charts: {
          category: categoryData.data,
          region: regionData.data,
          monthly: monthlyData.data
        },
        error: null 
      });
    } catch (err) {
      // Fallback mock if backend is down
      const kpis = {
        total_sales: 124500.50,
        total_profit: 34500.20,
        total_orders: 1240,
        avg_discount: 0.15,
        profit_margin_pct: 27.7,
        anomaly_count: 4,
      };
      setData({ kpis, charts: null, error: null });
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);

  if (loading || !data.kpis) return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-primary"></div>
    </div>
  );


  return (
    <div className="space-y-8 flex flex-col h-full">
      {/* Header */}
      <header className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-xl font-bold text-textDark">Hello Administrator</h1>
          <p className="text-sm text-textGray mt-1">Manage your Superstore data</p>
        </div>
        <div className="flex items-center gap-6">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search here..." 
              className="bg-appBg border-none rounded-full pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-64"
            />
          </div>
          <div className="w-10 h-10 rounded-full bg-appBg flex items-center justify-center text-textDark">
            <Bell className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-3 bg-appBg rounded-full p-1 pr-4">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xs">
              A
            </div>
            <span className="text-sm font-semibold text-textDark">Admin</span>
          </div>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        
        {/* Left Column: Big Chart */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-1 min-h-[350px] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-textDark">Statistic</h3>
              <select className="text-sm border-none bg-appBg rounded-lg px-3 py-1 font-medium text-textDark focus:outline-none">
                <option>Monthly</option>
                <option>Weekly</option>
              </select>
            </div>
            <div className="flex-1 w-full h-full">
              <MonthlyTrendLine data={data.charts?.monthly || []} />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KPICard 
              title="Total Sales" 
              value={`$${data.kpis.total_sales.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} 
              icon={DollarSign} 
              colorClass="text-primary bg-primary/10" 
            />
            <KPICard 
              title="Total Profit" 
              value={`$${data.kpis.total_profit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`} 
              icon={TrendingUp} 
              colorClass="text-accentPurple bg-accentPurple/10"
            />
            <KPICard 
              title="Total Orders" 
              value={data.kpis.total_orders} 
              icon={ShoppingCart} 
              colorClass="text-accentOrange bg-accentOrange/10"
            />
          </div>
        </div>

        {/* Right Column: Card & Pie Chart */}
        <div className="flex flex-col gap-6">
          {/* My Card Section */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-textDark">Dashboard</h3>
              <span className="text-xl leading-none text-textGray">...</span>
            </div>
            
            <div className="bg-gradient-to-br from-primary to-secondary rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
              {/* Decorative circles */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-8 -translate-y-8"></div>
              <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full translate-x-4 translate-y-4"></div>
              
              <div className="flex justify-between items-center mb-8">
                <span className="text-sm opacity-80">Superstore Analytics</span>
                <span className="font-bold tracking-widest text-sm opacity-90">VISA</span>
              </div>
              <div className="mb-6">
                <p className="text-xs opacity-70 mb-1">Total Revenue</p>
                <h2 className="text-3xl font-bold">$ {(data.kpis.total_sales).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</h2>
              </div>
              <div className="flex justify-between text-xs opacity-80 font-mono tracking-widest">
                <span>1234</span>
                <span>5678</span>
                <span>9012</span>
                <span>3456</span>
              </div>
            </div>
          </div>

          {/* Activity/Pie Chart Section */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-1 flex flex-col min-h-[300px]">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-textDark">Segment Activity</h3>
              <span className="text-xl leading-none text-textGray">...</span>
            </div>
            <div className="flex-1 w-full h-full relative flex flex-col justify-center items-center">
               <div className="w-full h-full absolute inset-0">
                 <RFMScatterPlot data={data.charts?.region || []} />
               </div>
               {/* Center text for donut */}
               <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-3xl font-bold text-textDark">82%</span>
                 <span className="text-xs text-textGray mt-1">Retention</span>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
