import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  id: string;
  error?: string;
  helpText?: string;
  characterCount?: boolean;
  maxLength?: number;
}

const Textarea: React.FC<TextareaProps> = ({ 
  label, 
  id, 
  error, 
  helpText, 
  characterCount = false, 
  maxLength,
  className = '',
  value,
  ...props 
}) => {
  const currentLength = value ? value.toString().length : 0;

  return (
    <div className={className}>
      <div className="flex justify-between items-center mb-2 sm:mb-1">
        <label htmlFor={id} className="block text-base font-medium text-neutral-700 sm:text-sm">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        
        {characterCount && (
          <span className="text-sm text-neutral-500">
            {currentLength}{maxLength && `/${maxLength}`}
          </span>
        )}
      </div>
      
      <textarea
        id={id}
        rows={4}
        maxLength={maxLength}
        className={`
          block w-full px-4 py-4 text-base bg-white border rounded-lg shadow-sm
          placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-offset-0
          transition-colors touch-manipulation resize-none
          sm:px-3 sm:py-2 sm:text-sm sm:rounded-md
          ${error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
            : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500'
          }
        `}
        value={value}
        {...props}
      />
      
      {error && (
        <div className="mt-1 flex items-start space-x-1">
          <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
      
      {helpText && !error && (
        <p className="mt-1 text-sm text-neutral-500">{helpText}</p>
      )}
    </div>
  );
};

export default Textarea;