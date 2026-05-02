import React from 'react';

const ResultBadge = ({ type, text, subtext }) => {
  const styles = {
    success: 'bg-primary/10 text-primary border-primary',
    warning: 'bg-warning/10 text-warning border-warning',
    info: 'bg-accent1/10 text-teal-700 border-accent1',
    error: 'bg-red-50 text-red-600 border-red-500'
  };

  return (
    <div className={`mt-6 p-4 rounded-lg border-[1.5px] ${styles[type]} flex flex-col items-center justify-center text-center animate-in fade-in slide-in-from-bottom-4 duration-500`}>
      <span className="text-xl font-bold">{text}</span>
      {subtext && <span className="text-sm mt-1 opacity-80">{subtext}</span>}
    </div>
  );
};

export default ResultBadge;
