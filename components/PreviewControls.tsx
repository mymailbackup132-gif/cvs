import React, { memo } from 'react';

interface PreviewControlsProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
  viewMode: 'single' | 'multi';
  onViewModeChange: (mode: 'single' | 'multi') => void;
  paperSize: 'A4' | 'Letter';
  onPaperSizeChange: (size: 'A4' | 'Letter') => void;
  showPageBreaks: boolean;
  onTogglePageBreaks: () => void;
  pageCount: number;
  currentPage?: number;
  onPageChange?: (page: number) => void;
  isPrintPreview?: boolean;
  onTogglePrintPreview?: () => void;
  className?: string;
}

const PreviewControls: React.FC<PreviewControlsProps> = ({
  zoom,
  onZoomChange,
  viewMode,
  onViewModeChange,
  paperSize,
  onPaperSizeChange,
  showPageBreaks,
  onTogglePageBreaks,
  pageCount,
  currentPage = 1,
  onPageChange,
  isPrintPreview = false,
  onTogglePrintPreview,
  className = '',
}) => {
  const zoomLevels = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2];

  const handleZoomIn = () => {
    const currentIndex = zoomLevels.findIndex(level => level >= zoom);
    const nextIndex = Math.min(currentIndex + 1, zoomLevels.length - 1);
    onZoomChange(zoomLevels[nextIndex]);
  };

  const handleZoomOut = () => {
    const currentIndex = zoomLevels.findIndex(level => level >= zoom);
    const prevIndex = Math.max(currentIndex - 1, 0);
    onZoomChange(zoomLevels[prevIndex]);
  };

  const handleZoomReset = () => {
    onZoomChange(1);
  };

  const handlePreviousPage = () => {
    if (currentPage > 1 && onPageChange) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < pageCount && onPageChange) {
      onPageChange(currentPage + 1);
    }
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-3 shadow-sm ${className}`}>
      <div className="flex flex-wrap items-center gap-4">
        {/* Zoom Controls */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Zoom:</span>
          <button
            onClick={handleZoomOut}
            disabled={zoom <= zoomLevels[0]}
            className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom Out"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <span className="text-sm font-mono min-w-[3rem] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={handleZoomIn}
            disabled={zoom >= zoomLevels[zoomLevels.length - 1]}
            className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Zoom In"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            onClick={handleZoomReset}
            className="px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded"
            title="Reset Zoom"
          >
            Reset
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">View:</span>
          <div className="flex bg-gray-100 rounded-md p-1">
            <button
              onClick={() => onViewModeChange('single')}
              className={`px-3 py-1 text-xs rounded transition-colors ${
                viewMode === 'single'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Single
            </button>
            <button
              onClick={() => onViewModeChange('multi')}
              className={`px-3 py-1 text-xs rounded transition-colors ${
                viewMode === 'multi'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Multi-page
            </button>
          </div>
        </div>

        {/* Paper Size Selection */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Paper:</span>
          <select
            value={paperSize}
            onChange={(e) => onPaperSizeChange(e.target.value as 'A4' | 'Letter')}
            className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="A4">A4</option>
            <option value="Letter">Letter</option>
          </select>
        </div>

        {/* Page Break Toggle */}
        {viewMode === 'multi' && (
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showPageBreaks}
                onChange={onTogglePageBreaks}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Show page breaks</span>
            </label>
          </div>
        )}

        {/* Page Navigation */}
        {viewMode === 'single' && pageCount > 1 && onPageChange && (
          <div className="flex items-center gap-2">
            <button
              onClick={handlePreviousPage}
              disabled={currentPage <= 1}
              className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Previous Page"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm text-gray-700 min-w-[4rem] text-center">
              {currentPage} of {pageCount}
            </span>
            <button
              onClick={handleNextPage}
              disabled={currentPage >= pageCount}
              className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Next Page"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        {/* Print Preview Toggle */}
        {onTogglePrintPreview && (
          <div className="flex items-center gap-2">
            <button
              onClick={onTogglePrintPreview}
              className={`px-3 py-1 text-xs rounded transition-colors ${
                isPrintPreview
                  ? 'bg-blue-100 text-blue-800 border border-blue-300'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              title="Toggle Print Preview"
            >
              <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              Print Preview
            </button>
          </div>
        )}

        {/* Page Count Info */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-sm text-gray-500">
            {pageCount} page{pageCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  );
};

export default memo(PreviewControls);