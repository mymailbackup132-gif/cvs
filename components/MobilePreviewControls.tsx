import React, { useState } from 'react';

interface MobilePreviewControlsProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
  showPageBreaks: boolean;
  onTogglePageBreaks: () => void;
  viewMode: 'single' | 'multi';
  onViewModeChange: (mode: 'single' | 'multi') => void;
  onClose?: () => void;
  className?: string;
}

const MobilePreviewControls: React.FC<MobilePreviewControlsProps> = ({
  zoom,
  onZoomChange,
  showPageBreaks,
  onTogglePageBreaks,
  viewMode,
  onViewModeChange,
  onClose,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const zoomLevels = [0.5, 0.75, 1, 1.25, 1.5, 2];
  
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

  const resetZoom = () => {
    onZoomChange(1);
  };

  return (
    <div className={`bg-white border-t border-neutral-200 ${className}`}>
      {/* Compact controls bar */}
      <div className="flex items-center justify-between p-3">
        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <button
            onClick={handleZoomOut}
            disabled={zoom <= zoomLevels[0]}
            className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-manipulation"
            aria-label="Zoom out"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          
          <button
            onClick={resetZoom}
            className="px-3 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation min-w-[3.5rem]"
          >
            {Math.round(zoom * 100)}%
          </button>
          
          <button
            onClick={handleZoomIn}
            disabled={zoom >= zoomLevels[zoomLevels.length - 1]}
            className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors touch-manipulation"
            aria-label="Zoom in"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Expand/collapse button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation"
            aria-label={isExpanded ? 'Hide options' : 'Show options'}
          >
            <svg 
              className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation"
              aria-label="Close preview"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Expanded controls */}
      {isExpanded && (
        <div className="border-t border-neutral-200 p-3 space-y-3">
          {/* View mode toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700">View Mode</span>
            <div className="flex bg-neutral-100 rounded-lg p-1">
              <button
                onClick={() => onViewModeChange('single')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors touch-manipulation ${
                  viewMode === 'single'
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Single
              </button>
              <button
                onClick={() => onViewModeChange('multi')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors touch-manipulation ${
                  viewMode === 'multi'
                    ? 'bg-white text-neutral-900 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Multi
              </button>
            </div>
          </div>

          {/* Page breaks toggle */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700">Page Breaks</span>
            <button
              onClick={onTogglePageBreaks}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                showPageBreaks ? 'bg-primary-600' : 'bg-neutral-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showPageBreaks ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Zoom slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-700">Zoom Level</span>
              <span className="text-sm text-neutral-500">{Math.round(zoom * 100)}%</span>
            </div>
            <input
              type="range"
              min={zoomLevels[0]}
              max={zoomLevels[zoomLevels.length - 1]}
              step={0.25}
              value={zoom}
              onChange={(e) => onZoomChange(parseFloat(e.target.value))}
              className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-neutral-400">
              <span>50%</span>
              <span>100%</span>
              <span>200%</span>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #3b82f6;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
};

export default MobilePreviewControls;