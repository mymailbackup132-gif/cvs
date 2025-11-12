import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook for debouncing values
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * Hook for debounced callbacks
 */
export function useDebouncedCallback<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const callbackRef = useRef(callback);
  const timeoutRef = useRef<NodeJS.Timeout>();

  // Update callback ref when callback changes
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const debouncedCallback = useCallback(
    (...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    },
    [delay]
  ) as T;

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return debouncedCallback;
}

/**
 * Hook for input handling with debouncing and validation
 */
export function useEnhancedInput(
  initialValue: string,
  onChange: (value: string) => void,
  options: {
    debounceMs?: number;
    sanitize?: (value: string) => string;
    validate?: (value: string) => boolean;
  } = {}
) {
  const { debounceMs = 300, sanitize, validate } = options;
  
  const [localValue, setLocalValue] = useState(initialValue);
  const [isValid, setIsValid] = useState(true);
  const [isDirty, setIsDirty] = useState(false);

  // Debounced onChange handler
  const debouncedOnChange = useDebouncedCallback((value: string) => {
    let processedValue = value;
    
    // Apply sanitization if provided
    if (sanitize) {
      processedValue = sanitize(processedValue);
    }
    
    // Apply validation if provided
    if (validate) {
      const validationResult = validate(processedValue);
      setIsValid(validationResult);
    }
    
    onChange(processedValue);
  }, debounceMs);

  const handleChange = useCallback((value: string) => {
    setLocalValue(value);
    setIsDirty(true);
    debouncedOnChange(value);
  }, [debouncedOnChange]);

  // Update local value when initial value changes
  useEffect(() => {
    setLocalValue(initialValue);
  }, [initialValue]);

  return {
    value: localValue,
    onChange: handleChange,
    isValid,
    isDirty
  };
}

/**
 * Hook for managing form state with auto-save
 */
export function useAutoSave<T>(
  data: T,
  saveFunction: (data: T) => void | Promise<void>,
  options: {
    delay?: number;
    enabled?: boolean;
  } = {}
) {
  const { delay = 1000, enabled = true } = options;
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  
  const debouncedSave = useDebouncedCallback(async (dataToSave: T) => {
    if (!enabled) return;
    
    setIsSaving(true);
    try {
      await saveFunction(dataToSave);
      setLastSaved(new Date());
    } catch (error) {
      console.error('Auto-save failed:', error);
    } finally {
      setIsSaving(false);
    }
  }, delay);

  useEffect(() => {
    debouncedSave(data);
  }, [data, debouncedSave]);

  return {
    isSaving,
    lastSaved
  };
}