interface ErrorReport {
  errorId: string;
  message: string;
  stack?: string;
  componentStack?: string;
  timestamp: string;
  userAgent: string;
  url: string;
  userId?: string;
  sessionId: string;
  context: ErrorContext;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: ErrorCategory;
  retryCount?: number;
  resolved?: boolean;
}

interface ErrorContext {
  component?: string;
  action?: string;
  formData?: any;
  resumeDataSize?: number;
  templateId?: string;
  browserInfo: BrowserInfo;
  performanceMetrics?: PerformanceMetrics;
}

interface BrowserInfo {
  userAgent: string;
  language: string;
  platform: string;
  cookieEnabled: boolean;
  onLine: boolean;
  screenResolution: string;
  viewportSize: string;
}

interface PerformanceMetrics {
  memoryUsage?: number;
  loadTime?: number;
  renderTime?: number;
}

type ErrorCategory = 
  | 'form_validation'
  | 'preview_rendering'
  | 'pdf_generation'
  | 'docx_generation'
  | 'template_loading'
  | 'network_error'
  | 'library_loading'
  | 'data_persistence'
  | 'ai_service'
  | 'unknown';

class ErrorReportingService {
  private sessionId: string;
  private errorQueue: ErrorReport[] = [];
  private maxQueueSize = 50;
  private isOnline = navigator.onLine;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.setupNetworkListeners();
    this.setupUnhandledErrorListeners();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.flushErrorQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  private setupUnhandledErrorListeners(): void {
    // Catch unhandled JavaScript errors
    window.addEventListener('error', (event) => {
      this.reportError(
        new Error(event.message),
        {
          component: 'global',
          action: 'unhandled_error',
          browserInfo: this.getBrowserInfo()
        },
        'high',
        'unknown'
      );
    });

    // Catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.reportError(
        new Error(event.reason?.message || 'Unhandled promise rejection'),
        {
          component: 'global',
          action: 'unhandled_promise_rejection',
          browserInfo: this.getBrowserInfo()
        },
        'high',
        'unknown'
      );
    });
  }

  private getBrowserInfo(): BrowserInfo {
    return {
      userAgent: navigator.userAgent,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      screenResolution: `${screen.width}x${screen.height}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`
    };
  }

  private getPerformanceMetrics(): PerformanceMetrics {
    const metrics: PerformanceMetrics = {};

    // Memory usage (if available)
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      metrics.memoryUsage = memory.usedJSHeapSize;
    }

    // Navigation timing
    if (performance.timing) {
      metrics.loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
    }

    return metrics;
  }

  private categorizeError(error: Error, context: ErrorContext): ErrorCategory {
    const message = error.message.toLowerCase();
    const component = context.component?.toLowerCase() || '';

    if (message.includes('validation') || message.includes('required')) {
      return 'form_validation';
    }
    if (message.includes('jspdf') || message.includes('pdf')) {
      return 'pdf_generation';
    }
    if (message.includes('docx') || message.includes('document')) {
      return 'docx_generation';
    }
    if (message.includes('template') || component.includes('template')) {
      return 'template_loading';
    }
    if (message.includes('render') || component.includes('preview')) {
      return 'preview_rendering';
    }
    if (message.includes('network') || message.includes('fetch') || message.includes('load')) {
      return 'network_error';
    }
    if (message.includes('library') || message.includes('script')) {
      return 'library_loading';
    }
    if (message.includes('storage') || message.includes('localstorage')) {
      return 'data_persistence';
    }
    if (message.includes('ai') || message.includes('gemini') || component.includes('ai')) {
      return 'ai_service';
    }

    return 'unknown';
  }

  private getSeverity(error: Error, category: ErrorCategory): 'low' | 'medium' | 'high' | 'critical' {
    // Critical errors that break core functionality
    if (category === 'pdf_generation' || category === 'docx_generation') {
      return 'critical';
    }

    // High severity for errors that significantly impact UX
    if (category === 'preview_rendering' || category === 'template_loading') {
      return 'high';
    }

    // Medium severity for errors that impact features but don't break core flow
    if (category === 'form_validation' || category === 'ai_service') {
      return 'medium';
    }

    // Low severity for minor issues
    if (category === 'data_persistence' || category === 'network_error') {
      return 'low';
    }

    return 'medium'; // Default
  }

  public reportError(
    error: Error,
    context: ErrorContext,
    severity?: 'low' | 'medium' | 'high' | 'critical',
    category?: ErrorCategory,
    retryCount?: number
  ): string {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const errorCategory = category || this.categorizeError(error, context);
    const errorSeverity = severity || this.getSeverity(error, errorCategory);

    const errorReport: ErrorReport = {
      errorId,
      message: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      sessionId: this.sessionId,
      context: {
        ...context,
        browserInfo: this.getBrowserInfo(),
        performanceMetrics: this.getPerformanceMetrics()
      },
      severity: errorSeverity,
      category: errorCategory,
      retryCount,
      resolved: false
    };

    // Add to queue
    this.addToQueue(errorReport);

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.group(`🚨 Error Report [${errorId}] - ${errorSeverity.toUpperCase()}`);
      console.error('Error:', error);
      console.log('Category:', errorCategory);
      console.log('Context:', context);
      console.log('Full Report:', errorReport);
      console.groupEnd();
    }

    // Store in localStorage for persistence
    this.storeErrorLocally(errorReport);

    // Try to send immediately if online
    if (this.isOnline) {
      this.flushErrorQueue();
    }

    return errorId;
  }

  private addToQueue(errorReport: ErrorReport): void {
    this.errorQueue.push(errorReport);

    // Maintain queue size
    if (this.errorQueue.length > this.maxQueueSize) {
      this.errorQueue = this.errorQueue.slice(-this.maxQueueSize);
    }
  }

  private storeErrorLocally(errorReport: ErrorReport): void {
    try {
      const existingErrors = JSON.parse(localStorage.getItem('cvscriptly_errors') || '[]');
      existingErrors.push(errorReport);
      
      // Keep only last 20 errors
      const recentErrors = existingErrors.slice(-20);
      localStorage.setItem('cvscriptly_errors', JSON.stringify(recentErrors));
    } catch (storageError) {
      console.warn('Failed to store error in localStorage:', storageError);
    }
  }

  private async flushErrorQueue(): Promise<void> {
    if (this.errorQueue.length === 0 || !this.isOnline) {
      return;
    }

    const errorsToSend = [...this.errorQueue];
    this.errorQueue = [];

    try {
      // In a real application, this would send to an error reporting service
      // For now, we'll just log that we would send these errors
      console.log(`Would send ${errorsToSend.length} error reports to error reporting service:`, errorsToSend);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 100));
      
    } catch (sendError) {
      console.warn('Failed to send error reports:', sendError);
      // Re-add errors to queue for retry
      this.errorQueue.unshift(...errorsToSend);
    }
  }

  public markErrorResolved(errorId: string): void {
    try {
      const existingErrors = JSON.parse(localStorage.getItem('cvscriptly_errors') || '[]');
      const updatedErrors = existingErrors.map((error: ErrorReport) => 
        error.errorId === errorId ? { ...error, resolved: true } : error
      );
      localStorage.setItem('cvscriptly_errors', JSON.stringify(updatedErrors));
    } catch (error) {
      console.warn('Failed to mark error as resolved:', error);
    }
  }

  public getErrorHistory(): ErrorReport[] {
    try {
      return JSON.parse(localStorage.getItem('cvscriptly_errors') || '[]');
    } catch (error) {
      console.warn('Failed to retrieve error history:', error);
      return [];
    }
  }

  public clearErrorHistory(): void {
    try {
      localStorage.removeItem('cvscriptly_errors');
    } catch (error) {
      console.warn('Failed to clear error history:', error);
    }
  }

  public getErrorStats(): { total: number; byCategory: Record<ErrorCategory, number>; bySeverity: Record<string, number> } {
    const errors = this.getErrorHistory();
    const stats = {
      total: errors.length,
      byCategory: {} as Record<ErrorCategory, number>,
      bySeverity: {} as Record<string, number>
    };

    errors.forEach(error => {
      stats.byCategory[error.category] = (stats.byCategory[error.category] || 0) + 1;
      stats.bySeverity[error.severity] = (stats.bySeverity[error.severity] || 0) + 1;
    });

    return stats;
  }
}

// Create singleton instance
export const errorReportingService = new ErrorReportingService();

// Export types for use in other components
export type { ErrorReport, ErrorContext, ErrorCategory, BrowserInfo, PerformanceMetrics };