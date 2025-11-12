import React, { Suspense, lazy, ComponentType } from 'react';

/**
 * Loading fallback component
 */
const LoadingFallback: React.FC<{ message?: string }> = ({ message = 'Loading...' }) => (
  <div className="flex items-center justify-center p-8">
    <div className="flex items-center space-x-2">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <span className="text-gray-600">{message}</span>
    </div>
  </div>
);

/**
 * Error boundary for lazy loaded components
 */
class LazyLoadErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ComponentType },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ComponentType }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Lazy loading error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || (() => (
        <div className="p-4 text-center text-red-600">
          <p>Failed to load component. Please refresh the page.</p>
        </div>
      ));
      return <FallbackComponent />;
    }

    return this.props.children;
  }
}

/**
 * Higher-order component for lazy loading with error boundary and loading state
 */
export function withLazyLoading<P extends object>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
  options: {
    fallback?: React.ComponentType;
    loadingMessage?: string;
    errorFallback?: React.ComponentType;
  } = {}
) {
  const LazyComponent = lazy(importFn);
  
  return (props: P) => (
    <LazyLoadErrorBoundary fallback={options.errorFallback}>
      <Suspense fallback={<LoadingFallback message={options.loadingMessage} />}>
        <LazyComponent {...props} />
      </Suspense>
    </LazyLoadErrorBoundary>
  );
}

/**
 * Preload a lazy component
 */
export function preloadComponent<P extends object>(
  importFn: () => Promise<{ default: ComponentType<P> }>
): Promise<{ default: ComponentType<P> }> {
  return importFn();
}

/**
 * Lazy load components with intersection observer for viewport-based loading
 */
export function withViewportLazyLoading<P extends object>(
  importFn: () => Promise<{ default: ComponentType<P> }>,
  options: {
    rootMargin?: string;
    threshold?: number;
    fallback?: React.ComponentType;
    loadingMessage?: string;
  } = {}
) {
  const LazyComponent = lazy(importFn);
  
  return (props: P) => {
    const [isVisible, setIsVisible] = React.useState(false);
    const ref = React.useRef<HTMLDivElement>(null);
    
    React.useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        },
        {
          rootMargin: options.rootMargin || '50px',
          threshold: options.threshold || 0.1
        }
      );
      
      if (ref.current) {
        observer.observe(ref.current);
      }
      
      return () => observer.disconnect();
    }, []);
    
    return (
      <div ref={ref}>
        {isVisible ? (
          <LazyLoadErrorBoundary fallback={options.fallback}>
            <Suspense fallback={<LoadingFallback message={options.loadingMessage} />}>
              <LazyComponent {...props} />
            </Suspense>
          </LazyLoadErrorBoundary>
        ) : (
          <LoadingFallback message="Loading component..." />
        )}
      </div>
    );
  };
}

/**
 * Preload components based on user interaction hints
 */
export class ComponentPreloader {
  private static preloadedComponents = new Set<string>();
  
  static preloadOnHover<P extends object>(
    componentId: string,
    importFn: () => Promise<{ default: ComponentType<P> }>
  ) {
    return {
      onMouseEnter: () => {
        if (!this.preloadedComponents.has(componentId)) {
          this.preloadedComponents.add(componentId);
          importFn().catch(console.error);
        }
      }
    };
  }
  
  static preloadOnFocus<P extends object>(
    componentId: string,
    importFn: () => Promise<{ default: ComponentType<P> }>
  ) {
    return {
      onFocus: () => {
        if (!this.preloadedComponents.has(componentId)) {
          this.preloadedComponents.add(componentId);
          importFn().catch(console.error);
        }
      }
    };
  }
}

// Lazy loaded form components
export const LazyPersonalDetailsForm = withLazyLoading(
  () => import('../components/steps/PersonalDetailsForm'),
  { loadingMessage: 'Loading personal details form...' }
);

export const LazyExperienceForm = withLazyLoading(
  () => import('../components/steps/ExperienceForm'),
  { loadingMessage: 'Loading experience form...' }
);

export const LazyEducationForm = withLazyLoading(
  () => import('../components/steps/EducationForm'),
  { loadingMessage: 'Loading education form...' }
);

export const LazyProjectsForm = withLazyLoading(
  () => import('../components/steps/ProjectsForm'),
  { loadingMessage: 'Loading projects form...' }
);

export const LazySkillsForm = withLazyLoading(
  () => import('../components/steps/SkillsForm'),
  { loadingMessage: 'Loading skills form...' }
);

export const LazyCustomSectionsForm = withLazyLoading(
  () => import('../components/steps/CustomSectionsForm'),
  { loadingMessage: 'Loading custom sections form...' }
);

export const LazyStylingForm = withLazyLoading(
  () => import('../components/steps/StylingForm'),
  { loadingMessage: 'Loading styling form...' }
);

// Lazy loaded preview components
export const LazyLiveResumePreview = withLazyLoading(
  () => import('../components/LiveResumePreview'),
  { loadingMessage: 'Loading resume preview...' }
);

export const LazyMobileResumePreview = withLazyLoading(
  () => import('../components/MobileResumePreview'),
  { loadingMessage: 'Loading mobile preview...' }
);

// Lazy loaded AI components
export const LazyAIAnalysisDashboard = withViewportLazyLoading(
  () => import('../components/AIAnalysisDashboard'),
  { 
    loadingMessage: 'Loading AI analysis...',
    rootMargin: '100px'
  }
);

export default {
  withLazyLoading,
  withViewportLazyLoading,
  preloadComponent,
  ComponentPreloader,
  LoadingFallback
};