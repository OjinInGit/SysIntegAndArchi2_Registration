import { useState } from 'react';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  autoComplete?: string;
  error?: string;
  required?: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
}

export function PasswordInput({
  id,
  label,
  value,
  placeholder,
  autoComplete = 'new-password',
  error,
  required = true,
  onChange,
  onBlur,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[#0B2559] flex items-center gap-1"
      >
        <span>{label}</span>
        {required && (
          <span className="text-[#1D4ED8]" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full h-11 rounded-lg border bg-white pl-3.5 pr-20 text-sm text-[#0B1F44] placeholder:text-[#64748B] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
            error
              ? 'border-[#DC2626] focus-visible:border-[#DC2626] focus-visible:ring-[#DC2626]/30'
              : 'border-[#CBD5E1] hover:border-[#60A5FA] focus-visible:border-[#1D4ED8]'
          }`}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15]"
        >
          {visible ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>Hide</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>Show</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[#B91C1C] flex items-start gap-1.5 mt-0.5"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
