import React, { useState, useRef, useEffect } from 'react';

interface DatePickerProps {
  label: string;
  id: string;
  value: string;
  onChange: (value: string) => void;
  allowPresent?: boolean;
  minDate?: Date;
  maxDate?: Date;
  format?: 'MM/YYYY' | 'MM/DD/YYYY';
  placeholder?: string;
  required?: boolean;
  className?: string;
}

const DatePicker: React.FC<DatePickerProps> = ({
  label,
  id,
  value,
  onChange,
  allowPresent = false,
  minDate,
  maxDate,
  format = 'MM/YYYY',
  placeholder,
  required = false,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [inputValue, setInputValue] = useState(value);
  const [isPresent, setIsPresent] = useState(value === 'Present' || value === 'Current');
  
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const monthsShort = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update input value when prop value changes
  useEffect(() => {
    setInputValue(value);
    setIsPresent(value === 'Present' || value === 'Current');
  }, [value]);

  const formatDate = (month: number, year: number, day?: number): string => {
    if (format === 'MM/YYYY') {
      return `${String(month + 1).padStart(2, '0')}/${year}`;
    } else {
      const dayStr = day ? String(day).padStart(2, '0') : '01';
      return `${String(month + 1).padStart(2, '0')}/${dayStr}/${year}`;
    }
  };

  const parseDate = (dateStr: string): { month: number; year: number; day?: number } | null => {
    if (!dateStr || dateStr === 'Present' || dateStr === 'Current') return null;
    
    const parts = dateStr.split('/');
    if (format === 'MM/YYYY' && parts.length === 2) {
      const month = parseInt(parts[0]) - 1;
      const year = parseInt(parts[1]);
      return { month, year };
    } else if (format === 'MM/DD/YYYY' && parts.length === 3) {
      const month = parseInt(parts[0]) - 1;
      const day = parseInt(parts[1]);
      const year = parseInt(parts[2]);
      return { month, year, day };
    }
    return null;
  };

  const validateDate = (dateStr: string): boolean => {
    if (dateStr === 'Present' || dateStr === 'Current') return allowPresent;
    
    const parsed = parseDate(dateStr);
    if (!parsed) return false;

    const date = new Date(parsed.year, parsed.month, parsed.day || 1);
    
    if (minDate && date < minDate) return false;
    if (maxDate && date > maxDate) return false;
    
    return true;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    if (validateDate(newValue) || newValue === '') {
      onChange(newValue);
    }
  };

  const handleInputFocus = () => {
    if (!isPresent) {
      setIsOpen(true);
      const parsed = parseDate(inputValue);
      if (parsed) {
        setCurrentMonth(parsed.month);
        setCurrentYear(parsed.year);
      }
    }
  };

  const handleMonthSelect = (month: number, year: number, day?: number) => {
    const formattedDate = formatDate(month, year, day);
    setInputValue(formattedDate);
    onChange(formattedDate);
    setIsOpen(false);
    setIsPresent(false);
  };

  const handlePresentToggle = () => {
    if (isPresent) {
      setInputValue('');
      onChange('');
      setIsPresent(false);
    } else {
      setInputValue('Present');
      onChange('Present');
      setIsPresent(true);
      setIsOpen(false);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    } else {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    }
  };

  const navigateYear = (direction: 'prev' | 'next') => {
    setCurrentYear(currentYear + (direction === 'next' ? 1 : -1));
  };

  const getDaysInMonth = (month: number, year: number): number => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number): number => {
    return new Date(year, month, 1).getDay();
  };

  const renderCalendar = () => {
    if (format === 'MM/YYYY') {
      return (
        <div className="grid grid-cols-3 gap-2">
          {months.map((month, index) => {
            const isDisabled = 
              (minDate && new Date(currentYear, index) < new Date(minDate.getFullYear(), minDate.getMonth())) ||
              (maxDate && new Date(currentYear, index) > new Date(maxDate.getFullYear(), maxDate.getMonth()));
            
            return (
              <button
                key={month}
                onClick={() => !isDisabled && handleMonthSelect(index, currentYear)}
                disabled={isDisabled}
                className={`p-2 text-sm rounded hover:bg-blue-100 ${
                  isDisabled 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-700 hover:text-blue-600'
                } ${
                  index === currentMonth && inputValue === formatDate(index, currentYear)
                    ? 'bg-blue-500 text-white hover:bg-blue-600'
                    : ''
                }`}
              >
                {monthsShort[index]}
              </button>
            );
          })}
        </div>
      );
    } else {
      // Full calendar for MM/DD/YYYY format
      const daysInMonth = getDaysInMonth(currentMonth, currentYear);
      const firstDay = getFirstDayOfMonth(currentMonth, currentYear);
      const days = [];

      // Empty cells for days before the first day of the month
      for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} className="p-2"></div>);
      }

      // Days of the month
      for (let day = 1; day <= daysInMonth; day++) {
        const isDisabled = 
          (minDate && new Date(currentYear, currentMonth, day) < minDate) ||
          (maxDate && new Date(currentYear, currentMonth, day) > maxDate);
        
        days.push(
          <button
            key={day}
            onClick={() => !isDisabled && handleMonthSelect(currentMonth, currentYear, day)}
            disabled={isDisabled}
            className={`p-2 text-sm rounded hover:bg-blue-100 ${
              isDisabled 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'text-gray-700 hover:text-blue-600'
            } ${
              inputValue === formatDate(currentMonth, currentYear, day)
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : ''
            }`}
          >
            {day}
          </button>
        );
      }

      return (
        <div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
              <div key={day} className="p-2 text-xs font-medium text-gray-500 text-center">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days}
          </div>
        </div>
      );
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <label htmlFor={id} className="block text-sm font-medium text-neutral-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          placeholder={placeholder || (format === 'MM/YYYY' ? 'MM/YYYY' : 'MM/DD/YYYY')}
          className={`flex-1 px-3 py-2 bg-white border border-neutral-300 rounded-md shadow-sm placeholder-neutral-400 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm ${
            isPresent ? 'bg-gray-50' : ''
          }`}
          disabled={isPresent}
        />
        
        {allowPresent && (
          <button
            type="button"
            onClick={handlePresentToggle}
            className={`px-3 py-2 text-sm font-medium rounded-md border ${
              isPresent
                ? 'bg-blue-500 text-white border-blue-500 hover:bg-blue-600'
                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
            }`}
          >
            Present
          </button>
        )}
      </div>

      {isOpen && !isPresent && (
        <div className="absolute z-50 mt-1 bg-white border border-gray-300 rounded-md shadow-lg p-4 min-w-[280px]">
          {/* Navigation Header */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigateYear('prev')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7" />
              </svg>
            </button>
            
            <button
              onClick={() => navigateMonth('prev')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <div className="text-sm font-medium">
              {months[currentMonth]} {currentYear}
            </div>

            <button
              onClick={() => navigateMonth('next')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
            
            <button
              onClick={() => navigateYear('next')}
              className="p-1 hover:bg-gray-100 rounded"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {renderCalendar()}
        </div>
      )}
    </div>
  );
};

export default DatePicker;