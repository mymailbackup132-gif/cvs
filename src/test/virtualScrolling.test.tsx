import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import VirtualScrollList, { useVirtualScroll, VirtualGrid } from '../../components/ui/VirtualScrollList';

describe('Virtual Scrolling Components', () => {
  describe('VirtualScrollList', () => {
    const mockItems = Array.from({ length: 1000 }, (_, i) => ({
      id: i,
      name: `Item ${i}`,
      value: i * 10
    }));

    const renderItem = (item: typeof mockItems[0], index: number) => (
      <div data-testid={`item-${index}`} key={item.id}>
        {item.name}: {item.value}
      </div>
    );

    it('should render only visible items', () => {
      render(
        <VirtualScrollList
          items={mockItems}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
          overscan={2}
        />
      );

      // Should render approximately 6 visible items (300px / 50px) + 4 overscan items
      const visibleItems = screen.getAllByTestId(/item-\d+/);
      expect(visibleItems.length).toBeLessThan(20); // Much less than 1000 total items
      expect(visibleItems.length).toBeGreaterThan(5); // But more than just visible items
    });

    it('should update visible items on scroll', () => {
      const { container } = render(
        <VirtualScrollList
          items={mockItems}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
          overscan={1}
        />
      );

      const scrollContainer = container.firstChild as HTMLElement;
      
      // Initial state - should show items starting from 0
      expect(screen.getByTestId('item-0')).toBeInTheDocument();
      
      // Scroll down
      fireEvent.scroll(scrollContainer, { target: { scrollTop: 500 } });
      
      // Should now show different items
      expect(screen.queryByTestId('item-0')).not.toBeInTheDocument();
      expect(screen.getByTestId('item-10')).toBeInTheDocument();
    });

    it('should call onScroll callback', () => {
      const onScrollMock = vi.fn();
      
      const { container } = render(
        <VirtualScrollList
          items={mockItems}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
          onScroll={onScrollMock}
        />
      );

      const scrollContainer = container.firstChild as HTMLElement;
      fireEvent.scroll(scrollContainer, { target: { scrollTop: 200 } });
      
      expect(onScrollMock).toHaveBeenCalledWith(200);
    });

    it('should use custom getItemKey function', () => {
      const getItemKey = (item: typeof mockItems[0]) => `custom-${item.id}`;
      
      render(
        <VirtualScrollList
          items={mockItems.slice(0, 10)}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
          getItemKey={getItemKey}
        />
      );

      // Keys should be used internally, but we can't directly test them
      // This test ensures the function is accepted without errors
      expect(screen.getByTestId('item-0')).toBeInTheDocument();
    });

    it('should handle empty items array', () => {
      render(
        <VirtualScrollList
          items={[]}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
        />
      );

      // Should not crash and should render empty container
      const items = screen.queryAllByTestId(/item-\d+/);
      expect(items).toHaveLength(0);
    });

    it('should apply custom className', () => {
      const { container } = render(
        <VirtualScrollList
          items={mockItems.slice(0, 10)}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
          className="custom-scroll-class"
        />
      );

      const scrollContainer = container.firstChild as HTMLElement;
      expect(scrollContainer).toHaveClass('custom-scroll-class');
    });

    it('should maintain correct total height', () => {
      const { container } = render(
        <VirtualScrollList
          items={mockItems}
          itemHeight={50}
          containerHeight={300}
          renderItem={renderItem}
        />
      );

      const totalHeightContainer = container.querySelector('div[style*="height: 50000px"]');
      expect(totalHeightContainer).toBeInTheDocument(); // 1000 items * 50px = 50000px
    });
  });

  describe('useVirtualScroll hook', () => {
    function TestComponent({ items }: { items: any[] }) {
      const {
        scrollTop,
        setScrollTop,
        visibleRange,
        visibleItems,
        totalHeight
      } = useVirtualScroll(items, 50, 300, 2);

      return (
        <div>
          <div data-testid="scroll-top">{scrollTop}</div>
          <div data-testid="visible-range">{`${visibleRange.startIndex}-${visibleRange.endIndex}`}</div>
          <div data-testid="visible-count">{visibleItems.length}</div>
          <div data-testid="total-height">{totalHeight}</div>
          <button onClick={() => setScrollTop(250)}>Scroll</button>
        </div>
      );
    }

    it('should calculate visible range correctly', () => {
      const items = Array.from({ length: 100 }, (_, i) => ({ id: i }));
      
      render(<TestComponent items={items} />);
      
      expect(screen.getByTestId('visible-range')).toHaveTextContent('0-8'); // 6 visible + 2 overscan on each side
      expect(screen.getByTestId('total-height')).toHaveTextContent('5000'); // 100 * 50
    });

    it('should update visible range when scrollTop changes', () => {
      const items = Array.from({ length: 100 }, (_, i) => ({ id: i }));
      
      render(<TestComponent items={items} />);
      
      fireEvent.click(screen.getByText('Scroll'));
      
      expect(screen.getByTestId('scroll-top')).toHaveTextContent('250');
      expect(screen.getByTestId('visible-range')).toHaveTextContent('3-13'); // Adjusted for scroll position
    });
  });

  describe('VirtualGrid', () => {
    const mockGridItems = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      name: `Item ${i}`
    }));

    const renderGridItem = (item: typeof mockGridItems[0], index: number, row: number, col: number) => (
      <div data-testid={`grid-item-${index}`} key={item.id}>
        {item.name} (R{row}C{col})
      </div>
    );

    it('should render grid items in correct positions', () => {
      render(
        <VirtualGrid
          items={mockGridItems.slice(0, 20)}
          itemWidth={100}
          itemHeight={50}
          containerWidth={400}
          containerHeight={300}
          renderItem={renderGridItem}
        />
      );

      // Should render some grid items
      const gridItems = screen.getAllByTestId(/grid-item-\d+/);
      expect(gridItems.length).toBeGreaterThan(0);
      expect(gridItems.length).toBeLessThanOrEqual(20); // Should virtualize or show all if small
    });

    it('should calculate columns per row correctly', () => {
      render(
        <VirtualGrid
          items={mockGridItems.slice(0, 12)}
          itemWidth={100}
          itemHeight={50}
          containerWidth={400} // Should fit 4 columns (400/100)
          containerHeight={300}
          renderItem={renderGridItem}
        />
      );

      // With 4 columns per row and 12 items, should have 3 rows
      // First row should show items with (R0C0), (R0C1), (R0C2), (R0C3)
      expect(screen.getByText(/Item 0.*R0C0/)).toBeInTheDocument();
      expect(screen.getByText(/Item 1.*R0C1/)).toBeInTheDocument();
      expect(screen.getByText(/Item 4.*R1C0/)).toBeInTheDocument();
    });

    it('should handle empty grid items', () => {
      render(
        <VirtualGrid
          items={[]}
          itemWidth={100}
          itemHeight={50}
          containerWidth={400}
          containerHeight={300}
          renderItem={renderGridItem}
        />
      );

      const gridItems = screen.queryAllByTestId(/grid-item-\d+/);
      expect(gridItems).toHaveLength(0);
    });

    it('should use custom getItemKey for grid', () => {
      const getItemKey = (item: typeof mockGridItems[0]) => `grid-${item.id}`;
      
      render(
        <VirtualGrid
          items={mockGridItems.slice(0, 8)}
          itemWidth={100}
          itemHeight={50}
          containerWidth={400}
          containerHeight={300}
          renderItem={renderGridItem}
          getItemKey={getItemKey}
        />
      );

      // Should render without errors
      expect(screen.getByTestId('grid-item-0')).toBeInTheDocument();
    });
  });

  describe('Performance Considerations', () => {
    it('should not re-render all items when scrolling', () => {
      const renderSpy = vi.fn();
      const items = Array.from({ length: 1000 }, (_, i) => ({ id: i, name: `Item ${i}` }));
      
      const TrackedRenderItem = (item: typeof items[0], index: number) => {
        renderSpy(index);
        return <div data-testid={`item-${index}`}>{item.name}</div>;
      };

      const { container } = render(
        <VirtualScrollList
          items={items}
          itemHeight={50}
          containerHeight={300}
          renderItem={TrackedRenderItem}
          overscan={1}
        />
      );

      const initialRenderCount = renderSpy.mock.calls.length;
      renderSpy.mockClear();

      // Scroll down
      const scrollContainer = container.firstChild as HTMLElement;
      fireEvent.scroll(scrollContainer, { target: { scrollTop: 100 } });

      // Should render fewer items than total
      expect(renderSpy.mock.calls.length).toBeLessThan(items.length);
      expect(renderSpy.mock.calls.length).toBeGreaterThan(0);
    });
  });
});