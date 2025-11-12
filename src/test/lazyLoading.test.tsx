import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { withLazyLoading, withViewportLazyLoading, ComponentPreloader } from '../../utils/lazyLoading';

// Mock component for testing
const MockComponent = ({ message }: { message: string }) => (
  <div data-testid="mock-component">{message}</div>
);

describe('Lazy Loading Utilities', () => {
  describe('withLazyLoading', () => {
    it('should show loading state initially', async () => {
      const LazyMockComponent = withLazyLoading(
        () => Promise.resolve({ default: MockComponent }),
        { loadingMessage: 'Loading test component...' }
      );

      render(<LazyMockComponent message="test" />);
      
      expect(screen.getByText('Loading test component...')).toBeInTheDocument();
      
      await waitFor(() => {
        expect(screen.getByTestId('mock-component')).toBeInTheDocument();
      });
      
      expect(screen.getByText('test')).toBeInTheDocument();
    });

    it('should show error fallback on load failure', async () => {
      const LazyMockComponent = withLazyLoading(
        () => Promise.reject(new Error('Load failed')),
        { 
          loadingMessage: 'Loading...',
          errorFallback: () => <div data-testid="error-fallback">Load error</div>
        }
      );

      render(<LazyMockComponent message="test" />);
      
      expect(screen.getByText('Loading...')).toBeInTheDocument();
      
      await waitFor(() => {
        expect(screen.getByTestId('error-fallback')).toBeInTheDocument();
      });
      
      expect(screen.getByText('Load error')).toBeInTheDocument();
    });

    it('should show default error message when no error fallback provided', async () => {
      const LazyMockComponent = withLazyLoading(
        () => Promise.reject(new Error('Load failed'))
      );

      render(<LazyMockComponent message="test" />);
      
      await waitFor(() => {
        expect(screen.getByText(/Failed to load component/)).toBeInTheDocument();
      });
    });
  });

  describe('withViewportLazyLoading', () => {
    // Mock IntersectionObserver
    const mockObserve = vi.fn();
    const mockUnobserve = vi.fn();
    const mockDisconnect = vi.fn();
    
    const mockIntersectionObserver = vi.fn().mockImplementation(function(callback, options) {
      return {
        observe: mockObserve,
        unobserve: mockUnobserve,
        disconnect: mockDisconnect,
      };
    });
    
    beforeEach(() => {
      (window as any).IntersectionObserver = mockIntersectionObserver;
      mockIntersectionObserver.mockClear();
      mockObserve.mockClear();
      mockUnobserve.mockClear();
      mockDisconnect.mockClear();
    });

    it('should not load component until it enters viewport', async () => {
      const LazyMockComponent = withViewportLazyLoading(
        () => Promise.resolve({ default: MockComponent }),
        { loadingMessage: 'Loading viewport component...' }
      );

      render(<LazyMockComponent message="viewport test" />);
      
      // Should show initial loading state
      expect(screen.getByText('Loading component...')).toBeInTheDocument();
      
      // Component should not be loaded yet
      expect(screen.queryByTestId('mock-component')).not.toBeInTheDocument();
      
      // Verify IntersectionObserver was set up
      expect(mockIntersectionObserver).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({
          rootMargin: '50px',
          threshold: 0.1
        })
      );
    });

    it('should use custom intersection observer options', () => {
      const LazyMockComponent = withViewportLazyLoading(
        () => Promise.resolve({ default: MockComponent }),
        { 
          rootMargin: '100px',
          threshold: 0.5
        }
      );

      render(<LazyMockComponent message="custom options" />);
      
      expect(mockIntersectionObserver).toHaveBeenCalledWith(
        expect.any(Function),
        expect.objectContaining({
          rootMargin: '100px',
          threshold: 0.5
        })
      );
    });
  });

  describe('ComponentPreloader', () => {
    it('should preload component on hover', () => {
      const mockImportFn = vi.fn().mockResolvedValue({ default: MockComponent });
      
      const hoverProps = ComponentPreloader.preloadOnHover('test-component', mockImportFn);
      
      expect(hoverProps).toHaveProperty('onMouseEnter');
      expect(typeof hoverProps.onMouseEnter).toBe('function');
      
      // Trigger hover
      hoverProps.onMouseEnter();
      
      expect(mockImportFn).toHaveBeenCalledOnce();
      
      // Should not call again on subsequent hovers
      hoverProps.onMouseEnter();
      expect(mockImportFn).toHaveBeenCalledOnce();
    });

    it('should preload component on focus', () => {
      const mockImportFn = vi.fn().mockResolvedValue({ default: MockComponent });
      
      const focusProps = ComponentPreloader.preloadOnFocus('test-component-focus', mockImportFn);
      
      expect(focusProps).toHaveProperty('onFocus');
      expect(typeof focusProps.onFocus).toBe('function');
      
      // Trigger focus
      focusProps.onFocus();
      
      expect(mockImportFn).toHaveBeenCalledOnce();
      
      // Should not call again on subsequent focus events
      focusProps.onFocus();
      expect(mockImportFn).toHaveBeenCalledOnce();
    });

    it('should handle preload errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      const mockImportFn = vi.fn().mockRejectedValue(new Error('Preload failed'));
      
      const hoverProps = ComponentPreloader.preloadOnHover('error-component', mockImportFn);
      
      hoverProps.onMouseEnter();
      
      expect(mockImportFn).toHaveBeenCalledOnce();
      
      // Wait for promise to reject
      return new Promise(resolve => {
        setTimeout(() => {
          expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error));
          consoleSpy.mockRestore();
          resolve(undefined);
        }, 0);
      });
    });
  });

  describe('Error Boundary', () => {
    it('should catch and display component errors', async () => {
      const ErrorComponent = () => {
        throw new Error('Component error');
      };

      const LazyErrorComponent = withLazyLoading(
        () => Promise.resolve({ default: ErrorComponent })
      );

      render(<LazyErrorComponent />);
      
      await waitFor(() => {
        expect(screen.getByText(/Failed to load component/)).toBeInTheDocument();
      });
    });

    it('should use custom error fallback', async () => {
      const ErrorComponent = () => {
        throw new Error('Component error');
      };

      const CustomErrorFallback = () => (
        <div data-testid="custom-error">Custom error message</div>
      );

      const LazyErrorComponent = withLazyLoading(
        () => Promise.resolve({ default: ErrorComponent }),
        { errorFallback: CustomErrorFallback }
      );

      render(<LazyErrorComponent />);
      
      await waitFor(() => {
        expect(screen.getByTestId('custom-error')).toBeInTheDocument();
      });
    });
  });

  describe('Loading States', () => {
    it('should show custom loading message', () => {
      const LazyMockComponent = withLazyLoading(
        () => new Promise(() => {}), // Never resolves
        { loadingMessage: 'Custom loading message...' }
      );

      render(<LazyMockComponent message="test" />);
      
      expect(screen.getByText('Custom loading message...')).toBeInTheDocument();
    });

    it('should show default loading message', () => {
      const LazyMockComponent = withLazyLoading(
        () => new Promise(() => {}) // Never resolves
      );

      render(<LazyMockComponent message="test" />);
      
      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should show loading spinner', () => {
      const LazyMockComponent = withLazyLoading(
        () => new Promise(() => {}) // Never resolves
      );

      render(<LazyMockComponent message="test" />);
      
      const spinner = document.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });
  });
});