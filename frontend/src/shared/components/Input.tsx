import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="mb-2">
      {label && <label className="block mb-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {label}
      </label>}
      <input
        className={`bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border rounded-xl px-4 py-2.5 w-full text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 hover:bg-white border-transparent ${error ? '!border-red-500 focus:ring-red-500/50' : 'border-slate-200 dark:border-slate-700/50'} shadow-sm ${className}`}
        {...props}
      />
      {error && <div className="text-red-500 text-xs mt-1.5 font-medium animate-in fade-in slide-in-from-top-1">{error}</div>}
    </div>
  );
}
