import React, { useState, useEffect } from 'react';

interface ResponsiveContainerProps {
  children: React.ReactNode;
  className?: string;
}

interface DeviceInfo {
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLargeDesktop: boolean;
  screenWidth: number;
  screenHeight: number;
}

// Custom hook for device detection
export const useDeviceInfo = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isLargeDesktop: false,
    screenWidth: 0,
    screenHeight: 0,
  });

  useEffect(() => {
    const updateDeviceInfo = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setDeviceInfo({
        isMobile: width < 768,
        isTablet: width >= 768 && width < 1024,
        isDesktop: width >= 1024 && width < 1440,
        isLargeDesktop: width >= 1440,
        screenWidth: width,
        screenHeight: height,
      });
    };

    updateDeviceInfo();
    window.addEventListener('resize', updateDeviceInfo);
    
    return () => window.removeEventListener('resize', updateDeviceInfo);
  }, []);

  return deviceInfo;
};

// Responsive container component
const ResponsiveContainer: React.FC<ResponsiveContainerProps> = ({
  children,
  className = ''
}) => {
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useDeviceInfo();

  const getResponsiveClasses = () => {
    const baseClasses = 'w-full mx-auto transition-all duration-300';
    
    if (isMobile) {
      return `${baseClasses} max-w-none px-4 py-4`;
    } else if (isTablet) {
      return `${baseClasses} max-w-3xl px-6 py-6`;
    } else if (isDesktop) {
      return `${baseClasses} max-w-4xl px-8 py-8`;
    } else if (isLargeDesktop) {
      return `${baseClasses} max-w-6xl px-10 py-10`;
    }
    
    return baseClasses;
  };

  return (
    <div className={`${getResponsiveClasses()} ${className}`}>
      {children}
    </div>
  );
};

// Responsive grid component
interface ResponsiveGridProps {
  children: React.ReactNode;
  columns?: {
    mobile?: number;
    tablet?: number;
    desktop?: number;
    largeDesktop?: number;
  };
  gap?: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
    largeDesktop?: string;
  };
  className?: string;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  columns = { mobile: 1, tablet: 2, desktop: 3, largeDesktop: 4 },
  gap = { mobile: 'gap-4', tablet: 'gap-5', desktop: 'gap-6', largeDesktop: 'gap-8' },
  className = ''
}) => {
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useDeviceInfo();

  const getGridClasses = () => {
    let gridCols = 'grid-cols-1';
    let gridGap = gap.mobile || 'gap-4';

    if (isMobile) {
      gridCols = `grid-cols-${columns.mobile || 1}`;
      gridGap = gap.mobile || 'gap-4';
    } else if (isTablet) {
      gridCols = `grid-cols-${columns.tablet || 2}`;
      gridGap = gap.tablet || 'gap-5';
    } else if (isDesktop) {
      gridCols = `grid-cols-${columns.desktop || 3}`;
      gridGap = gap.desktop || 'gap-6';
    } else if (isLargeDesktop) {
      gridCols = `grid-cols-${columns.largeDesktop || 4}`;
      gridGap = gap.largeDesktop || 'gap-8';
    }

    return `grid ${gridCols} ${gridGap}`;
  };

  return (
    <div className={`${getGridClasses()} ${className}`}>
      {children}
    </div>
  );
};

// Responsive spacing component
interface ResponsiveSpacingProps {
  children: React.ReactNode;
  spacing?: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
    largeDesktop?: string;
  };
  className?: string;
}

export const ResponsiveSpacing: React.FC<ResponsiveSpacingProps> = ({
  children,
  spacing = { mobile: 'space-y-4', tablet: 'space-y-6', desktop: 'space-y-8', largeDesktop: 'space-y-10' },
  className = ''
}) => {
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useDeviceInfo();

  const getSpacingClass = () => {
    if (isMobile) return spacing.mobile || 'space-y-4';
    if (isTablet) return spacing.tablet || 'space-y-6';
    if (isDesktop) return spacing.desktop || 'space-y-8';
    if (isLargeDesktop) return spacing.largeDesktop || 'space-y-10';
    return spacing.mobile || 'space-y-4';
  };

  return (
    <div className={`${getSpacingClass()} ${className}`}>
      {children}
    </div>
  );
};

// Responsive text component
interface ResponsiveTextProps {
  children: React.ReactNode;
  variant?: 'heading' | 'subheading' | 'body' | 'caption';
  className?: string;
}

export const ResponsiveText: React.FC<ResponsiveTextProps> = ({
  children,
  variant = 'body',
  className = ''
}) => {
  const getTextClasses = () => {
    const variants = {
      heading: 'text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold leading-tight',
      subheading: 'text-lg sm:text-xl lg:text-2xl font-semibold leading-snug',
      body: 'text-sm sm:text-base lg:text-lg leading-relaxed',
      caption: 'text-xs sm:text-sm lg:text-base leading-normal'
    };

    return variants[variant];
  };

  return (
    <div className={`${getTextClasses()} ${className}`}>
      {children}
    </div>
  );
};

// Responsive card component
interface ResponsiveCardProps {
  children: React.ReactNode;
  padding?: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
    largeDesktop?: string;
  };
  className?: string;
}

export const ResponsiveCard: React.FC<ResponsiveCardProps> = ({
  children,
  padding = { mobile: 'p-4', tablet: 'p-6', desktop: 'p-8', largeDesktop: 'p-10' },
  className = ''
}) => {
  const { isMobile, isTablet, isDesktop, isLargeDesktop } = useDeviceInfo();

  const getPaddingClass = () => {
    if (isMobile) return padding.mobile || 'p-4';
    if (isTablet) return padding.tablet || 'p-6';
    if (isDesktop) return padding.desktop || 'p-8';
    if (isLargeDesktop) return padding.largeDesktop || 'p-10';
    return padding.mobile || 'p-4';
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm border border-neutral-200 hover:shadow-md transition-shadow ${getPaddingClass()} ${className}`}>
      {children}
    </div>
  );
};

// Safe area component for mobile devices
interface SafeAreaProps {
  children: React.ReactNode;
  className?: string;
}

export const SafeArea: React.FC<SafeAreaProps> = ({
  children,
  className = ''
}) => {
  return (
    <div className={`safe-area-inset ${className}`}>
      {children}
    </div>
  );
};

export default ResponsiveContainer;