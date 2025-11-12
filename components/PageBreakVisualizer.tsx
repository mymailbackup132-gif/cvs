import React, { useRef, useEffect, useState, useMemo } from 'react';

interface PageBreakVisualizerProps {
  children: React.ReactNode;
  paperSize?: 'A4' | 'Letter';
  margins?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  showPageBreaks?: boolean;
  zoom?: number;
  onPageCountChange?: (pageCount: number) => void;
  className?: string;
}

interface PageBreakInfo {
  pageNumber: number;
  breakPosition: number;
  isOrphan: boolean;
  isWidow: boolean;
  contentOverflow: boolean;
}

// A4 dimensions in pixels at 96 DPI (standard web DPI)
const PAPER_DIMENSIONS = {
  A4: {
    width: 794, // 210mm at 96 DPI
    height: 1123, // 297mm at 96 DPI
  },
  Letter: {
    width: 816, // 8.5 inches at 96 DPI
    height: 1056, // 11 inches at 96 DPI
  }
};

const DEFAULT_MARGINS = {
  top: 72, // 0.75 inches at 96 DPI
  right: 72,
  bottom: 72,
  left: 72,
};

const PageBreakVisualizer: React.FC<PageBreakVisualizerProps> = ({
  children,
  paperSize = 'A4',
  margins = DEFAULT_MARGINS,
  showPageBreaks = true,
  zoom = 1,
  onPageCountChange,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [pageBreaks, setPageBreaks] = useState<PageBreakInfo[]>([]);
  const [contentHeight, setContentHeight] = useState(0);

  const paperDimensions = PAPER_DIMENSIONS[paperSize];
  const contentAreaHeight = paperDimensions.height - margins.top - margins.bottom;
  const contentAreaWidth = paperDimensions.width - margins.left - margins.right;

  // Calculate page breaks based on content height
  const calculatePageBreaks = useMemo(() => {
    if (!contentHeight || contentHeight === 0) return [];

    const breaks: PageBreakInfo[] = [];
    const totalPages = Math.ceil(contentHeight / contentAreaHeight);
    
    for (let page = 1; page < totalPages; page++) {
      const breakPosition = page * contentAreaHeight;
      breaks.push({
        pageNumber: page,
        breakPosition,
        isOrphan: false, // Will be calculated based on actual content
        isWidow: false,  // Will be calculated based on actual content
        contentOverflow: breakPosition < contentHeight,
      });
    }

    return breaks;
  }, [contentHeight, contentAreaHeight]);

  // Detect orphans and widows in the content
  const detectOrphansAndWidows = () => {
    if (!contentRef.current) return;

    const elements = contentRef.current.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li, div');
    const updatedBreaks = [...calculatePageBreaks];

    elements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const containerRect = contentRef.current!.getBoundingClientRect();
      const elementTop = rect.top - containerRect.top;
      const elementBottom = elementTop + rect.height;

      // Check for orphans (single line at bottom of page)
      updatedBreaks.forEach((breakInfo) => {
        const pageBottom = breakInfo.breakPosition;
        const pageTop = breakInfo.breakPosition - contentAreaHeight;

        // Element starts near page bottom (potential orphan)
        if (elementTop > pageBottom - 30 && elementTop < pageBottom) {
          breakInfo.isOrphan = true;
        }

        // Element ends near page top (potential widow)
        if (elementBottom > pageTop && elementBottom < pageTop + 30) {
          breakInfo.isWidow = true;
        }
      });
    });

    setPageBreaks(updatedBreaks);
  };

  // Update content height when content changes
  useEffect(() => {
    if (!contentRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContentHeight(entry.contentRect.height);
      }
    });

    resizeObserver.observe(contentRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [children]);

  // Update page breaks when content height changes
  useEffect(() => {
    setPageBreaks(calculatePageBreaks);
    detectOrphansAndWidows();
  }, [calculatePageBreaks]);

  // Notify parent of page count changes
  useEffect(() => {
    const pageCount = Math.ceil(contentHeight / contentAreaHeight) || 1;
    onPageCountChange?.(pageCount);
  }, [contentHeight, contentAreaHeight, onPageCountChange]);

  const totalPages = Math.ceil(contentHeight / contentAreaHeight) || 1;

  // Detect if we're on mobile
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Adjust dimensions for mobile
  const mobileScale = isMobile ? 0.7 : 1;
  const adjustedWidth = paperDimensions.width * mobileScale;
  const adjustedHeight = paperDimensions.height * mobileScale;

  return (
    <div 
      ref={containerRef}
      className={`relative bg-gray-100 p-2 sm:p-4 ${className}`}
      style={{ 
        transform: `scale(${zoom})`,
        transformOrigin: 'top left',
        width: isMobile ? '100%' : `${paperDimensions.width + 32}px`,
        minWidth: isMobile ? '100%' : 'auto',
      }}
    >
      {/* Paper pages */}
      {Array.from({ length: totalPages }, (_, index) => (
        <div
          key={index}
          className="relative bg-white shadow-lg mb-2 sm:mb-4 last:mb-0 mx-auto"
          style={{
            width: isMobile ? '100%' : `${paperDimensions.width}px`,
            height: isMobile ? `${adjustedHeight}px` : `${paperDimensions.height}px`,
            maxWidth: isMobile ? `${adjustedWidth}px` : 'none',
            aspectRatio: isMobile ? '210/297' : 'auto',
          }}
        >
          {/* Page number indicator */}
          <div className="absolute top-1 right-1 sm:top-2 sm:right-2 text-xs text-gray-400 font-mono">
            Page {index + 1} of {totalPages}
          </div>

          {/* Margin guides (visible when showPageBreaks is true) */}
          {showPageBreaks && (
            <div
              className="absolute border border-dashed border-blue-200 pointer-events-none"
              style={{
                top: isMobile ? `${margins.top * mobileScale}px` : `${margins.top}px`,
                left: isMobile ? `${margins.left * mobileScale}px` : `${margins.left}px`,
                right: isMobile ? `${margins.right * mobileScale}px` : `${margins.right}px`,
                bottom: isMobile ? `${margins.bottom * mobileScale}px` : `${margins.bottom}px`,
              }}
            />
          )}
        </div>
      ))}

      {/* Content overlay */}
      <div
        className="absolute top-2 left-2 sm:top-4 sm:left-4"
        style={{
          width: isMobile ? '100%' : `${paperDimensions.width}px`,
          maxWidth: isMobile ? `${adjustedWidth}px` : 'none',
          left: isMobile ? '50%' : '16px',
          transform: isMobile ? 'translateX(-50%)' : 'none',
        }}
      >
        <div
          ref={contentRef}
          className="relative"
          style={{
            marginTop: isMobile ? `${margins.top * mobileScale}px` : `${margins.top}px`,
            marginLeft: isMobile ? `${margins.left * mobileScale}px` : `${margins.left}px`,
            marginRight: isMobile ? `${margins.right * mobileScale}px` : `${margins.right}px`,
            width: isMobile ? `calc(100% - ${(margins.left + margins.right) * mobileScale}px)` : `${contentAreaWidth}px`,
          }}
        >
          {children}
        </div>

        {/* Page break indicators */}
        {showPageBreaks && pageBreaks.map((breakInfo) => (
          <div key={breakInfo.pageNumber}>
            {/* Page break line */}
            <div
              className="absolute left-0 right-0 border-t-2 border-dashed border-red-400 pointer-events-none z-10"
              style={{
                top: `${margins.top + breakInfo.breakPosition}px`,
              }}
            >
              <div className="absolute -top-3 right-0 bg-red-400 text-white text-xs px-2 py-1 rounded">
                Page Break
              </div>
            </div>

            {/* Orphan/Widow warnings */}
            {(breakInfo.isOrphan || breakInfo.isWidow) && (
              <div
                className="absolute left-0 bg-yellow-100 border-l-4 border-yellow-400 p-2 text-xs text-yellow-800 z-20"
                style={{
                  top: `${margins.top + breakInfo.breakPosition - 40}px`,
                  width: '200px',
                }}
              >
                {breakInfo.isOrphan && <div>⚠️ Orphan detected</div>}
                {breakInfo.isWidow && <div>⚠️ Widow detected</div>}
              </div>
            )}
          </div>
        ))}

        {/* Content overflow warning */}
        {contentHeight > totalPages * contentAreaHeight && (
          <div className="absolute bottom-0 left-0 right-0 bg-red-100 border border-red-400 p-2 text-sm text-red-800 rounded">
            ⚠️ Content overflow detected. Consider reducing content or adjusting formatting.
          </div>
        )}
      </div>
    </div>
  );
};

export default PageBreakVisualizer;