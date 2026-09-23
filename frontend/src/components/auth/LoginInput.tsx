import React from 'react';
import { LucideIcon } from 'lucide-react';

interface LoginInputProps {
  id: string;
  label: string;
  type?: 'text' | 'password';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  autoComplete?: string;
  icon: LucideIcon;
  disabled?: boolean;
}

export const LoginInput: React.FC<LoginInputProps> = ({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  icon: Icon,
  disabled = false,
}) => {
  return (
    <p className="m-0 space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5"
      >
        {label}
      </label>
      <span className="relative block rounded-md">
        <span
          className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400"
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </span>
        <input
          id={id}
          name={id}
          type={type}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          aria-required={required ? 'true' : undefined}
          className="block w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-slate-50/50 disabled:opacity-50 transition-colors"
        />
      </span>
    </p>
  );
};
