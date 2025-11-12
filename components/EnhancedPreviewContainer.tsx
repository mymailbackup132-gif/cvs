import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { ResumeData } from '../types';
import EnhancedLiveResumePreview from './EnhancedLiveResumePreview';
import PreviewControls from './PreviewControls';
import usePageBreaks from '../hooks/usePageBreaks';

interface EnhancedPreviewContainerProps {
  resumeData: ResumeData;
  className?: string;
  onPageCountChange?: (pageCount: number) => void;
  initialZoom?: number;
  initialViewMode?: 'single' | 'multi';
  initialPaperSize?: 'A4' | 'Letter';
  showControls?: boolean;
}

const EnhancedPreviewContainer: React.FC<EnhancedPreviewContainerProps> = ({
  resumeData,
  className = '',
  onPageCountChange,
  initialZoom = 1,
  initialViewMode = 'multi',
  initialPaperSize = 'A4',
  showControls = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isPrintPreview, setIsPrintPreview] = useState(false);

  const {
    settings,
    state,
    setZoom,
    setViewMode,
    setPaperSize,
    togglePageBreaks,
    onPageCountChange: handlePageCountChange,
  } = usePageBreaks({
    zoom: initialZoom,
    viewMode: initialViewMode as 'single' | 'multi',
    paperSize: initialPaperSize as 'A4' | 'Letter',
    showPageBreaks: true,
  });

  // Handle page count changes
  const handlePageCount = useCallback((pageCount: number) => {
    handlePageCountChange(pageCount);
    onPageCountChange?.(pageCount);
    
    // Reset current page if it exceeds the new page count
    if (currentPage > pageCount) {
      setCurrentPage(1);
    }
  }, [handlePageCountChange, onPageCountChange, currentPage]);

  // Handle page navigation for single-page view
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    
    // Scroll to the appropriate page in multi-page view
    if (containerRef.current && settings.viewMode === 'single') {
      // This would be implemented based on the specific page layout
      // For now, we'll just update the state
    }
  }, [settings.viewMode]);

  // Toggle print preview mode
  const handleTogglePrintPreview = useCallback(() => {
    setIsPrintPreview(prev => !prev);
  }, []);

  // Print preview styles
  const printPreviewStyles = useMemo(() => {
    if (!isPrintPreview) return {};
    
    return {
      filter: 'none',
      backgroundColor: '#f8f9fa',
    };
  }, [isPrintPreview]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Only handle shortcuts when the preview container is focused or active
      if (!containerRef.current?.contains(document.activeElement)) return;

      switch (event.key) {
        case '+':
        case '=':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const currentZoom = settings.zoom;
            const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
            const currentIndex = zoomLevels.findIndex(level => level >= currentZoom);
            const nextIndex = Math.min(currentIndex + 1, zoomLevels.length - 1);
            setZoom(zoomLevels[nextIndex]);
          }
          break;
        case '-':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            const currentZoom = settings.zoom;
            const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];
            const currentIndex = zoomLevels.findIndex(level => level >= currentZoom);
            const prevIndex = Math.max(currentIndex - 1, 0);
            setZoom(zoomLevels[prevIndex]);
          }
          break;
        case '0':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            setZoom(1);
          }
          break;
        case 'ArrowLeft':
          if (settings.viewMode === 'single' && currentPage > 1) {
            event.preventDefault();
            handlePageChange(currentPage - 1);
          }
          break;
        case 'ArrowRight':
          if (settings.viewMode === 'single' && currentPage < state.pageCount) {
            event.preventDefault();
            handlePageChange(currentPage + 1);
          }
          break;
        case 'p':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            handleTogglePrintPreview();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [settings.zoom, settings.viewMode, currentPage, state.pageCount, setZoom, handlePageChange, handleTogglePrintPreview]);

  return (
    <div 
      ref={containerRef}
      className={`flex flex-col h-full ${className}`}
      style={printPreviewStyles}
      tabIndex={0} // Make container focusable for keyboard shortcuts
    >
      {/* Preview Controls */}
      {showControls && (
        <div className="flex-shrink-0 p-4 border-b border-gray-200">
          <PreviewControls
            zoom={settings.zoom}
            onZoomChange={setZoom}
            viewMode={settings.viewMode}
            onViewModeChange={setViewMode}
            paperSize={settings.paperSize}
            onPaperSizeChange={setPaperSize}
            showPageBreaks={settings.showPageBreaks}
            onTogglePageBreaks={togglePageBreaks}
            pageCount={state.pageCount}
            currentPage={currentPage}
            onPageChange={settings.viewMode === 'single' ? handlePageChange : undefined}
            isPrintPreview={isPrintPreview}
            onTogglePrintPreview={handleTogglePrintPreview}
          />
        </div>
      )}

      {/* Preview Content */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-auto bg-gray-50 p-4">
          <div className="flex justify-center">
            <EnhancedLiveResumePreview
              resumeData={resumeData}
              showPageBreaks={settings.showPageBreaks}
              zoom={settings.zoom}
              viewMode={settings.viewMode}
              paperSize={settings.paperSize}
              onPageCountChange={handlePageCount}
              className={isPrintPreview ? 'print-preview' : ''}
            />
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Help */}
      {showControls && (
        <div className="flex-shrink-0 p-2 border-t border-gray-200 bg-gray-50">
          <div className="text-xs text-gray-500 text-center">
            <span className="hidden sm:inline">
              Keyboard shortcuts: Ctrl/Cmd + (+/-/0) for zoom, ←/→ for pages, Ctrl/Cmd + P for print preview
            </span>
            <span className="sm:hidden">
              Use controls above to navigate
            </span>
          </div>
        </div>
      )}

      {/* Print Preview Styles */}
      <style jsx>{`
        .print-preview {
          filter: grayscale(0.1);
        }
        
        @media print {
          .print-preview {
            filter: none !important;
            background: white !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default EnhancedPreviewContainer;