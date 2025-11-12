import React from 'react';

interface ResponsiveFormLayoutProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface FormSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

interface FormRowProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface FormGroupProps {
  children: React.ReactNode;
  span?: 1 | 2 | 3 | 4;
  className?: string;
}

const ResponsiveFormLayout: React.FC<ResponsiveFormLayoutProps> = ({
  children,
  columns = 1,
  gap = 'md',
  className = ''
}) => {
  const gapClasses = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8'
  };

  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
  };

  return (
    <div className={`grid ${columnClasses[columns]} ${gapClasses[gap]} ${className}`}>
      {children}
    </div>
  );
};

const FormSection: React.FC<FormSectionProps> = ({
  title,
  description,
  children,
  className = ''
}) => {
  return (
    <div className={`space-y-6 lg:space-y-8 ${className}`}>
      <div className="border-b border-neutral-200 pb-4 lg:pb-6">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-neutral-900 leading-tight">{title}</h2>
        {description && (
          <p className="text-sm sm:text-base lg:text-lg text-neutral-600 mt-2 lg:mt-3 leading-relaxed max-w-3xl">{description}</p>
        )}
      </div>
      <div className="space-y-6 lg:space-y-8">
        {children}
      </div>
    </div>
  );
};

const FormRow: React.FC<FormRowProps> = ({
  children,
  columns = 2,
  gap = 'md',
  className = ''
}) => {
  const gapClasses = {
    sm: 'gap-3 sm:gap-4',
    md: 'gap-4 sm:gap-5 lg:gap-6',
    lg: 'gap-5 sm:gap-6 lg:gap-8'
  };

  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
  };

  return (
    <div className={`grid ${columnClasses[columns]} ${gapClasses[gap]} ${className}`}>
      {children}
    </div>
  );
};

const FormGroup: React.FC<FormGroupProps> = ({
  children,
  span = 1,
  className = ''
}) => {
  const spanClasses = {
    1: 'col-span-1',
    2: 'col-span-1 sm:col-span-2',
    3: 'col-span-1 sm:col-span-2 lg:col-span-3',
    4: 'col-span-1 sm:col-span-2 lg:col-span-4'
  };

  return (
    <div className={`${spanClasses[span]} ${className}`}>
      {children}
    </div>
  );
};

// Mobile-optimized form container
interface MobileFormContainerProps {
  children: React.ReactNode;
  className?: string;
}

const MobileFormContainer: React.FC<MobileFormContainerProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`
      px-4 py-4
      sm:px-6 sm:py-6 
      md:px-8 md:py-8
      lg:px-0 lg:py-0
      max-w-none lg:max-w-4xl mx-auto
      ${className}
    `}>
      {children}
    </div>
  );
};

