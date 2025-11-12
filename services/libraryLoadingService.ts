import { errorReportingService } from './errorReportingService';

interface LibraryConfig {
  name: string;
  url: string;
  fallbackUrls?: string[];
  globalName: string;
  version?: string;
  integrity?: string;
  timeout?: number;
  retries?: number;
  required?: boolean;
}

interface LoadResult {
  success: boolean;
  library?: any;
  error?: Error;
  loadTime?: number;
  source?: string;
}

interface LibraryStatus {
  name: string;
  loaded: boolean;
  loading: boolean;
  error?: Error;
  loadTime?: number;
  retryCount: number;
  source?: string;
}

class LibraryLoadingService {
  private libraries: Map<string, LibraryStatus> = new Map();
  private loadPromises: Map<string, Promise<LoadResult>> = new Map();
  private defaultTimeout = 10000; // 10 seconds
  private defaultRetries = 3;

  // Library configurations
  private libraryConfigs: Record<string, LibraryConfig> = {
    jsPDF: {
      name: 'jsPDF',
      url: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
      fallbackUrls: [
        'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js',
        'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'
      ],
      globalName: 'jsPDF',
      version: '2.5.1',
      timeout: 15000,
      retries: 3,
      required: true
    },
    docx: {
      name: 'docx',
      url: 'https://unpkg.com/docx@8.2.2/build/index.js',
      fallbackUrls: [
        'https://cdn.jsdelivr.net/npm/docx@8.2.2/build/index.js',
        'https://cdnjs.cloudflare.com/ajax/libs/docx/8.2.2/index.min.js'
      ],
      globalName: 'docx',
      version: '8.2.2',
      timeout: 20000,
      retries: 3,
      required: true
    }
  };

  constructor() {
    this.initializeLibraryStatus();
    this.setupNetworkListeners();
  }

  private initializeLibraryStatus(): void {
    Object.keys(this.libraryConfigs).forEach(name => {
      this.libraries.set(name, {
        name,
        loaded: false,
        loading: false,
        retryCount: 0
      });
    });
  }

  private setupNetworkListeners(): void {
    window.addEventListener('online', () => {
      // Retry loading failed libraries when back online
      this.retryFailedLibraries();
    });
  }

  private async retryFailedLibraries(): Promise<void> {
    const failedLibraries = Array.from(this.libraries.entries())
      .filter(([_, status]) => !status.loaded && !status.loading && status.error)
      .map(([name]) => name);

    if (failedLibraries.length > 0) {
      console.log('Retrying failed libraries:', failedLibraries);
      await Promise.allSettled(
        failedLibraries.map(name => this.loadLibrary(name))
      );
    }
  }

  public async loadLibrary(name: string, config?: Partial<LibraryConfig>): Promise<LoadResult> {
    // Check if already loaded
    const status = this.libraries.get(name);
    if (status?.loaded) {
      return {
        success: true,
        library: (window as any)[this.libraryConfigs[name]?.globalName || name],
        source: status.source
      };
    }

    // Check if already loading
    const existingPromise = this.loadPromises.get(name);
    if (existingPromise) {
      return existingPromise;
    }

    // Start loading
    const loadPromise = this.performLibraryLoad(name, config);
    this.loadPromises.set(name, loadPromise);

    try {
      const result = await loadPromise;
      return result;
    } finally {
      this.loadPromises.delete(name);
    }
  }

