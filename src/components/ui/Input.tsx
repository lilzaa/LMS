import { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: ReactNode;
  hint?: string;
}

export function Input({ label, error, icon, hint, className = '', ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-semibold text-ink-700 mb-1.5">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">{icon}</div>
        )}
        <input
          className={`w-full px-4 py-3 ${icon ? 'pl-11' : ''} bg-ink-50 border border-ink-200 rounded-xl text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 transition-all ${error ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-500/10' : ''} ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1.5 text-sm text-rose-500 font-medium">{error}</p>}
      {hint && !error && <p className="mt-1.5 text-sm text-ink-400">{hint}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-semibold text-ink-700 mb-1.5">{label}</label>}
      <textarea
        className={`w-full px-4 py-3 bg-ink-50 border border-ink-200 rounded-xl text-ink-900 placeholder:text-ink-400 focus:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 transition-all resize-none ${className}`}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm text-rose-500 font-medium">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({ label, error, className = '', children, ...props }: SelectProps) {
  return (
    <div className="w-full">
      {label && <label className="block text-sm font-semibold text-ink-700 mb-1.5">{label}</label>}
      <select
        className={`w-full px-4 py-3 bg-ink-50 border border-ink-200 rounded-xl text-ink-900 focus:outline-none focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 transition-all ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1.5 text-sm text-rose-500 font-medium">{error}</p>}
    </div>
  );
}
