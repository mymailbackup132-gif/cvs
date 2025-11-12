import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { ResumeData } from '../types';
import EnhancedPersonalDetailsForm from './steps/EnhancedPersonalDetailsForm';
import EnhancedSummaryForm from './steps/EnhancedSummaryForm';
import EnhancedExperienceForm from './steps/EnhancedExperienceForm';
import EnhancedEducationForm from './steps/EnhancedEducationForm';
import EnhancedProjectsForm from './steps/EnhancedProjectsForm';
import EnhancedCustomSectionsForm from './steps/EnhancedCustomSectionsForm';
import EnhancedSkillsForm from './steps/EnhancedSkillsForm';
import StylingForm from './steps/StylingForm';
import ProgressBar from './ui/ProgressBar';
import LiveResumePreview from './LiveResumePreview';
import MobileResumePreview from './MobileResumePreview';
import FormErrorBoundary from './FormErrorBoundary';
import PreviewErrorBoundary from './PreviewErrorBoundary';
import BackupManager from './BackupManager';
import HistoryNavigator from './HistoryNavigator';
import KeyboardShortcutsHelp from './KeyboardShortcutsHelp';
import { useEnhancedHistoryState } from '../hooks/useEnhancedHistoryState';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import DataPersistenceService from '../services/dataPersistenceService';
import { 
  Container, 
  Grid, 
  Flex, 
  Stack, 
  Card, 
  Heading, 
  Text, 
  Button, 
  Surface, 
  Divider,
  useBreakpoint,
  Responsive 
} from './ui/DesignSystem';

interface ResumeBuilderProps {
  initialData: ResumeData;
  onPreview: (data: ResumeData) => void;
}