// Collapsible section for mobile
interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  title,
  children,
  defaultOpen = true,
  className = ''
}) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  return (
    <div className={`border border-neutral-200 rounded-lg ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 text-left font-medium text-neutral-900 bg-neutral-50 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-inset rounded-t-lg flex items-center justify-between"
      >
        <span>{title}</span>
        <svg
          className={`w-5 h-5 transform transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <div className="p-4 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
};

// Responsive input wrapper that handles different screen sizes
interface ResponsiveInputWrapperProps {
  children: React.ReactNode;
  label?: string;
  required?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const ResponsiveInputWrapper: React.FC<ResponsiveInputWrapperProps> = ({
  children,
  label,
  required = false,
  fullWidth = false,
  className = ''
}) => {
  return (
    <div className={`
      ${fullWidth ? 'w-full' : 'w-full sm:w-auto'}
      ${className}
    `}>
      {label && (
        <label className="block text-sm font-medium text-neutral-700 mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
    </div>
  );
};

// Touch-optimized button for mobile with enhanced touch support
interface TouchButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: React.ReactNode;
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const TouchButton: React.FC<TouchButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  loading = false,
  icon,
  iconPosition = 'left',
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses = 'font-medium rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 touch-manipulation active:scale-95 select-none shadow-sm';
  
  const variantClasses = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 active:bg-primary-800 shadow-primary-200',
    secondary: 'bg-white text-neutral-700 border border-neutral-300 hover:bg-neutral-50 focus:ring-primary-500 active:bg-neutral-100 shadow-neutral-200',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 active:bg-red-800 shadow-red-200',
    ghost: 'text-neutral-700 hover:bg-neutral-100 focus:ring-primary-500 active:bg-neutral-200 shadow-none'
  };
  
  const sizeClasses = {
    sm: 'px-4 py-3 text-sm min-h-[44px] sm:min-h-[40px] lg:px-3 lg:py-2 lg:text-xs lg:min-h-[36px]',
    md: 'px-5 py-4 text-base min-h-[48px] sm:px-4 sm:py-3 sm:text-sm sm:min-h-[44px] lg:px-4 lg:py-2.5 lg:text-sm lg:min-h-[40px]',
    lg: 'px-6 py-4 text-lg min-h-[52px] sm:px-5 sm:py-3.5 sm:text-base sm:min-h-[48px] lg:px-5 lg:py-3 lg:text-base lg:min-h-[44px]'
  };
  
  const widthClass = fullWidth ? 'w-full' : '';
  const isDisabled = disabled || loading;

  return (
    <button
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${widthClass}
        ${isDisabled ? 'opacity-50 cursor-not-allowed transform-none' : 'cursor-pointer hover:shadow-md'}
        ${className}
      `}
      disabled={isDisabled}
      {...props}
    >
      <div className="flex items-center justify-center gap-2">
        {loading && (
          <svg className="animate-spin h-4 w-4 sm:h-3.5 sm:w-3.5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {!loading && icon && iconPosition === 'left' && (
          <div className="flex-shrink-0">
            {icon}
          </div>
        )}
        <span className="truncate">{children}</span>
        {!loading && icon && iconPosition === 'right' && (
          <div className="flex-shrink-0">
            {icon}
          </div>
        )}
      </div>
    </button>
  );
};

// Responsive grid for form actions
interface FormActionsProps {
  children: React.ReactNode;
  align?: 'left' | 'center' | 'right' | 'between';
  stack?: boolean;
  className?: string;
}

const FormActions: React.FC<FormActionsProps> = ({
  children,
  align = 'right',
  stack = false,
  className = ''
}) => {
  const alignClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between'
  };

  const layoutClasses = stack 
    ? 'flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3'
    : 'flex flex-wrap gap-3';

  return (
    <div className={`
      ${layoutClasses}
      ${alignClasses[align]}
      pt-6 border-t border-neutral-200
      ${className}
    `}>
      {children}
    </div>
  );
};

// Mobile-optimized navigation for forms
interface MobileFormNavigationProps {
  currentStep: number;
  totalSteps: number;
  onNext: () => void;
  onPrevious: () => void;
  onStepClick?: (step: number) => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  nextLabel?: string;
  previousLabel?: string;
  className?: string;
}

const MobileFormNavigation: React.FC<MobileFormNavigationProps> = ({
  currentStep,
  totalSteps,
  onNext,
  onPrevious,
  onStepClick,
  canGoNext = true,
  canGoPrevious = true,
  nextLabel = 'Next',
  previousLabel = 'Back',
  className = ''
}) => {
  return (
    <div className={`sticky bottom-0 bg-white border-t border-neutral-200 p-4 ${className}`}>
      {/* Progress indicator */}
      <div className="flex justify-center mb-4">
        <div className="flex space-x-2">
          {Array.from({ length: totalSteps }, (_, index) => (
            <button
              key={index}
              onClick={() => onStepClick?.(index + 1)}
              className={`w-3 h-3 rounded-full transition-colors ${
                index + 1 === currentStep
                  ? 'bg-primary-600'
                  : index + 1 < currentStep
                  ? 'bg-primary-300'
                  : 'bg-neutral-300'
              } ${onStepClick ? 'cursor-pointer' : 'cursor-default'}`}
              disabled={!onStepClick}
            />
          ))}
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex justify-between gap-4">
        <TouchButton
          variant="secondary"
          size="lg"
          onClick={onPrevious}
          disabled={!canGoPrevious}
          className="flex-1"
        >
          {previousLabel}
        </TouchButton>
        
        <TouchButton
          variant="primary"
          size="lg"
          onClick={onNext}
          disabled={!canGoNext}
          className="flex-1"
        >
          {nextLabel}
        </TouchButton>
      </div>
    </div>
  );
};

// Swipe gesture handler for mobile navigation
interface SwipeGestureHandlerProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  threshold?: number;
  className?: string;
}

const SwipeGestureHandler: React.FC<SwipeGestureHandlerProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  threshold = 50,
  className = ''
}) => {
  const [touchStart, setTouchStart] = React.useState<{ x: number; y: number } | null>(null);
  const [touchEnd, setTouchEnd] = React.useState<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd({
      x: e.targetTouches[0].clientX,
      y: e.targetTouches[0].clientY
    });
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;

    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;
    const isLeftSwipe = distanceX > threshold;
    const isRightSwipe = distanceX < -threshold;
    const isVerticalSwipe = Math.abs(distanceY) > Math.abs(distanceX);

    // Only trigger horizontal swipes if they're more significant than vertical
    if (!isVerticalSwipe) {
      if (isLeftSwipe && onSwipeLeft) {
        onSwipeLeft();
      }
      if (isRightSwipe && onSwipeRight) {
        onSwipeRight();
      }
    }
  };

  return (
    <div
      className={className}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </div>
  );
};

// Mobile-optimized input with enhanced touch support
interface MobileInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helpText?: string;
  icon?: React.ReactNode;
  onClear?: () => void;
  showClearButton?: boolean;
}

const MobileInput: React.FC<MobileInputProps> = ({
  label,
  error,
  helpText,
  icon,
  onClear,
  showClearButton = false,
  className = '',
  value,
  ...props
}) => {
  const hasValue = value && value.toString().length > 0;

  return (
    <div className={`space-y-2 ${className}`}>
      <label className="block text-base font-medium text-neutral-700">
        {label}
        {props.required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <div className="text-neutral-400">{icon}</div>
          </div>
        )}
        
        <input
          className={`
            block w-full px-4 py-4 text-base bg-white border rounded-lg shadow-sm
            placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
            transition-colors touch-manipulation
            ${icon ? 'pl-12' : ''}
            ${showClearButton && hasValue ? 'pr-12' : ''}
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-neutral-300'}
          `}
          value={value}
          {...props}
        />
        
        {showClearButton && hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-400 hover:text-neutral-600"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      
      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      )}
      
      {helpText && !error && (
        <p className="text-sm text-neutral-500">{helpText}</p>
      )}
    </div>
  );
};

// Mobile-optimized textarea
interface MobileTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  helpText?: string;
  characterCount?: boolean;
  maxLength?: number;
}

const MobileTextarea: React.FC<MobileTextareaProps> = ({
  label,
  error,
  helpText,
  characterCount = false,
  maxLength,
  className = '',
  value,
  ...props
}) => {
  const currentLength = value ? value.toString().length : 0;

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex justify-between items-center">
        <label className="block text-base font-medium text-neutral-700">
          {label}
          {props.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        
        {characterCount && (
          <span className="text-sm text-neutral-500">
            {currentLength}{maxLength && `/${maxLength}`}
          </span>
        )}
      </div>
      
      <textarea
        className={`
          block w-full px-4 py-4 text-base bg-white border rounded-lg shadow-sm
          placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
          transition-colors touch-manipulation resize-none
          ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : 'border-neutral-300'}
        `}
        value={value}
        maxLength={maxLength}
        {...props}
      />
      
      {error && (
        <p className="text-sm text-red-600 flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      )}
      
      {helpText && !error && (
        <p className="text-sm text-neutral-500">{helpText}</p>
      )}
    </div>
  );
};

export {
  ResponsiveFormLayout,
  FormSection,
  FormRow,
  FormGroup,
  MobileFormContainer,
  CollapsibleSection,
  ResponsiveInputWrapper,
  TouchButton,
  FormActions,
  MobileFormNavigation,
  SwipeGestureHandler,
  MobileInput,
  MobileTextarea
};

export type {
  ResponsiveFormLayoutProps,
  FormSectionProps,
  FormRowProps,
  FormGroupProps,
  MobileFormContainerProps,
  CollapsibleSectionProps,
  ResponsiveInputWrapperProps,
  TouchButtonProps,
  FormActionsProps,
  MobileFormNavigationProps,
  SwipeGestureHandlerProps,
  MobileInputProps,
  MobileTextareaProps
};