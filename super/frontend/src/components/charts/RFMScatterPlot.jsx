import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const RFMScatterPlot = ({ data = [] }) => {
  // Transform backend data to chart format
  const chartData = data.length > 0 ? data.map(item => ({
    name: item.segment || 'Unknown',
    value: item.count || 0
  })) : [
    { name: 'No Data', value: 1 }
  ];

  const COLORS = ['#A65EFA', '#1F74FF', '#22c55e', '#f59e0b'];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          startAngle={90}
          endAngle={-270}
          dataKey="value"
          stroke="none"
          cornerRadius={10}
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} />
        <Legend verticalAlign="bottom" height={36} />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default RFMScatterPlot;
