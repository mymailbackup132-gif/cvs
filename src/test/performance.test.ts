import { describe, it, expect, beforeEach, vi } from 'vitest';
import { performanceMonitor, measureAsync } from '../../utils/performanceMonitor';

describe('Performance Monitoring', () => {
  beforeEach(() => {
    performanceMonitor.clear();
    performanceMonitor.setEnabled(true);
  });

  describe('Performance Monitor', () => {
    it('should record component render metrics', () => {
      const componentName = 'TestComponent';
      
      performanceMonitor.startRender(componentName);
      // Simulate some work
      const start = performance.now();
      while (performance.now() - start < 10) {
        // Busy wait for 10ms
      }
      performanceMonitor.endRender(componentName, 100);
      
      const metrics = performanceMonitor.getComponentMetrics(componentName);
      expect(metrics).toHaveLength(1);
      expect(metrics[0].componentName).toBe(componentName);
      expect(metrics[0].renderDuration).toBeGreaterThan(5);
      expect(metrics[0].propsSize).toBe(100);
    });

    it('should record bundle load metrics', () => {
      performanceMonitor.recordBundleLoad('test-chunk.js', 50000, 150);
      
      const summary = performanceMonitor.getSummary();
      expect(summary.bundleMetrics).toHaveLength(1);
      expect(summary.bundleMetrics[0].chunkName).toBe('test-chunk.js');
      expect(summary.bundleMetrics[0].size).toBe(50000);
      expect(summary.bundleMetrics[0].loadTime).toBe(150);
    });

    it('should record user interaction metrics', () => {
      performanceMonitor.recordInteraction('button_click', 25, { buttonId: 'save-btn' });
      
      const summary = performanceMonitor.getSummary();
      const interactionMetrics = summary.recentMetrics.filter(m => m.name === 'user_interaction');
      expect(interactionMetrics).toHaveLength(1);
      expect(interactionMetrics[0].value).toBe(25);
      expect(interactionMetrics[0].metadata?.buttonId).toBe('save-btn');
    });

    it('should identify slow renders', () => {
      const componentName = 'SlowComponent';
      
      performanceMonitor.startRender(componentName);
      // Simulate slow render (>16ms)
      const start = performance.now();
      while (performance.now() - start < 20) {
        // Busy wait for 20ms
      }
      performanceMonitor.endRender(componentName);
      
      const summary = performanceMonitor.getSummary();
      expect(summary.slowRenders).toHaveLength(1);
      expect(summary.slowRenders[0].componentName).toBe(componentName);
      expect(summary.slowRenders[0].renderDuration).toBeGreaterThan(16);
    });

    it('should calculate average render time', () => {
      const componentName = 'TestComponent';
      
      // Record multiple renders
      for (let i = 0; i < 3; i++) {
        performanceMonitor.startRender(componentName);
        const start = performance.now();
        while (performance.now() - start < 10) {
          // Busy wait for ~10ms each
        }
        performanceMonitor.endRender(componentName);
      }
      
      const summary = performanceMonitor.getSummary();
      expect(summary.averageRenderTime).toBeGreaterThan(5);
      expect(summary.averageRenderTime).toBeLessThan(20);
    });

    it('should limit metrics to prevent memory leaks', () => {
      // Record more than 1000 metrics
      for (let i = 0; i < 1100; i++) {
        performanceMonitor.recordInteraction(`test_${i}`, i);
      }
      
      const summary = performanceMonitor.getSummary();
      expect(summary.totalMetrics).toBeLessThanOrEqual(1000);
    });

    it('should export metrics in JSON format', () => {
      performanceMonitor.recordInteraction('test_export', 10);
      
      const exported = performanceMonitor.exportMetrics();
      const parsed = JSON.parse(exported);
      
      expect(parsed).toHaveProperty('timestamp');
      expect(parsed).toHaveProperty('summary');
      expect(parsed).toHaveProperty('allMetrics');
      expect(parsed.allMetrics).toHaveLength(1);
    });

    it('should be disabled when set to false', () => {
      performanceMonitor.setEnabled(false);
      
      performanceMonitor.recordInteraction('disabled_test', 10);
      
      const summary = performanceMonitor.getSummary();
      expect(summary.totalMetrics).toBe(0);
    });
  });

  describe('Async Operation Measurement', () => {
    it('should measure successful async operations', async () => {
      const mockOperation = vi.fn().mockResolvedValue('success');
      
      const result = await measureAsync('test_operation', mockOperation, { testId: 'async-1' });
      
      expect(result).toBe('success');
      expect(mockOperation).toHaveBeenCalledOnce();
      
      const summary = performanceMonitor.getSummary();
      const interactionMetrics = summary.recentMetrics.filter(m => m.name === 'user_interaction');
      expect(interactionMetrics).toHaveLength(1);
      expect(interactionMetrics[0].metadata?.success).toBe(true);
      expect(interactionMetrics[0].metadata?.testId).toBe('async-1');
    });

    it('should measure failed async operations', async () => {
      const mockOperation = vi.fn().mockRejectedValue(new Error('Test error'));
      
      await expect(measureAsync('test_operation', mockOperation)).rejects.toThrow('Test error');
      
      const summary = performanceMonitor.getSummary();
      const interactionMetrics = summary.recentMetrics.filter(m => m.name === 'user_interaction');
      expect(interactionMetrics).toHaveLength(1);
      expect(interactionMetrics[0].metadata?.success).toBe(false);
      expect(interactionMetrics[0].metadata?.error).toBe('Test error');
    });

    it('should measure operation duration', async () => {
      const mockOperation = vi.fn().mockImplementation(async () => {
        // Simulate async work
        await new Promise(resolve => setTimeout(resolve, 50));
        return 'done';
      });
      
      await measureAsync('slow_operation', mockOperation);
      
      const summary = performanceMonitor.getSummary();
      const interactionMetrics = summary.recentMetrics.filter(m => m.name === 'user_interaction');
      expect(interactionMetrics).toHaveLength(1);
      expect(interactionMetrics[0].value).toBeGreaterThan(40); // Should be around 50ms
    });
  });

  describe('Performance Thresholds', () => {
    it('should warn about renders exceeding 16ms threshold', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      performanceMonitor.startRender('SlowComponent');
      const start = performance.now();
      while (performance.now() - start < 20) {
        // Busy wait for 20ms
      }
      performanceMonitor.endRender('SlowComponent');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Slow render detected: SlowComponent took')
      );
      
      consoleSpy.mockRestore();
    });

    it('should not warn about fast renders', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      performanceMonitor.startRender('FastComponent');
      const start = performance.now();
      while (performance.now() - start < 5) {
        // Busy wait for 5ms
      }
      performanceMonitor.endRender('FastComponent');
      
      expect(consoleSpy).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });
});