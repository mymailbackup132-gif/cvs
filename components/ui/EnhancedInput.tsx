import React, { useState, useRef, useEffect, useCallback } from 'react';
import { autoCompletionService, LocationSuggestion } from '../../services/autoCompletionService';
import { validationRulesEngine, FieldType, ValidationContext } from '../../services/validationRulesEngine';

export interface ValidationRule {
  type: 'required' | 'email' | 'url' | 'phone' | 'length' | 'pattern';
  params?: any;
  message: string;
  severity?: 'error' | 'warning';
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

interface EnhancedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
  validation?: ValidationRule[];
  debounceMs?: number;
  autoComplete?: 'company' | 'role' | 'skill' | 'location' | 'industry' | 'none';
  autoCompleteContext?: {
    industry?: string;
    category?: string;
    role?: string;
  };
  showValidation?: boolean;
  onValidationChange?: (result: ValidationResult) => void;
  className?: string;
  fieldName?: string; // For validation rules engine
  fieldType?: FieldType; // For validation rules engine
  validationContext?: ValidationContext; // Additional context for validation
  showGuidance?: boolean; // Show field guidance and examples
  realTimeValidation?: boolean; // Enable real-time validation feedback
}

const EnhancedInput: React.FC<EnhancedInputProps> = ({
  label,
  id,
  value,
  onChange,
  suggestions = [],
  validation = [],
  debounceMs = 300,
  autoComplete = 'none',
  autoCompleteContext = {},
  showValidation = true,
  onValidationChange,
  className = '',
  required = false,
  placeholder,
  type = 'text',
  fieldName,
  fieldType,
  validationContext,
  showGuidance = false,
  realTimeValidation = true,
  ...props
}) => {
  const [localValue, setLocalValue] = useState(value);
  const [autoSuggestions, setAutoSuggestions] = useState<string[]>([]);
  const [locationSuggestions, setLocationSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [validationResult, setValidationResult] = useState<ValidationResult>({ isValid: true, errors: [], warnings: [] });
  const [isFocused, setIsFocused] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [fieldGuidance, setFieldGuidance] = useState<{
    placeholder: string;
    helpText: string;
    examples: string[];
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();
  const validationDebounceRef = useRef<NodeJS.Timeout>();

  // Sanitize and normalize input using validation rules engine
  const sanitizeInput = useCallback((input: string): string => {
    if (fieldName) {
      return validationRulesEngine.sanitizeValue(fieldName, input);
    }
    
    // Fallback to basic sanitization
    let sanitized = input.replace(/[<>]/g, '');
    sanitized = sanitized.replace(/\s+/g, ' ').trim();
    
    // Type-specific normalization
    if (type === 'email') {
      sanitized = sanitized.toLowerCase();
    } else if (type === 'url') {
      sanitized = sanitized.toLowerCase();
      if (sanitized && !sanitized.startsWith('http://') && !sanitized.startsWith('https://')) {
        sanitized = `https://${sanitized}`;
      }
    } else if (type === 'tel') {
      sanitized = sanitized.replace(/[^\d+\-() ]/g, '');
    }
    
    return sanitized;
  }, [type, fieldName]);

  // Enhanced validation logic using validation rules engine
  const validateInput = useCallback((inputValue: string): ValidationResult => {
    // Use validation rules engine if fieldName is provided
    if (fieldName) {
      const context: ValidationContext = {
        fieldName,
        fieldType: fieldType || 'text',
        ...validationContext
      };
      return validationRulesEngine.validateField(fieldName, inputValue, context);
    }
    
    // Fallback to legacy validation
    const errors: string[] = [];
    const warnings: string[] = [];
    
    for (const rule of validation) {
      switch (rule.type) {
        case 'required':
          if (!inputValue.trim()) {
            errors.push(rule.message || 'This field is required');
          }
          break;
          
        case 'email':
          if (inputValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputValue)) {
            errors.push(rule.message || 'Please enter a valid email address');
          }
          break;
          
        case 'url':
          if (inputValue) {
            try {
              new URL(inputValue);
            } catch {
              errors.push(rule.message || 'Please enter a valid URL');
            }
          }
          break;
          
        case 'phone':
          if (inputValue && !/^[\d+\-() ]{10,}$/.test(inputValue)) {
            errors.push(rule.message || 'Please enter a valid phone number');
          }
          break;
          
        case 'length':
          const { min, max } = rule.params || {};
          if (min && inputValue.length < min) {
            errors.push(rule.message || `Minimum length is ${min} characters`);
          }
          if (max && inputValue.length > max) {
            errors.push(rule.message || `Maximum length is ${max} characters`);
          }
          break;
          
        case 'pattern':
          if (inputValue && rule.params?.pattern && !rule.params.pattern.test(inputValue)) {
            errors.push(rule.message || 'Invalid format');
          }
          break;
      }
    }
    
    return { isValid: errors.length === 0, errors, warnings };
  }, [validation, fieldName, fieldType, validationContext]);

  // Debounced validation with real-time option
  const debouncedValidation = useCallback((inputValue: string) => {
    if (validationDebounceRef.current) {
      clearTimeout(validationDebounceRef.current);
    }
    
    const delay = realTimeValidation ? 150 : 500;
    
    validationDebounceRef.current = setTimeout(() => {
      const result = validateInput(inputValue);
      setValidationResult(result);
      onValidationChange?.(result);
    }, delay);
  }, [validateInput, onValidationChange, realTimeValidation]);

  // Fetch auto-completion suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query.trim() || autoComplete === 'none') {
      setAutoSuggestions([]);
      setLocationSuggestions([]);
      return;
    }

    try {
      switch (autoComplete) {
        case 'company':
          const companies = await autoCompletionService.getCompanySuggestions(query);
          setAutoSuggestions(companies);
          break;
          
        case 'role':
          const roles = await autoCompletionService.getJobTitleSuggestions(
            query, 
            (autoCompleteContext as any)?.industry
          );
          setAutoSuggestions(roles);
          break;
          
        case 'skill':
          const skills = await autoCompletionService.getSkillSuggestions(
            query, 
            (autoCompleteContext as any)?.category
          );
          setAutoSuggestions(skills);
          break;
          
        case 'location':
          const locations = await autoCompletionService.getLocationSuggestions(query);
          setLocationSuggestions(locations);
          break;
          
        case 'industry':
          const industries = await autoCompletionService.getIndustrySuggestions(query);
          setAutoSuggestions(industries);
          break;
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setAutoSuggestions([]);
      setLocationSuggestions([]);
    }
  }, [autoComplete, autoCompleteContext]);

  // Debounced onChange handler
  const debouncedOnChange = useCallback((inputValue: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    
    debounceRef.current = setTimeout(() => {
      const sanitized = sanitizeInput(inputValue);
      onChange(sanitized);
      fetchSuggestions(sanitized);
    }, debounceMs);
  }, [onChange, sanitizeInput, fetchSuggestions, debounceMs]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setLocalValue(newValue);
    setIsDirty(true);
    setSelectedIndex(-1);
    
    debouncedOnChange(newValue);
    
    // Trigger validation immediately if field is dirty
    if (isDirty || newValue !== value) {
      debouncedValidation(newValue);
    }
    
    // Show suggestions if there's input and auto-completion is enabled
    if (newValue.trim() && autoComplete !== 'none') {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  // Handle suggestion selection
  const handleSuggestionSelect = (suggestion: string | LocationSuggestion) => {
    const selectedValue = typeof suggestion === 'string' ? suggestion : suggestion.display;
    setLocalValue(selectedValue);
    onChange(selectedValue);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) return;
    
    const allSuggestions = autoComplete === 'location' ? locationSuggestions : autoSuggestions;
    
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : prev
        );
        break;
        
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
        
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < allSuggestions.length) {
          handleSuggestionSelect(allSuggestions[selectedIndex]);
        }
        break;
        
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  // Handle focus and blur
  const handleFocus = () => {
    setIsFocused(true);
    if (localValue.trim() && autoComplete !== 'none') {
      setShowSuggestions(true);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    setIsDirty(true); // Mark field as dirty on blur
    // Delay hiding suggestions to allow for clicks
    setTimeout(() => setShowSuggestions(false), 150);
    
    // Trigger validation on blur
    const result = validateInput(localValue);
    setValidationResult(result);
    onValidationChange?.(result);
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update local value when prop value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Initialize field guidance
  useEffect(() => {
    if (showGuidance && (fieldName || fieldType)) {
      const guidance = validationRulesEngine.getFieldGuidance(fieldName || '', fieldType);
      setFieldGuidance(guidance);
    }
  }, [showGuidance, fieldName, fieldType]);

  // Cleanup timeouts
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (validationDebounceRef.current) clearTimeout(validationDebounceRef.current);
    };
  }, []);

  const hasErrors = showValidation && isDirty && !validationResult.isValid;
  const hasWarnings = showValidation && isDirty && validationResult.warnings && validationResult.warnings.length > 0;
  const allSuggestions = autoComplete === 'location' ? locationSuggestions : autoSuggestions;
  const combinedSuggestions = [...suggestions, ...allSuggestions];
  
  // Use field guidance placeholder if available
  const effectivePlaceholder = placeholder || (fieldGuidance?.placeholder) || '';

  // Determine appropriate input mode and keyboard type for mobile
  const getInputMode = (): string => {
    switch (type) {
      case 'email':
        return 'email';
      case 'tel':
        return 'tel';
      case 'url':
        return 'url';
      case 'number':
        return 'numeric';
      default:
        return 'text';
    }
  };

  const getKeyboardType = (): string => {
    switch (type) {
      case 'email':
        return 'email-address';
      case 'tel':
        return 'phone-pad';
      case 'url':
        return 'url';
      case 'number':
        return 'numeric';
      default:
        return 'default';
    }
  };

  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="block text-base font-medium text-neutral-700 mb-2 sm:text-sm sm:mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <input
        ref={inputRef}
        id={id}
        type={type}
        value={localValue}
        onChange={handleInputChange}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={effectivePlaceholder}
        inputMode={getInputMode() as any}
        // @ts-ignore - React doesn't have types for these mobile-specific attributes
        enterKeyHint="next"
        autoCapitalize={type === 'email' || type === 'url' ? 'none' : 'sentences'}
        autoCorrect={type === 'email' || type === 'url' ? 'off' : 'on'}
        spellCheck={type === 'email' || type === 'url' || type === 'tel' ? false : true}
        className={`
          block w-full px-4 py-4 text-base bg-white border rounded-lg shadow-sm 
          placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-offset-0 
          transition-colors touch-manipulation
          sm:px-3 sm:py-2 sm:text-sm sm:rounded-md
          ${hasErrors
            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
            : 'border-neutral-300 focus:border-primary-500 focus:ring-primary-500'
          }
        `}
        {...props}
      />

      {/* Field Guidance */}
      {showGuidance && fieldGuidance && !isFocused && !isDirty && (
        <div className="mt-1 text-xs text-gray-500">
          <p>{fieldGuidance.helpText}</p>
          {fieldGuidance.examples.length > 0 && (
            <p className="mt-1">
              <span className="font-medium">Examples:</span> {fieldGuidance.examples.join(', ')}
            </p>
          )}
        </div>
      )}

      {/* Validation Errors */}
      {hasErrors && (
        <div className="mt-1">
          {validationResult.errors.map((error, index) => (
            <div key={`error-${index}`} className="flex items-start space-x-1">
              <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-red-600">{error}</p>
            </div>
          ))}
        </div>
      )}

      {/* Validation Warnings */}
      {hasWarnings && !hasErrors && (
        <div className="mt-1">
          {validationResult.warnings?.map((warning, index) => (
            <div key={`warning-${index}`} className="flex items-start space-x-1">
              <svg className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="text-sm text-yellow-600">{warning}</p>
            </div>
          ))}
        </div>
      )}

      {/* Auto-completion Suggestions - Mobile Optimized */}
      {showSuggestions && combinedSuggestions.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto"
        >
          {combinedSuggestions.map((suggestion, index) => {
            const displayText = typeof suggestion === 'string' ? suggestion : suggestion.display;
            const isSelected = index === selectedIndex;
            
            return (
              <button
                key={index}
                type="button"
                onClick={() => handleSuggestionSelect(suggestion)}
                className={`
                  w-full px-4 py-4 text-left text-base hover:bg-gray-100 focus:bg-gray-100 
                  focus:outline-none transition-colors touch-manipulation
                  sm:px-3 sm:py-2 sm:text-sm
                  ${isSelected ? 'bg-blue-100 text-blue-900' : 'text-gray-900'}
                  ${index === 0 ? 'rounded-t-lg' : ''}
                  ${index === combinedSuggestions.length - 1 ? 'rounded-b-lg' : ''}
                `}
              >
                <div className="flex items-center justify-between">
                  <span className="truncate">{displayText}</span>
                  {typeof suggestion !== 'string' && suggestion.city && (
                    <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                      {suggestion.city}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EnhancedInput;