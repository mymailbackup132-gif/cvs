import React from 'react';
import ErrorBoundary from './ErrorBoundary';
import type { ErrorBoundaryProps } from './ErrorBoundary';

interface PreviewErrorBoundaryProps extends Omit<ErrorBoundaryProps, 'fallback'> {
  previewType?: 'live' | 'mobile' | 'pdf' | 'docx';
  onPreviewError?: (error: Error, previewType: string) => void;
}

const PreviewErrorBoundary: React.FC<PreviewErrorBoundaryProps> = ({
  children,
  previewType = 'live',
  onPreviewError,
  ...props
}) => {
  const handleError = (error: Error, errorInfo: any, errorId: string) => {
    // Log preview-specific error
    console.error(`Preview Error in ${previewType} preview:`, {
      error: error.message,
      errorId,
      previewType,
      timestamp: new Date().toISOString()
    });

    if (onPreviewError) {
      onPreviewError(error, previewType);
    }

    // Call parent error handler if provided
    if (props.onError) {
      props.onError(error, errorInfo, errorId);
    }
  };

  const previewErrorFallback = (error: Error, errorInfo: any, retry: () => void) => {
    const isRenderingError = error.message.includes('render') || error.message.includes('component');
    const isTemplateError = error.message.includes('template') || error.message.includes('Template');
    const isDataError = error.message.includes('data') || error.message.includes('undefined');

    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 m-4 text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
          <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        </div>
        
        <h3 className="text-lg font-medium text-yellow-800 mb-2">
          Preview Temporarily Unavailable
        </h3>
        
        <p className="text-sm text-yellow-700 mb-4">
          {isTemplateError 
            ? 'There was an issue loading the resume template. The preview will be restored once the template loads properly.'
            : isDataError
            ? 'There was an issue processing your resume data. Please check your entries and the preview will update automatically.'
            : isRenderingError
            ? 'There was a rendering issue with the preview. This doesn\'t affect your data or the final output.'
            : `The ${previewType} preview encountered an error but your resume data is safe.`}
        </p>

        <div className="bg-yellow-100 rounded-md p-3 mb-4">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-800">
                <strong>Don't worry:</strong> Your resume data is preserved and you can still generate PDF/DOCX files. 
                The preview will automatically restore when the issue is resolved.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-center space-x-3">
          <button
            onClick={retry}
            className="bg-yellow-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition-colors"
          >
            Restore Preview
          </button>
          
          {previewType === 'live' && (
            <button
              onClick={() => {
                // Try to trigger a re-render by scrolling or resizing
                window.dispatchEvent(new Event('resize'));
                retry();
              }}
              className="bg-white text-yellow-700 px-4 py-2 rounded-md text-sm font-medium border border-yellow-300 hover:bg-yellow-50 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 transition-colors"
            >
              Refresh Layout
            </button>
          )}
        </div>

        {process.env.NODE_ENV === 'development' && (
          <details className="mt-4 text-left">
            <summary className="text-sm font-medium text-yellow-700 cursor-pointer">
              Debug Information
            </summary>
            <div className="mt-2 p-2 bg-yellow-100 rounded text-xs font-mono text-yellow-800">
              <div><strong>Preview Type:</strong> {previewType}</div>
              <div><strong>Error:</strong> {error.message}</div>
              {error.stack && (
                <div className="mt-1">
                  <strong>Stack:</strong>
                  <pre className="whitespace-pre-wrap text-xs">{error.stack.split('\n').slice(0, 5).join('\n')}</pre>
                </div>
              )}
            </div>
          </details>
        )}
      </div>
    );
  };

  return (
    <ErrorBoundary
      {...props}
      fallback={previewErrorFallback}
      onError={handleError}
      isolateFailures={true}
      maxRetries={3}
      resetOnPropsChange={true}
    >
      {children}
    </ErrorBoundary>
  );
};

export default PreviewErrorBoundary;