const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ initialData, onPreview }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const { 
    state: resumeData, 
    setState: setResumeData, 
    undo, 
    redo, 
    canUndo, 
    canRedo,
    undoDescription,
    redoDescription,
    createManualBackup,
    metadata,
    jumpToHistoryEntry,
    getHistorySummary
  } = useEnhancedHistoryState<ResumeData>(initialData, {
    maxHistorySize: 50,
    autoSaveEnabled: true,
    compressionThreshold: 30,
    enableFieldTracking: true
  });
  const [steps, setSteps] = useState<Array<{ id: number; name: string; key: string }>>([]);
  const [showBackupManager, setShowBackupManager] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  
  const persistenceService = DataPersistenceService.getInstance();

  // Set up keyboard shortcuts
  const { shortcuts } = useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onSave: () => {
      if (resumeData && metadata) {
        persistenceService.saveResumeData(resumeData, metadata);
        setAutoSaveStatus('saved');
        setTimeout(() => setAutoSaveStatus('idle'), 2000);
      }
    },
    onBackup: createManualBackup,
    canUndo,
    canRedo
  });
  
  useEffect(() => {
    const sectionMap: { [key: string]: string } = {
        experience: 'Experience',
        education: 'Education',
        projects: 'Projects',
        customSections: 'Add Sections',
        skills: 'Skills',
    };

    const dynamicSteps = resumeData.sectionOrder.map(key => ({
        key,
        name: sectionMap[key],
    }));

    const newSteps = [
        { key: 'personalDetails', name: 'Personal Details' },
        { key: 'summary', name: 'Summary' },
        ...dynamicSteps,
        { key: 'styling', name: 'Styling' }
    ].map((step, index) => ({ ...step, id: index + 1 }));
    
    setSteps(newSteps);
  }, [resumeData.sectionOrder]);

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      onPreview(resumeData);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const updateData = useCallback(<K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    setAutoSaveStatus('saving');
    setResumeData(prev => ({ ...prev, [key]: value }), `Updated ${key}`);
    
    // Show saved status briefly
    setTimeout(() => {
      setAutoSaveStatus('saved');
      setTimeout(() => setAutoSaveStatus('idle'), 2000);
    }, 500);
  }, [setResumeData]);

  const handleReorder = useCallback((newSectionOrder: string[]) => {
    updateData('sectionOrder', newSectionOrder);
  }, [updateData]);

  const renderStep = useMemo(() => {
    if (!steps.length) return null;
    const currentStepKey = steps[currentStep - 1]?.key;

    switch (currentStepKey) {
      case 'personalDetails':
        return <EnhancedPersonalDetailsForm data={resumeData.personalDetails} updateData={(val) => updateData('personalDetails', val)} />;
      case 'summary':
        return <EnhancedSummaryForm data={resumeData} updateData={(val) => updateData('summary', val)} />;
      case 'experience':
        return <EnhancedExperienceForm data={resumeData.experience} updateData={(val) => updateData('experience', val)} />;
      case 'education':
        return <EnhancedEducationForm data={resumeData.education} updateData={(val) => updateData('education', val)} />;
      case 'projects':
        return <EnhancedProjectsForm data={resumeData.projects} updateData={(val) => updateData('projects', val)} />;
      case 'customSections':
        return <EnhancedCustomSectionsForm data={resumeData.customSections} updateData={(val) => updateData('customSections', val)} />;
      case 'skills':
        return <EnhancedSkillsForm data={resumeData.skills} updateData={(val) => updateData('skills', val)} />;
      case 'styling':
        return <StylingForm data={resumeData.styling} updateData={(val) => updateData('styling', val)} />;
      default:
        return null;
    }
  }, [steps, currentStep, resumeData, updateData]);

  const [showPreview, setShowPreview] = useState(false);

  const togglePreview = () => {
    setShowPreview(!showPreview);
  };

  // Use breakpoint hook for responsive behavior
  const breakpoint = useBreakpoint();
  const isMobile = breakpoint === 'sm' || breakpoint === 'md';
  const isTablet = breakpoint === 'md';
  const isDesktop = breakpoint === 'lg' || breakpoint === 'xl' || breakpoint === '2xl';

  return (
    <Surface level={0} className="min-h-screen">
      {/* Main Application Layout */}
      <div className="min-h-screen flex flex-col">
        
        {/* Header Section */}
        <Surface level={1} className="sticky top-0 z-50 border-b border-neutral-200 backdrop-blur-sm bg-white/95">
          <Container size="full">
            <Flex justify="between" align="center" className="py-4">
              
              {/* Left: Title and Status */}
              <Flex align="center" gap="md">
                <Heading level={1} size={isMobile ? 'lg' : isTablet ? 'xl' : '2xl'}>
                  Resume Builder
                </Heading>
                
                {/* Auto-save Status */}
                {autoSaveStatus !== 'idle' && (
                  <Flex align="center" gap="xs">
                    {autoSaveStatus === 'saving' && (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-600 border-t-transparent" />
                        <Responsive hide={['sm']}>
                          <Text size="sm" color="muted">Saving...</Text>
                        </Responsive>
                      </>
                    )}
                    {autoSaveStatus === 'saved' && (
                      <>
                        <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        <Responsive hide={['sm']}>
                          <Text size="sm" color="success">Saved</Text>
                        </Responsive>
                      </>
                    )}
                  </Flex>
                )}
              </Flex>

              {/* Right: Actions */}
              <Flex align="center" gap="sm">
                <Responsive show={['lg', 'xl', '2xl']}>
                  <KeyboardShortcutsHelp shortcuts={shortcuts} />
                </Responsive>
                
                <Button
                  variant="ghost"
                  size={isMobile ? 'sm' : 'md'}
                  onClick={() => setShowBackupManager(true)}
                  leftIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                  }
                >
                  <Responsive hide={['sm']}>Backups</Responsive>
                </Button>

                <Responsive hide={['lg', 'xl', '2xl']}>
                  <Button
                    variant="outline"
                    size={isMobile ? 'sm' : 'md'}
                    onClick={togglePreview}
                    leftIcon={
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    }
                  >
                    <Responsive hide={['sm']}>Preview</Responsive>
                  </Button>
                </Responsive>
              </Flex>
            </Flex>
          </Container>

          {/* Progress Bar */}
          <Surface level={2} className="border-t border-neutral-100">
            <Container size="full" className="py-4">
              <ProgressBar 
                steps={steps} 
                currentStep={currentStep} 
                onStepClick={setCurrentStep} 
                onReorder={handleReorder}
              />
            </Container>
          </Surface>
        </Surface>

        {/* Main Content Area */}
        <div className="flex-1 flex">
          
          {/* Form Section */}
          <div className="flex-1 flex flex-col">
            
            {/* Mobile Preview Overlay */}
            {!isDesktop && showPreview && (
              <div className="fixed inset-0 z-40 bg-white">
                <PreviewErrorBoundary previewType="mobile">
                  <MobileResumePreview 
                    resumeData={resumeData} 
                    onClose={() => setShowPreview(false)}
                  />
                </PreviewErrorBoundary>
              </div>
            )}

            {/* Form Content */}
            {(!showPreview || isDesktop) && (
              <div className="flex-1 pb-20 lg:pb-0">
                <Container size={isDesktop ? 'lg' : 'full'} className="py-6 lg:py-8">
                  <Card 
                    variant={isDesktop ? 'elevated' : 'ghost'} 
                    padding={isMobile ? 'sm' : isTablet ? 'md' : 'lg'}
                    radius={isDesktop ? '2xl' : 'none'}
                    className="min-h-[60vh]"
                  >
                    <FormErrorBoundary formName={steps[currentStep - 1]?.key || 'unknown'}>
                      {renderStep}
                    </FormErrorBoundary>
                  </Card>
                </Container>
              </div>
            )}

            {/* Desktop Navigation Footer */}
            <Responsive show={['lg', 'xl', '2xl']}>
              <Surface level={1} className="border-t border-neutral-200">
                <Container size="lg">
                  <Flex justify="between" align="center" className="py-6">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={handleBack}
                      disabled={currentStep === 1}
                      leftIcon={
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      }
                    >
                      Back
                    </Button>

                    <Flex align="center" gap="sm">
                      <HistoryNavigator
                        history={getHistorySummary()}
                        onJumpTo={jumpToHistoryEntry}
                        canUndo={canUndo}
                        canRedo={canRedo}
                        onUndo={undo}
                        onRedo={redo}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={createManualBackup}
                        leftIcon={
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                          </svg>
                        }
                      />
                    </Flex>

                    <Button
                      variant="primary"
                      size="md"
                      onClick={handleNext}
                      rightIcon={
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      }
                    >
                      {currentStep === steps.length ? 'Preview & Analyze' : 'Next Step'}
                    </Button>
                  </Flex>
                </Container>
              </Surface>
            </Responsive>
          </div>

          {/* Preview Section - Desktop Only */}
          <Responsive show={['lg', 'xl', '2xl']}>
            <div className="w-96 xl:w-[28rem] 2xl:w-[32rem] border-l border-neutral-200 bg-white flex flex-col">
              <div className="sticky top-0 h-screen flex flex-col">
                
                {/* Preview Header */}
                <Surface level={1} className="border-b border-neutral-200 p-6">
                  <Stack spacing="xs">
                    <Heading level={3} size="lg">Live Preview</Heading>
                    <Text size="sm" color="muted">See your changes in real-time</Text>
                  </Stack>
                </Surface>

                {/* Preview Content */}
                <div className="flex-1 overflow-auto">
                  <PreviewErrorBoundary previewType="live">
                    <LiveResumePreview resumeData={resumeData} />
                  </PreviewErrorBoundary>
                </div>
              </div>
            </div>
          </Responsive>
        </div>

        {/* Mobile Navigation - Fixed at bottom */}
        <Responsive hide={['lg', 'xl', '2xl']}>
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-t border-neutral-200 safe-area-pb">
            <Container size="full" className="py-4">
              <Flex justify="between" align="center" gap="md">
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  leftIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  }
                >
                  Back
                </Button>

                <div className="flex-shrink-0">
                  <HistoryNavigator
                    history={getHistorySummary()}
                    onJumpTo={jumpToHistoryEntry}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={undo}
                    onRedo={redo}
                  />
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={handleNext}
                  rightIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  }
                >
                  {currentStep === steps.length ? 'Preview & Analyze' : 'Next Step'}
                </Button>
              </Flex>
            </Container>
          </div>
        </Responsive>
      </div>
      
      {/* Backup Manager Modal */}
      {showBackupManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 bg-black/25 backdrop-blur-sm" 
            onClick={() => setShowBackupManager(false)} 
          />
          <Card 
            variant="elevated" 
            padding="none" 
            radius="2xl" 
            className="relative max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl"
          >
            <BackupManager
              onRestore={(backupId) => {
                window.location.reload();
              }}
              onClose={() => setShowBackupManager(false)}
            />
          </Card>
        </div>
      )}
    </Surface>
  );
};

const UndoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v1M3 10L7 6m-4 4l4 4" />
    </svg>
);

const RedoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10H11a8 8 0 00-8 8v1M21 10l-4-4m4 4l-4 4" />
    </svg>
);


export default ResumeBuilder;