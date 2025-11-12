import { errorReportingService } from './errorReportingService';

interface NetworkStatus {
  isOnline: boolean;
  connectionType?: string;
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  lastChecked: Date;
}

interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffFactor: number;
  jitter: boolean;
}

interface NetworkErrorHandlerOptions {
  enableAutoRetry?: boolean;
  retryConfig?: Partial<RetryConfig>;
  onNetworkChange?: (status: NetworkStatus) => void;
  onRetryAttempt?: (attempt: number, maxRetries: number) => void;
}

class NetworkErrorHandler {
  private networkStatus: NetworkStatus;
  private listeners: Set<(status: NetworkStatus) => void> = new Set();
  private retryConfig: RetryConfig;
  private enableAutoRetry: boolean;

  constructor(options: NetworkErrorHandlerOptions = {}) {
    this.enableAutoRetry = options.enableAutoRetry ?? true;
    this.retryConfig = {
      maxRetries: 3,
      baseDelay: 1000,
      maxDelay: 10000,
      backoffFactor: 2,
      jitter: true,
      ...options.retryConfig
    };

    this.networkStatus = {
      isOnline: navigator.onLine,
      lastChecked: new Date()
    };

    this.setupNetworkListeners();
    this.updateNetworkInfo();

    if (options.onNetworkChange) {
      this.addNetworkListener(options.onNetworkChange);
    }
  }

