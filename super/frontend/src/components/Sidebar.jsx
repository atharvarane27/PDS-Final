import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, DollarSign, UserX, AlertTriangle, Settings, UploadCloud } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/predict/sales', label: 'Sales Forecast', icon: TrendingUp },
  { path: '/predict/profit', label: 'Profitability Check', icon: DollarSign },
  { path: '/predict/churn', label: 'Churn Analysis', icon: UserX },
  { path: '/predict/anomaly', label: 'Anomaly Detection', icon: AlertTriangle },
  { path: '/upload', label: 'Upload Data', icon: UploadCloud },
];

const Sidebar = () => {
  return (
    <aside className="w-64 bg-sidebar text-white flex flex-col p-6 rounded-l-[2rem]">
      <div className="mb-10 flex items-center gap-3">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-lg">
          S
        </div>
        <h1 className="text-xl font-bold tracking-wide">
          Superstore
        </h1>
      </div>
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 font-medium ${
                isActive
                  ? 'bg-sidebarActive text-white shadow-[0_4px_12px_rgba(31,116,255,0.4)]'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto">
        <NavLink
            to="/settings"
            className="flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 font-medium text-gray-400 hover:bg-white/5 hover:text-white"
        >
          <Settings className="w-5 h-5" />
          Settings
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
