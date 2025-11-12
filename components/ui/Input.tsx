import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  error?: string;
  helpText?: string;
}

const Input: React.FC<InputProps> = ({ label, id, error, helpText, className = '', ...props }) => {
  // Determine appropriate input mode and keyboard type for mobile
  const getInputMode = (): string => {
    switch (props.type) {
      case 'email':
        return 'email';
      case 'tel':
        return 'tel';
      case 'url':
        return 'url';
      case 'number':
        return 'numeric';
      default:
        return 'text';
    }
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-base font-medium text-neutral-700 mb-2 sm:text-sm sm:mb-1">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <input
        id={id}
        inputMode={getInputMode() as any}
        // @ts-ignore - React doesn't have types for these mobile-specific attributes
        enterKeyHint="next"
        autoCapitalize={props.type === 'email' || props.type === 'url' ? 'none' : 'sentences'}
        autoCorrect={props.type === 'email' || props.type === 'url' ? 'off' : 'on'}
        spellCheck={props.type === 'email' || props.type === 'url' || props.type === 'tel' ? false : true}
        className={`
          block w-full px-4 py-4 text-base bg-white border rounded-lg shadow-sm 
          placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-offset-0 
          transition-colors touch-manipulation
          sm:px-3 sm:py-2 sm:text-sm sm:rounded-md
          ${error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
            : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500'
          }
        `}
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

export default Input;