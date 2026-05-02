import React from 'react';

const PredictionForm = ({ title, description, fields, onSubmit, loading, buttonText, glowColor = 'primary' }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    onSubmit(data);
  };

  const buttonColors = {
    primary: 'bg-primary hover:bg-primary/90 text-white shadow-glass-hover-primary',
    accent1: 'bg-accent1 hover:bg-accent1/90 text-gray-900 shadow-glass-hover-accent1',
    warning: 'bg-warning hover:bg-warning/90 text-white shadow-glass-hover-warning',
    purple: 'bg-accent2 hover:bg-accent2/90 text-white shadow-glass-hover-accent2',
  };

  return (
    <div className={`glass-card glass-card-${glowColor} max-w-2xl mx-auto p-8`}>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
        <p className="text-gray-500 mt-1">{description}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {fields.map((field) => (
            <div key={field.name} className={field.fullWidth ? 'md:col-span-2' : ''}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {field.label}
              </label>
              {field.type === 'select' ? (
                <select
                  name={field.name}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent1 focus:border-transparent outline-none transition-all"
                >
                  <option value="">Select...</option>
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type || 'text'}
                  name={field.name}
                  step={field.step}
                  min={field.min}
                  max={field.max}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent1 focus:border-transparent outline-none transition-all"
                />
              )}
            </div>
          ))}
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${buttonColors[glowColor]} ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
          >
            {loading ? 'Processing...' : buttonText}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PredictionForm;