  private async performLibraryLoad(name: string, customConfig?: Partial<LibraryConfig>): Promise<LoadResult> {
    const config = { ...this.libraryConfigs[name], ...customConfig };
    if (!config) {
      throw new Error(`Library configuration not found for: ${name}`);
    }

    const status = this.libraries.get(name)!;
    status.loading = true;
    status.error = undefined;

    const startTime = performance.now();
    const urls = [config.url, ...(config.fallbackUrls || [])];
    const maxRetries = config.retries || this.defaultRetries;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      for (let urlIndex = 0; urlIndex < urls.length; urlIndex++) {
        const url = urls[urlIndex];
        const isRetry = attempt > 0;
        const isFallback = urlIndex > 0;

        try {
          console.log(`Loading ${name} from ${url} (attempt ${attempt + 1}/${maxRetries + 1})`);
          
          const result = await this.loadScript(url, config);
          const loadTime = performance.now() - startTime;

          // Update status
          status.loaded = true;
          status.loading = false;
          status.loadTime = loadTime;
          status.source = url;
          status.retryCount = attempt;

          console.log(`✅ Successfully loaded ${name} in ${loadTime.toFixed(2)}ms from ${url}`);

          return {
            success: true,
            library: result,
            loadTime,
            source: url
          };

        } catch (error) {
          const errorMessage = `Failed to load ${name} from ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          console.warn(errorMessage);

          // Report error for monitoring
          errorReportingService.reportError(
            error instanceof Error ? error : new Error(errorMessage),
            {
              component: 'library_loading',
              action: 'load_script',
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
            'high',
            'library_loading',
            attempt
          );

          // If this is the last URL and last attempt, continue to next iteration
          if (urlIndex === urls.length - 1 && attempt === maxRetries) {
            status.loading = false;
            status.error = error instanceof Error ? error : new Error(errorMessage);
            status.retryCount = attempt;

            return {
              success: false,
              error: status.error
            };
          }

          // Add exponential backoff delay between retries
          if (urlIndex === urls.length - 1 && attempt < maxRetries) {
            const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }
    }

    // This should never be reached, but just in case
    const finalError = new Error(`Failed to load ${name} after all attempts`);
    status.loading = false;
    status.error = finalError;

    return {
      success: false,
      error: finalError
    };
  }

  private async loadScript(url: string, config: LibraryConfig): Promise<any> {
    return new Promise((resolve, reject) => {
      // Check if already exists in global scope
      const existingLibrary = (window as any)[config.globalName];
      if (existingLibrary) {
        resolve(existingLibrary);
        return;
      }

      const script = document.createElement('script');
      const timeout = config.timeout || this.defaultTimeout;
      let timeoutId: number;

      const cleanup = () => {
        if (timeoutId) clearTimeout(timeoutId);
        script.removeEventListener('load', onLoad);
        script.removeEventListener('error', onError);
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      };

      const onLoad = () => {
        cleanup();
        const library = (window as any)[config.globalName];
        if (library) {
          resolve(library);
        } else {
          reject(new Error(`Library ${config.name} loaded but ${config.globalName} not found in global scope`));
        }
      };

      const onError = () => {
        cleanup();
        reject(new Error(`Failed to load script from ${url}`));
      };

      const onTimeout = () => {
        cleanup();
        reject(new Error(`Timeout loading ${config.name} from ${url} after ${timeout}ms`));
      };

      script.addEventListener('load', onLoad);
      script.addEventListener('error', onError);
      
      // Set timeout
      timeoutId = window.setTimeout(onTimeout, timeout);

      // Configure script
      script.src = url;
      script.async = true;
      script.crossOrigin = 'anonymous';
      
      if (config.integrity) {
        script.integrity = config.integrity;
      }

      // Add to document
      document.head.appendChild(script);
    });
  }

  public async loadAllRequiredLibraries(): Promise<{ success: boolean; results: Record<string, LoadResult> }> {
    const requiredLibraries = Object.entries(this.libraryConfigs)
      .filter(([_, config]) => config.required)
      .map(([name]) => name);

    console.log('Loading required libraries:', requiredLibraries);

    const results: Record<string, LoadResult> = {};
    const loadPromises = requiredLibraries.map(async (name) => {
      const result = await this.loadLibrary(name);
      results[name] = result;
      return result;
    });

    const loadResults = await Promise.allSettled(loadPromises);
    const allSuccessful = loadResults.every(result => 
      result.status === 'fulfilled' && result.value.success
    );

    return {
      success: allSuccessful,
      results
    };
  }

  public getLibraryStatus(name: string): LibraryStatus | undefined {
    return this.libraries.get(name);
  }

  public getAllLibraryStatuses(): Record<string, LibraryStatus> {
    const statuses: Record<string, LibraryStatus> = {};
    this.libraries.forEach((status, name) => {
      statuses[name] = { ...status };
    });
    return statuses;
  }

  public isLibraryLoaded(name: string): boolean {
    const status = this.libraries.get(name);
    return status?.loaded || false;
  }

  public getLoadedLibrary(name: string): any {
    if (!this.isLibraryLoaded(name)) {
      return null;
    }
    const config = this.libraryConfigs[name];
    return config ? (window as any)[config.globalName] : null;
  }

  public async ensureLibraryLoaded(name: string): Promise<any> {
    if (this.isLibraryLoaded(name)) {
      return this.getLoadedLibrary(name);
    }

    const result = await this.loadLibrary(name);
    if (!result.success) {
      throw result.error || new Error(`Failed to load library: ${name}`);
    }

    return result.library;
  }

  // Fallback generation methods
  public createFallbackPdfGenerator() {
    return {
      generate: async (data: any): Promise<Blob> => {
        throw new Error(
          'PDF generation is currently unavailable. Please check your internet connection and try again. ' +
          'If the problem persists, try refreshing the page or using a different browser.'
        );
      },
      isAvailable: () => false,
      getStatus: () => 'PDF library failed to load'
    };
  }

  public createFallbackDocxGenerator() {
    return {
      generate: async (data: any): Promise<Blob> => {
        throw new Error(
          'DOCX generation is currently unavailable. Please check your internet connection and try again. ' +
          'If the problem persists, try refreshing the page or using a different browser.'
        );
      },
      isAvailable: () => false,
      getStatus: () => 'DOCX library failed to load'
    };
  }

  public async getGenerationCapabilities(): Promise<{
    pdf: boolean;
    docx: boolean;
    message?: string;
  }> {
    const pdfLoaded = this.isLibraryLoaded('jsPDF');
    const docxLoaded = this.isLibraryLoaded('docx');

    let message: string | undefined;
    
    if (!pdfLoaded && !docxLoaded) {
      message = 'Document generation libraries are not available. Please check your internet connection and refresh the page.';
    } else if (!pdfLoaded) {
      message = 'PDF generation is currently unavailable. DOCX generation is available.';
    } else if (!docxLoaded) {
      message = 'DOCX generation is currently unavailable. PDF generation is available.';
    }

    return {
      pdf: pdfLoaded,
      docx: docxLoaded,
      message
    };
  }

  // Network error detection and handling
  public async checkNetworkConnectivity(): Promise<boolean> {
    if (!navigator.onLine) {
      return false;
    }

    try {
      // Try to fetch a small resource to test connectivity
      const response = await fetch('https://httpbin.org/status/200', {
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-cache'
      });
      return true;
    } catch (error) {
      console.warn('Network connectivity check failed:', error);
      return false;
    }
  }

  public async waitForNetworkRecovery(maxWaitTime = 30000): Promise<boolean> {
    const startTime = Date.now();
    
    while (Date.now() - startTime < maxWaitTime) {
      if (await this.checkNetworkConnectivity()) {
        return true;
      }
      
      // Wait 2 seconds before checking again
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    return false;
  }
}

// Create singleton instance
export const libraryLoadingService = new LibraryLoadingService();

// Export types
export type { LibraryConfig, LoadResult, LibraryStatus };