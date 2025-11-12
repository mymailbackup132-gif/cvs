import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  errorId: string;
  retryCount: number;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, errorInfo: ErrorInfo, retry: () => void) => ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo, errorId: string) => void;
  isolateFailures?: boolean;
  maxRetries?: number;
  resetOnPropsChange?: boolean;
  resetKeys?: Array<string | number>;
}

interface ErrorRecoveryOptions {
  retry: () => void;
  reset: () => void;
  reportError: (error: Error, context: string) => void;
  fallbackMode: () => void;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private resetTimeoutId: number | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorId: '',
      retryCount: 0
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return {
      hasError: true,
      error,
      errorId
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { onError } = this.props;
    const { errorId } = this.state;

    // Log error details
    this.logError(error, errorInfo, errorId);

    // Call custom error handler if provided
    if (onError) {
      onError(error, errorInfo, errorId);
    }

    this.setState({ errorInfo });
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    const { resetOnPropsChange, resetKeys } = this.props;
    const { hasError } = this.state;

    if (hasError && prevProps.children !== this.props.children) {
      if (resetOnPropsChange) {
        this.resetErrorBoundary();
      }
    }

    if (hasError && resetKeys) {
      const prevResetKeys = prevProps.resetKeys || [];
      const hasResetKeyChanged = resetKeys.some(
        (resetKey, idx) => prevResetKeys[idx] !== resetKey
      );
      if (hasResetKeyChanged) {
        this.resetErrorBoundary();
      }
    }
  }

  componentWillUnmount() {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }
  }

  private logError = (error: Error, errorInfo: ErrorInfo, errorId: string) => {
    const errorReport = {
      errorId,
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      retryCount: this.state.retryCount
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 Error Boundary Caught Error [${errorId}]`);
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Full Report:', errorReport);
      console.groupEnd();
    }

    // Store error in localStorage for debugging
    try {
      const existingErrors = JSON.parse(localStorage.getItem('cvscriptly_errors') || '[]');
      existingErrors.push(errorReport);
      // Keep only last 10 errors
      const recentErrors = existingErrors.slice(-10);
      localStorage.setItem('cvscriptly_errors', JSON.stringify(recentErrors));
    } catch (storageError) {
      console.warn('Failed to store error in localStorage:', storageError);
    }
  };

  private resetErrorBoundary = () => {
    if (this.resetTimeoutId) {
      clearTimeout(this.resetTimeoutId);
    }

    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      errorId: '',
      retryCount: 0
    });
  };

  private retryWithBackoff = () => {
    const { maxRetries = 3 } = this.props;
    const { retryCount } = this.state;

    if (retryCount >= maxRetries) {
      return;
    }

    const backoffDelay = Math.min(1000 * Math.pow(2, retryCount), 10000); // Max 10 seconds

    this.setState({ retryCount: retryCount + 1 });

    this.resetTimeoutId = window.setTimeout(() => {
      this.resetErrorBoundary();
    }, backoffDelay);
  };

  private reportError = (error: Error, context: string) => {
    // In a real application, this would send to an error reporting service
    console.warn(`Error reported from ${context}:`, error);
  };

  private fallbackMode = () => {
    // Reset to a safe state
    this.resetErrorBoundary();
  };

  render() {
    const { hasError, error, errorInfo } = this.state;
    const { children, fallback, maxRetries = 3 } = this.props;

    if (hasError && error) {
      const recoveryOptions: ErrorRecoveryOptions = {
        retry: this.retryWithBackoff,
        reset: this.resetErrorBoundary,
        reportError: this.reportError,
        fallbackMode: this.fallbackMode
      };

      if (fallback) {
        return fallback(error, errorInfo!, recoveryOptions.retry);
      }

      return (
        <DefaultErrorFallback
          error={error}
          errorInfo={errorInfo}
          recoveryOptions={recoveryOptions}
          retryCount={this.state.retryCount}
          maxRetries={maxRetries}
        />
      );
    }

    return children;
  }
}

interface DefaultErrorFallbackProps {
  error: Error;
  errorInfo?: ErrorInfo;
  recoveryOptions: ErrorRecoveryOptions;
  retryCount: number;
  maxRetries: number;
}

const DefaultErrorFallback: React.FC<DefaultErrorFallbackProps> = ({
  error,
  errorInfo,
  recoveryOptions,
  retryCount,
  maxRetries
}) => {
  const canRetry = retryCount < maxRetries;

  const getErrorMessage = (error: Error): string => {
    if (error.message.includes('jsPDF')) {
      return 'PDF generation failed. This might be due to a network issue or browser compatibility problem.';
    }
    if (error.message.includes('docx')) {
      return 'Document generation failed. Please check your internet connection and try again.';
    }
    if (error.message.includes('Template')) {
      return 'Template loading failed. The resume template could not be applied properly.';
    }
    if (error.message.includes('network') || error.message.includes('fetch')) {
      return 'Network connection issue. Please check your internet connection and try again.';
    }
    return 'An unexpected error occurred while processing your resume.';
  };

  const getRecoverySteps = (error: Error): string[] => {
    if (error.message.includes('jsPDF') || error.message.includes('docx')) {
      return [
        'Check your internet connection',
        'Disable any ad-blockers temporarily',
        'Try refreshing the page',
        'Use a different browser if the issue persists'
      ];
    }
    if (error.message.includes('Template')) {
      return [
        'Try selecting a different template',
        'Refresh the page to reload templates',
        'Clear your browser cache and try again'
      ];
    }
    return [
      'Refresh the page',
      'Check your internet connection',
      'Try again in a few moments',
      'Contact support if the issue persists'
    ];
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center mb-4">
          <div className="flex-shrink-0">
            <svg className="h-8 w-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-medium text-gray-900">
              Something went wrong
            </h3>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-3">
            {getErrorMessage(error)}
          </p>

          <div className="bg-gray-50 rounded-md p-3 mb-4">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Try these steps:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              {getRecoverySteps(error).map((step, index) => (
                <li key={index} className="flex items-start">
                  <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium mr-2 mt-0.5">
                    {index + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </div>

          {process.env.NODE_ENV === 'development' && (
            <details className="mb-4">
              <summary className="text-sm font-medium text-gray-700 cursor-pointer hover:text-gray-900">
                Technical Details (Development)
              </summary>
              <div className="mt-2 p-3 bg-gray-100 rounded text-xs font-mono text-gray-800 overflow-auto max-h-32">
                <div className="mb-2">
                  <strong>Error:</strong> {error.message}
                </div>
                {error.stack && (
                  <div>
                    <strong>Stack:</strong>
                    <pre className="whitespace-pre-wrap">{error.stack}</pre>
                  </div>
                )}
              </div>
            </details>
          )}
        </div>

        <div className="flex space-x-3">
          {canRetry && (
            <button
              onClick={recoveryOptions.retry}
              className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              {retryCount > 0 ? `Retry (${retryCount}/${maxRetries})` : 'Try Again'}
            </button>
          )}
          
          <button
            onClick={recoveryOptions.reset}
            className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            Reset
          </button>
          
          <button
            onClick={() => window.location.reload()}
            className="flex-1 bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
          >
            Refresh Page
          </button>
        </div>

        {!canRetry && retryCount >= maxRetries && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-sm text-yellow-800">
              Maximum retry attempts reached. Please refresh the page or contact support if the issue persists.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ErrorBoundary;
export type { ErrorBoundaryProps, ErrorRecoveryOptions };