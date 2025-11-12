import React from 'react';
import ErrorBoundary from './ErrorBoundary';
import type { ErrorBoundaryProps } from './ErrorBoundary';

interface FormErrorBoundaryProps extends Omit<ErrorBoundaryProps, 'fallback'> {
  formName?: string;
  onFormError?: (error: Error, formName: string) => void;
}

const FormErrorBoundary: React.FC<FormErrorBoundaryProps> = ({
  children,
  formName = 'form',
  onFormError,
  ...props
}) => {
  const handleError = (error: Error, errorInfo: any, errorId: string) => {
    // Log form-specific error
    console.error(`Form Error in ${formName}:`, {
      error: error.message,
      errorId,
      formName,
      timestamp: new Date().toISOString()
    });

    if (onFormError) {
      onFormError(error, formName);
    }

    // Call parent error handler if provided
    if (props.onError) {
      props.onError(error, errorInfo, errorId);
    }
  };

  const formErrorFallback = (error: Error, errorInfo: any, retry: () => void) => {
    const isValidationError = error.message.includes('validation') || error.message.includes('required');
    const isInputError = error.message.includes('input') || error.message.includes('field');

    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 m-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-sm font-medium text-red-800">
              {isValidationError ? 'Form Validation Error' : 
               isInputError ? 'Input Processing Error' : 
               `Error in ${formName}`}
            </h3>
            <div className="mt-2 text-sm text-red-700">
              <p>
                {isValidationError 
                  ? 'There was an issue validating your input. Please check your entries and try again.'
                  : isInputError
                  ? 'There was an issue processing your input. Please refresh and try entering the information again.'
                  : 'An error occurred while processing this form. Your data has been preserved.'}
              </p>
            </div>
            <div className="mt-4">
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={retry}
                  className="bg-red-100 px-3 py-2 rounded-md text-sm font-medium text-red-800 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="bg-white px-3 py-2 rounded-md text-sm font-medium text-red-800 border border-red-300 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <ErrorBoundary
      {...props}
      fallback={formErrorFallback}
      onError={handleError}
      isolateFailures={true}
      maxRetries={2}
      resetOnPropsChange={true}
    >
      {children}
    </ErrorBoundary>
  );
};

export default FormErrorBoundary;