  private setupNetworkListeners(): void {
    window.addEventListener('online', this.handleOnline.bind(this));
    window.addEventListener('offline', this.handleOffline.bind(this));

    // Listen for connection changes if supported
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (connection) {
        connection.addEventListener('change', this.updateNetworkInfo.bind(this));
      }
    }
  }

  private handleOnline(): void {
    console.log('Network connection restored');
    this.updateNetworkStatus(true);
    this.notifyListeners();
  }

  private handleOffline(): void {
    console.log('Network connection lost');
    this.updateNetworkStatus(false);
    this.notifyListeners();
  }

  private updateNetworkInfo(): void {
    const connection = (navigator as any).connection;
    if (connection) {
      this.networkStatus = {
        ...this.networkStatus,
        connectionType: connection.type,
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        lastChecked: new Date()
      };
    }
  }

  private updateNetworkStatus(isOnline: boolean): void {
    this.networkStatus = {
      ...this.networkStatus,
      isOnline,
      lastChecked: new Date()
    };
  }

  private notifyListeners(): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.networkStatus);
      } catch (error) {
        console.error('Error in network status listener:', error);
      }
    });
  }

  public addNetworkListener(listener: (status: NetworkStatus) => void): void {
    this.listeners.add(listener);
  }

  public removeNetworkListener(listener: (status: NetworkStatus) => void): void {
    this.listeners.delete(listener);
  }

  public getNetworkStatus(): NetworkStatus {
    return { ...this.networkStatus };
  }

  public async checkConnectivity(): Promise<boolean> {
    if (!navigator.onLine) {
      return false;
    }

    try {
      // Use a lightweight endpoint to test connectivity
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('https://httpbin.org/status/200', {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-cache',
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      this.updateNetworkStatus(true);
      return true;
    } catch (error) {
      console.warn('Connectivity check failed:', error);
      this.updateNetworkStatus(false);
      return false;
    }
  }

  public async waitForConnection(maxWaitTime: number = 30000): Promise<boolean> {
    if (this.networkStatus.isOnline) {
      return true;
    }

    return new Promise((resolve) => {
      const startTime = Date.now();
      const checkInterval = 2000; // Check every 2 seconds

      const checkConnection = async () => {
        if (Date.now() - startTime >= maxWaitTime) {
          resolve(false);
          return;
        }

        const isConnected = await this.checkConnectivity();
        if (isConnected) {
          resolve(true);
        } else {
          setTimeout(checkConnection, checkInterval);
        }
      };

      checkConnection();
    });
  }

  public async retryWithBackoff<T>(
    operation: () => Promise<T>,
    context: string,
    customConfig?: Partial<RetryConfig>
  ): Promise<T> {
    const config = { ...this.retryConfig, ...customConfig };
    let lastError: Error;

    for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
      try {
        // Check network status before attempting
        if (!this.networkStatus.isOnline) {
          const connected = await this.waitForConnection(5000);
          if (!connected) {
            throw new Error('Network connection unavailable');
          }
        }

        const result = await operation();
        
        // Success - reset any error tracking
        if (attempt > 0) {
          console.log(`Operation succeeded on attempt ${attempt + 1} for ${context}`);
        }
        
        return result;

      } catch (error) {
        lastError = error as Error;
        const isNetworkError = this.isNetworkError(error as Error);
        const isLastAttempt = attempt === config.maxRetries;

        // Log the error
        errorReportingService.reportError(
          error as Error,
          {
            component: 'network_error_handler',
            action: 'retry_operation',
            browserInfo: {
              userAgent: navigator.userAgent,
              language: navigator.language,
              platform: navigator.platform,
              cookieEnabled: navigator.cookieEnabled,
              onLine: navigator.onLine,
              screenResolution: `${screen.width}x${screen.height}`,
              viewportSize: `${window.innerWidth}x${window.innerHeight}`
            }
          },
          isNetworkError ? 'medium' : 'high',
          'network_error',
          attempt
        );

        if (isLastAttempt) {
          console.error(`Operation failed after ${config.maxRetries + 1} attempts for ${context}:`, error);
          throw this.createEnhancedError(lastError, attempt + 1, context);
        }

        // Calculate delay with exponential backoff and optional jitter
        let delay = Math.min(
          config.baseDelay * Math.pow(config.backoffFactor, attempt),
          config.maxDelay
        );

        if (config.jitter) {
          delay = delay * (0.5 + Math.random() * 0.5); // Add 0-50% jitter
        }

        console.warn(`Attempt ${attempt + 1} failed for ${context}, retrying in ${delay}ms:`, error.message);

        // Wait for the calculated delay
        await new Promise(resolve => setTimeout(resolve, delay));

        // If it's a network error, wait for connection to be restored
        if (isNetworkError) {
          await this.waitForConnection(10000);
        }
      }
    }

    // This should never be reached, but TypeScript requires it
    throw this.createEnhancedError(lastError!, config.maxRetries + 1, context);
  }

  private isNetworkError(error: Error): boolean {
    const message = error.message.toLowerCase();
    const networkErrorPatterns = [
      'network',
      'fetch',
      'connection',
      'timeout',
      'offline',
      'unreachable',
      'dns',
      'cors',
      'load',
      'failed to fetch'
    ];

    return networkErrorPatterns.some(pattern => message.includes(pattern)) ||
           error.name === 'NetworkError' ||
           error.name === 'TypeError' && message.includes('fetch');
  }

  private createEnhancedError(originalError: Error, attempts: number, context: string): Error {
    const networkStatus = this.getNetworkStatus();
    const isOffline = !networkStatus.isOnline;
    
    let message = `Operation failed after ${attempts} attempts in ${context}. `;
    
    if (isOffline) {
      message += 'Network connection is currently unavailable. Please check your internet connection and try again.';
    } else if (this.isNetworkError(originalError)) {
      message += 'Network issues detected. Please check your connection and try again.';
    } else {
      message += `Original error: ${originalError.message}`;
    }

    const enhancedError = new Error(message);
    enhancedError.name = 'NetworkRetryError';
    enhancedError.stack = originalError.stack;
    (enhancedError as any).originalError = originalError;
    (enhancedError as any).attempts = attempts;
    (enhancedError as any).context = context;
    (enhancedError as any).networkStatus = networkStatus;

    return enhancedError;
  }

  public async executeWithNetworkHandling<T>(
    operation: () => Promise<T>,
    context: string,
    options: {
      retryConfig?: Partial<RetryConfig>;
      requiresNetwork?: boolean;
      onRetryAttempt?: (attempt: number, maxRetries: number) => void;
    } = {}
  ): Promise<T> {
    const { requiresNetwork = true, onRetryAttempt } = options;

    // Check network requirement
    if (requiresNetwork && !this.networkStatus.isOnline) {
      const connected = await this.waitForConnection(10000);
      if (!connected) {
        throw new Error(
          'This operation requires an internet connection. Please check your network and try again.'
        );
      }
    }

    // Execute with retry logic if auto-retry is enabled
    if (this.enableAutoRetry) {
      return this.retryWithBackoff(operation, context, {
        ...options.retryConfig,
        // Add custom retry callback
        ...(onRetryAttempt && {
          onRetry: onRetryAttempt
        })
      });
    } else {
      return operation();
    }
  }

  public getConnectionQuality(): 'excellent' | 'good' | 'fair' | 'poor' | 'unknown' {
    const { effectiveType, rtt, downlink } = this.networkStatus;

    if (!effectiveType) return 'unknown';

    switch (effectiveType) {
      case '4g':
        return 'excellent';
      case '3g':
        return 'good';
      case '2g':
        return 'fair';
      case 'slow-2g':
        return 'poor';
      default:
        // Use RTT and downlink if available
        if (rtt !== undefined && downlink !== undefined) {
          if (rtt < 100 && downlink > 5) return 'excellent';
          if (rtt < 300 && downlink > 1) return 'good';
          if (rtt < 1000 && downlink > 0.5) return 'fair';
          return 'poor';
        }
        return 'unknown';
    }
  }

  public shouldUseReducedFeatures(): boolean {
    const quality = this.getConnectionQuality();
    return quality === 'poor' || quality === 'fair';
  }

  public getRecommendedTimeout(): number {
    const quality = this.getConnectionQuality();
    
    switch (quality) {
      case 'excellent': return 5000;
      case 'good': return 10000;
      case 'fair': return 20000;
      case 'poor': return 30000;
      default: return 15000;
    }
  }
}

// Create singleton instance
export const networkErrorHandler = new NetworkErrorHandler({
  enableAutoRetry: true,
  retryConfig: {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffFactor: 2,
    jitter: true
  }
});

// Export types
export type { NetworkStatus, RetryConfig, NetworkErrorHandlerOptions };