import React from 'react';

const KPICard = ({ title, value, subtitle, icon: Icon, colorClass = 'text-primary bg-primary/10' }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between h-full transition-shadow hover:shadow-md">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-sm font-medium text-textGray mb-1">{title}</h3>
          <p className="text-2xl font-bold text-textDark">{value}</p>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${colorClass}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {subtitle && <p className="text-xs text-textGray font-medium mt-auto">{subtitle}</p>}
    </div>
  );
};

export default KPICard;
