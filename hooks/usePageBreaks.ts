import { useState, useCallback, useMemo } from 'react';

export interface PageBreakSettings {
  paperSize: 'A4' | 'Letter';
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  showPageBreaks: boolean;
  zoom: number;
  viewMode: 'single' | 'multi';
}

export interface PageBreakState {
  pageCount: number;
  contentHeight: number;
  hasOverflow: boolean;
  hasOrphans: boolean;
  hasWidows: boolean;
}

const DEFAULT_SETTINGS: PageBreakSettings = {
  paperSize: 'A4',
  margins: {
    top: 72, // 0.75 inches at 96 DPI
    right: 72,
    bottom: 72,
    left: 72,
  },
  showPageBreaks: true,
  zoom: 1,
  viewMode: 'multi',
};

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

export const usePageBreaks = (initialSettings?: Partial<PageBreakSettings>) => {
  const [settings, setSettings] = useState<PageBreakSettings>({
    ...DEFAULT_SETTINGS,
    ...initialSettings,
  });

  const [state, setState] = useState<PageBreakState>({
    pageCount: 1,
    contentHeight: 0,
    hasOverflow: false,
    hasOrphans: false,
    hasWidows: false,
  });

  const paperDimensions = useMemo(() => 
    PAPER_DIMENSIONS[settings.paperSize], 
    [settings.paperSize]
  );

  const contentAreaHeight = useMemo(() => 
    paperDimensions.height - settings.margins.top - settings.margins.bottom,
    [paperDimensions.height, settings.margins.top, settings.margins.bottom]
  );

  const contentAreaWidth = useMemo(() => 
    paperDimensions.width - settings.margins.left - settings.margins.right,
    [paperDimensions.width, settings.margins.left, settings.margins.right]
  );

  const updateSettings = useCallback((newSettings: Partial<PageBreakSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  const updateState = useCallback((newState: Partial<PageBreakState>) => {
    setState(prev => ({ ...prev, ...newState }));
  }, []);

  const togglePageBreaks = useCallback(() => {
    setSettings(prev => ({ ...prev, showPageBreaks: !prev.showPageBreaks }));
  }, []);

  const setZoom = useCallback((zoom: number) => {
    const clampedZoom = Math.max(0.25, Math.min(2, zoom));
    setSettings(prev => ({ ...prev, zoom: clampedZoom }));
  }, []);

  const setPaperSize = useCallback((paperSize: 'A4' | 'Letter') => {
    setSettings(prev => ({ ...prev, paperSize }));
  }, []);

  const setViewMode = useCallback((viewMode: 'single' | 'multi') => {
    setSettings(prev => ({ ...prev, viewMode }));
  }, []);

  const setMargins = useCallback((margins: Partial<PageBreakSettings['margins']>) => {
    setSettings(prev => ({ 
      ...prev, 
      margins: { ...prev.margins, ...margins }
    }));
  }, []);

  const onPageCountChange = useCallback((pageCount: number) => {
    setState(prev => ({ ...prev, pageCount }));
  }, []);

  const resetToDefaults = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    setState({
      pageCount: 1,
      contentHeight: 0,
      hasOverflow: false,
      hasOrphans: false,
      hasWidows: false,
    });
  }, []);

  return {
    settings,
    state,
    paperDimensions,
    contentAreaHeight,
    contentAreaWidth,
    updateSettings,
    updateState,
    togglePageBreaks,
    setZoom,
    setPaperSize,
    setViewMode,
    setMargins,
    onPageCountChange,
    resetToDefaults,
  };
};

export default usePageBreaks;