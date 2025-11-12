import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import DataPersistenceService, { type ResumeMetadata, type StoredResumeData } from '../services/dataPersistenceService';

// Enhanced history entry with metadata
interface HistoryEntry<T> {
  data: T;
  timestamp: Date;
  description?: string;
  fieldChanged?: string;
}

// Configuration options for the enhanced history state
interface HistoryConfig {
  maxHistorySize?: number;
  autoSaveEnabled?: boolean;
  compressionThreshold?: number;
  enableFieldTracking?: boolean;
}

// A more sophisticated deep equality check
const isEqual = (a: any, b: any): boolean => {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== typeof b) return false;
  
  if (typeof a === 'object') {
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    
    if (keysA.length !== keysB.length) return false;
    
    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!isEqual(a[key], b[key])) return false;
    }
    
    return true;
  }
  
  return false;
};

export const useEnhancedHistoryState = <T>(
  initialState: T,
  config: HistoryConfig = {}
) => {
  const {
    maxHistorySize = 50,
    autoSaveEnabled = true,
    compressionThreshold = 20,
    enableFieldTracking = true
  } = config;

  const persistenceService = DataPersistenceService.getInstance();
  const [history, setHistory] = useState<HistoryEntry<T>[]>([{
    data: initialState,
    timestamp: new Date(),
    description: 'Initial state'
  }]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [metadata, setMetadata] = useState<ResumeMetadata | undefined>();
  
  // Track the last field that was changed for better undo/redo descriptions
  const lastChangedField = useRef<string | undefined>();
  
  // Load persisted data on initialization
  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        const storedData = persistenceService.loadResumeData();
        if (storedData) {
          setHistory([{
            data: storedData.data as T,
            timestamp: storedData.metadata.lastModified,
            description: 'Loaded from storage'
          }]);
          setCurrentIndex(0);
          setMetadata(storedData.metadata);
        }
      } catch (error) {
        console.error('Failed to load persisted data:', error);
      }
    };

    loadPersistedData();
  }, []);

  const state = useMemo(() => history[currentIndex]?.data, [history, currentIndex]);
  const currentEntry = useMemo(() => history[currentIndex], [history, currentIndex]);

  // Compress history when it gets too large
  const compressHistory = useCallback((historyArray: HistoryEntry<T>[]): HistoryEntry<T>[] => {
    if (historyArray.length <= compressionThreshold) {
      return historyArray;
    }

    // Keep the first entry, last few entries, and some evenly spaced entries in between
    const compressed: HistoryEntry<T>[] = [];
    const keepRecent = 10; // Keep last 10 entries
    const keepSpaced = 5; // Keep 5 evenly spaced entries from the middle
    
    // Always keep the first entry
    compressed.push(historyArray[0]);
    
    // Keep some evenly spaced entries from the middle
    const middleStart = 1;
    const middleEnd = historyArray.length - keepRecent;
    const step = Math.max(1, Math.floor((middleEnd - middleStart) / keepSpaced));
    
    for (let i = middleStart; i < middleEnd; i += step) {
      if (compressed.length < keepSpaced + 1) {
        compressed.push(historyArray[i]);
      }
    }
    
    // Keep the most recent entries
    const recentStart = Math.max(middleEnd, compressed.length);
    for (let i = recentStart; i < historyArray.length; i++) {
      compressed.push(historyArray[i]);
    }
    
    return compressed;
  }, [compressionThreshold]);

  // Detect which field changed between two states
  const detectChangedField = useCallback((oldState: T, newState: T): string | undefined => {
    if (!enableFieldTracking || typeof oldState !== 'object' || typeof newState !== 'object') {
      return undefined;
    }

    const oldObj = oldState as Record<string, any>;
    const newObj = newState as Record<string, any>;
    
    for (const key in newObj) {
      if (!isEqual(oldObj[key], newObj[key])) {
        return key;
      }
    }
    
    return undefined;
  }, [enableFieldTracking]);

  const setState = useCallback((
    action: T | ((prevState: T) => T),
    description?: string
  ) => {
    const newState = typeof action === 'function' 
      ? (action as (prevState: T) => T)(state) 
      : action;
    
    // Do nothing if the state hasn't changed
    if (isEqual(newState, state)) {
      return;
    }

    // Detect which field changed
    const changedField = detectChangedField(state, newState);
    lastChangedField.current = changedField;

    // Generate description if not provided
    const entryDescription = description || 
      (changedField ? `Updated ${changedField}` : 'State updated');

    // When a new state is set, discard any "redo" history
    const newHistory = history.slice(0, currentIndex + 1);
    
    // Add new entry
    const newEntry: HistoryEntry<T> = {
      data: newState,
      timestamp: new Date(),
      description: entryDescription,
      fieldChanged: changedField
    };
    
    newHistory.push(newEntry);
    
    // Compress history if it's getting too large
    const finalHistory = newHistory.length > maxHistorySize 
      ? compressHistory(newHistory)
      : newHistory;
    
    setHistory(finalHistory);
    setCurrentIndex(finalHistory.length - 1);

    // Auto-save if enabled
    if (autoSaveEnabled) {
      persistenceService.autoSave(newState as any, metadata);
    }
  }, [
    currentIndex, 
    history, 
    state, 
    maxHistorySize, 
    compressHistory, 
    detectChangedField, 
    autoSaveEnabled, 
    metadata,
    persistenceService
  ]);

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      
      // Auto-save the undone state if enabled
      if (autoSaveEnabled) {
        const undoneState = history[newIndex].data;
        persistenceService.autoSave(undoneState as any, metadata);
      }
    }
  }, [currentIndex, history, autoSaveEnabled, metadata, persistenceService]);

  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      
      // Auto-save the redone state if enabled
      if (autoSaveEnabled) {
        const redoneState = history[newIndex].data;
        persistenceService.autoSave(redoneState as any, metadata);
      }
    }
  }, [currentIndex, history.length, autoSaveEnabled, metadata, persistenceService]);

  const jumpToHistoryEntry = useCallback((index: number) => {
    if (index >= 0 && index < history.length) {
      setCurrentIndex(index);
      
      // Auto-save the jumped-to state if enabled
      if (autoSaveEnabled) {
        const jumpedState = history[index].data;
        persistenceService.autoSave(jumpedState as any, metadata);
      }
    }
  }, [history.length, autoSaveEnabled, metadata, persistenceService]);

  const createManualBackup = useCallback((reason?: string) => {
    if (metadata) {
      persistenceService.createBackup(
        state as any, 
        metadata, 
        'manual'
      );
    }
  }, [state, metadata, persistenceService]);

  const clearHistory = useCallback(() => {
    const currentState = state;
    setHistory([{
      data: currentState,
      timestamp: new Date(),
      description: 'History cleared'
    }]);
    setCurrentIndex(0);
  }, [state]);

  // Computed properties
  const canUndo = currentIndex > 0;
  const canRedo = currentIndex < history.length - 1;
  const historySize = history.length;
  const undoDescription = canUndo ? history[currentIndex - 1]?.description : undefined;
  const redoDescription = canRedo ? history[currentIndex + 1]?.description : undefined;

  // Get history summary for debugging or UI display
  const getHistorySummary = useCallback(() => {
    return history.map((entry, index) => ({
      index,
      description: entry.description,
      timestamp: entry.timestamp,
      fieldChanged: entry.fieldChanged,
      isCurrent: index === currentIndex
    }));
  }, [history, currentIndex]);

  return {
    state,
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
    jumpToHistoryEntry,
    createManualBackup,
    clearHistory,
    
    // Enhanced properties
    currentEntry,
    historySize,
    undoDescription,
    redoDescription,
    getHistorySummary,
    metadata,
    
    // Persistence methods
    saveManually: () => {
      if (state && metadata) {
        persistenceService.saveResumeData(state as any, metadata);
      }
    },
    
    // History navigation helpers
    canJumpTo: (index: number) => index >= 0 && index < history.length,
    getHistoryEntry: (index: number) => history[index],
  };
};

export default useEnhancedHistoryState;