
import React, { useState, useEffect } from 'react';
import Homepage from './components/Homepage';
import ResumeBuilder from './components/ResumeBuilder';
import Preview from './components/Preview';
import ErrorBoundary from './components/ErrorBoundary';
import type { ResumeData } from './types';
import { initialResumeData } from './constants';
import { libraryLoadingService } from './services/libraryLoadingService';
import { errorReportingService } from './services/errorReportingService';

type AppView = 'homepage' | 'builder' | 'preview';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('homepage');
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [librariesLoaded, setLibrariesLoaded] = useState(false);

  // Initialize libraries on app start
  useEffect(() => {
    const initializeLibraries = async () => {
      try {
        console.log('Initializing required libraries...');
        const result = await libraryLoadingService.loadAllRequiredLibraries();
        
        if (result.success) {
          console.log('All required libraries loaded successfully');
        } else {
          console.warn('Some libraries failed to load:', result.results);
        }
        
        setLibrariesLoaded(true);
      } catch (error) {
        console.error('Failed to initialize libraries:', error);
        setLibrariesLoaded(true); // Still allow app to function
      }
    };

    initializeLibraries();
  }, []);

  const startBuilding = () => {
    setView('builder');
  };

  const showPreview = (data: ResumeData) => {
    setResumeData(data);
    setView('preview');
  };

  const editAgain = () => {
    setView('builder');
  };

  const startOver = () => {
    setResumeData(initialResumeData);
    setView('homepage');
  };

  const handleAppError = (error: Error, errorInfo: any, errorId: string) => {
    // Report critical app-level errors
    errorReportingService.reportError(
      error,
      {
        component: 'app',
        action: 'app_level_error',
        browserInfo: {
          userAgent: navigator.userAgent,
          language: navigator.language,
          platform: navigator.platform,
          cookieEnabled: navigator.cookieEnabled,
          onLine: navigator.onLine,
          screenResolution: `${screen.width}x${screen.height}`,
          viewportSize: `${window.innerWidth}x${window.innerHeight}`
        }
      },
      'critical',
      'unknown'
    );
  };

  const renderView = () => {
    switch (view) {
      case 'homepage':
        return <Homepage onStartBuilding={startBuilding} />;
      case 'builder':
        return <ResumeBuilder initialData={resumeData} onPreview={showPreview} />;
      case 'preview':
        return <Preview resumeData={resumeData} onEdit={editAgain} onStartOver={startOver} />;
      default:
        return <Homepage onStartBuilding={startBuilding} />;
    }
  };

  return (
    <ErrorBoundary
      onError={handleAppError}
      isolateFailures={false}
      maxRetries={2}
      resetKeys={[view]}
    >
      <main className="min-h-screen font-sans antialiased">
        {renderView()}
      </main>
    </ErrorBoundary>
  );
};

export default App;
