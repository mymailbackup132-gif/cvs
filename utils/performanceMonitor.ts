import React from 'react';

/**
 * Performance monitoring utility for tracking component render times,
 * bundle size metrics, and user interaction performance
 */

interface PerformanceMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

interface ComponentRenderMetric extends PerformanceMetric {
  componentName: string;
  renderDuration: number;
  propsSize?: number;
}

interface BundleMetric extends PerformanceMetric {
  chunkName: string;
  size: number;
  loadTime: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private renderTimes: Map<string, number> = new Map();
  private isEnabled: boolean = process.env.NODE_ENV === 'development';

  /**
   * Start timing a component render
   */
  startRender(componentName: string): void {
    if (!this.isEnabled) return;
    
    const startTime = performance.now();
    this.renderTimes.set(componentName, startTime);
  }

  /**
   * End timing a component render and record the metric
   */
  endRender(componentName: string, propsSize?: number): void {
    if (!this.isEnabled) return;
    
    const startTime = this.renderTimes.get(componentName);
    if (!startTime) return;
    
    const endTime = performance.now();
    const renderDuration = endTime - startTime;
    
    this.recordMetric({
      name: 'component_render',
      componentName,
      value: renderDuration,
      renderDuration,
      timestamp: Date.now(),
      propsSize,
      metadata: {
        componentName,
        propsSize
      }
    } as ComponentRenderMetric);
    
    this.renderTimes.delete(componentName);
    
    // Log slow renders in development
    if (renderDuration > 16) { // More than one frame at 60fps
      console.warn(`Slow render detected: ${componentName} took ${renderDuration.toFixed(2)}ms`);
    }
  }

  /**
   * Record a custom performance metric
   */
  recordMetric(metric: PerformanceMetric): void {
    if (!this.isEnabled) return;
    
    this.metrics.push(metric);
    
    // Keep only last 1000 metrics to prevent memory leaks
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }
  }

  /**
   * Record bundle loading performance
   */
  recordBundleLoad(chunkName: string, size: number, loadTime: number): void {
    if (!this.isEnabled) return;
    
    this.recordMetric({
      name: 'bundle_load',
      chunkName,
      size,
      loadTime,
      value: loadTime,
      timestamp: Date.now(),
      metadata: {
        chunkName,
        size,
        sizeKB: Math.round(size / 1024)
      }
    } as BundleMetric);
  }

  /**
   * Record user interaction timing
   */
  recordInteraction(interactionName: string, duration: number, metadata?: Record<string, any>): void {
    if (!this.isEnabled) return;
    
    this.recordMetric({
      name: 'user_interaction',
      value: duration,
      timestamp: Date.now(),
      metadata: {
        interactionName,
        ...metadata
      }
    });
  }

  /**
   * Get performance summary
   */
  getSummary(): {
    totalMetrics: number;
    averageRenderTime: number;
    slowRenders: ComponentRenderMetric[];
    bundleMetrics: BundleMetric[];
    recentMetrics: PerformanceMetric[];
  } {
    const renderMetrics = this.metrics.filter(m => m.name === 'component_render') as ComponentRenderMetric[];
    const bundleMetrics = this.metrics.filter(m => m.name === 'bundle_load') as BundleMetric[];
    
    const averageRenderTime = renderMetrics.length > 0 
      ? renderMetrics.reduce((sum, m) => sum + m.renderDuration, 0) / renderMetrics.length 
      : 0;
    
    const slowRenders = renderMetrics.filter(m => m.renderDuration > 16);
    const recentMetrics = this.metrics.slice(-50);
    
    return {
      totalMetrics: this.metrics.length,
      averageRenderTime,
      slowRenders,
      bundleMetrics,
      recentMetrics
    };
  }

  /**
   * Get metrics for a specific component
   */
  getComponentMetrics(componentName: string): ComponentRenderMetric[] {
    return this.metrics.filter(m => 
      m.name === 'component_render' && 
      (m as ComponentRenderMetric).componentName === componentName
    ) as ComponentRenderMetric[];
  }

  /**
   * Clear all metrics
   */
  clear(): void {
    this.metrics = [];
    this.renderTimes.clear();
  }

  /**
   * Export metrics for analysis
   */
  exportMetrics(): string {
    return JSON.stringify({
      timestamp: Date.now(),
      summary: this.getSummary(),
      allMetrics: this.metrics
    }, null, 2);
  }

  /**
   * Enable or disable monitoring
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }
}

// Create singleton instance
export const performanceMonitor = new PerformanceMonitor();

/**
 * React hook for monitoring component render performance
 */
export function useRenderPerformance(componentName: string, props?: any) {
  React.useEffect(() => {
    performanceMonitor.startRender(componentName);
    
    return () => {
      const propsSize = props ? JSON.stringify(props).length : undefined;
      performanceMonitor.endRender(componentName, propsSize);
    };
  });
}

/**
 * Higher-order component for automatic render performance monitoring
 */
export function withPerformanceMonitoring<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  componentName?: string
) {
  const displayName = componentName || WrappedComponent.displayName || WrappedComponent.name || 'Component';
  
  const MonitoredComponent = React.memo((props: P) => {
    useRenderPerformance(displayName, props);
    return React.createElement(WrappedComponent, props);
  });
  
  MonitoredComponent.displayName = `withPerformanceMonitoring(${displayName})`;
  
  return MonitoredComponent;
}

/**
 * Utility for measuring async operations
 */
export async function measureAsync<T>(
  operationName: string,
  operation: () => Promise<T>,
  metadata?: Record<string, any>
): Promise<T> {
  const startTime = performance.now();
  
  try {
    const result = await operation();
    const duration = performance.now() - startTime;
    
    performanceMonitor.recordInteraction(operationName, duration, {
      success: true,
      ...metadata
    });
    
    return result;
  } catch (error) {
    const duration = performance.now() - startTime;
    
    performanceMonitor.recordInteraction(operationName, duration, {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      ...metadata
    });
    
    throw error;
  }
}

// Global performance monitoring setup
if (typeof window !== 'undefined') {
  // Monitor page load performance
  window.addEventListener('load', () => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      performanceMonitor.recordMetric({
        name: 'page_load',
        value: navigation.loadEventEnd - navigation.fetchStart,
        timestamp: Date.now(),
        metadata: {
          domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
          firstPaint: navigation.loadEventEnd - navigation.fetchStart
        }
      });
    }
  });

  // Monitor resource loading
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'resource') {
        const resourceEntry = entry as PerformanceResourceTiming;
        if (resourceEntry.name.includes('.js') || resourceEntry.name.includes('.css')) {
          performanceMonitor.recordBundleLoad(
            resourceEntry.name.split('/').pop() || 'unknown',
            resourceEntry.transferSize || 0,
            resourceEntry.duration
          );
        }
      }
    }
  });
  
  observer.observe({ entryTypes: ['resource'] });
}

export default performanceMonitor;