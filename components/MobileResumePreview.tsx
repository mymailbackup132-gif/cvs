import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { ResumeData } from '../types';
import { useDebounce } from '../hooks/useDebounce';

interface MobileResumePreviewProps {
  resumeData: ResumeData;
  showPageBreaks?: boolean;
  onClose?: () => void;
  className?: string;
}

interface TouchGestureState {
  scale: number;
  translateX: number;
  translateY: number;
  initialDistance: number;
  initialScale: number;
  initialTranslateX: number;
  initialTranslateY: number;
  isDragging: boolean;
  isPinching: boolean;
}

const MobileResumePreview: React.FC<MobileResumePreviewProps> = ({
  resumeData,
  showPageBreaks = true,
  onClose,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [gestureState, setGestureState] = useState<TouchGestureState>({
    scale: 1,
    translateX: 0,
    translateY: 0,
    initialDistance: 0,
    initialScale: 1,
    initialTranslateX: 0,
    initialTranslateY: 0,
    isDragging: false,
    isPinching: false,
  });

  // Debounce resume data for performance
  const debouncedResumeData = useDebounce(resumeData, 150);

  // Calculate distance between two touch points
  const getDistance = (touches: TouchList): number => {
    if (touches.length < 2) return 0;
    const touch1 = touches[0];
    const touch2 = touches[1];
    return Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) + 
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
  };

  // Get center point between two touches
  const getCenter = (touches: TouchList): { x: number; y: number } => {
    if (touches.length < 2) return { x: 0, y: 0 };
    const touch1 = touches[0];
    const touch2 = touches[1];
    return {
      x: (touch1.clientX + touch2.clientX) / 2,
      y: (touch1.clientY + touch2.clientY) / 2,
    };
  };

  // Handle touch start
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    
    if (e.touches.length === 1) {
      // Single touch - start dragging
      const touch = e.touches[0];
      setGestureState(prev => ({
        ...prev,
        isDragging: true,
        initialTranslateX: prev.translateX,
        initialTranslateY: prev.translateY,
      }));
    } else if (e.touches.length === 2) {
      // Two touches - start pinching
      const distance = getDistance(e.touches);
      setGestureState(prev => ({
        ...prev,
        isPinching: true,
        isDragging: false,
        initialDistance: distance,
        initialScale: prev.scale,
      }));
    }
  }, []);

  // Handle touch move
  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();

    if (e.touches.length === 1 && gestureState.isDragging && !gestureState.isPinching) {
      // Single touch - dragging
      const touch = e.touches[0];
      const deltaX = touch.clientX - (gestureState.initialTranslateX || 0);
      const deltaY = touch.clientY - (gestureState.initialTranslateY || 0);
      
      setGestureState(prev => ({
        ...prev,
        translateX: prev.initialTranslateX + deltaX * 0.5, // Dampen movement
        translateY: prev.initialTranslateY + deltaY * 0.5,
      }));
    } else if (e.touches.length === 2 && gestureState.isPinching) {
      // Two touches - pinching/zooming
      const distance = getDistance(e.touches);
      const scale = (distance / gestureState.initialDistance) * gestureState.initialScale;
      
      // Constrain scale between 0.5x and 3x
      const constrainedScale = Math.max(0.5, Math.min(3, scale));
      
      setGestureState(prev => ({
        ...prev,
        scale: constrainedScale,
      }));
    }
  }, [gestureState]);

  // Handle touch end
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    
    setGestureState(prev => ({
      ...prev,
      isDragging: false,
      isPinching: false,
      initialDistance: 0,
    }));
  }, []);

  // Reset zoom and position
  const resetView = useCallback(() => {
    setGestureState(prev => ({
      ...prev,
      scale: 1,
      translateX: 0,
      translateY: 0,
    }));
  }, []);

  // Zoom in
  const zoomIn = useCallback(() => {
    setGestureState(prev => ({
      ...prev,
      scale: Math.min(3, prev.scale * 1.2),
    }));
  }, []);

  // Zoom out
  const zoomOut = useCallback(() => {
    setGestureState(prev => ({
      ...prev,
      scale: Math.max(0.5, prev.scale / 1.2),
    }));
  }, []);

  // Memoize body style
  const bodyStyle = useMemo((): React.CSSProperties => ({
    fontFamily: debouncedResumeData.styling.font.family,
    fontSize: `${debouncedResumeData.styling.font.size}pt`,
    color: debouncedResumeData.styling.font.color,
    fontWeight: debouncedResumeData.styling.font.weight,
    lineHeight: debouncedResumeData.styling.lineHeight,
  }), [debouncedResumeData.styling]);

  // Render resume sections
  const renderSections = useMemo(() => {
    const { personalDetails, summary, education, experience, projects, customSections, skills, sectionOrder, styling } = debouncedResumeData;

    const sections: { [key: string]: React.ReactNode } = {
      experience: experience.length > 0 && experience.some(e => e.role) && (
        <section key="experience" className="mb-6">
          <h2 className="text-lg font-bold border-b-2 pb-1 mb-3" style={{ 
            fontFamily: styling.sectionTitle.family, 
            fontSize: `${Math.max(14, styling.sectionTitle.size * 0.9)}pt`, 
            color: styling.sectionTitle.color, 
            borderColor: styling.sectionTitle.color, 
            fontWeight: styling.sectionTitle.weight 
          }}>
            Experience
          </h2>
          {experience.map(exp => exp.role && (
            <div key={exp.id} className="mb-4 last:mb-0">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline">
                <h3 className="font-semibold text-base" style={{ 
                  fontFamily: styling.subheading.family, 
                  fontSize: `${Math.max(12, styling.subheading.size * 0.9)}pt`, 
                  color: styling.subheading.color, 
                  fontWeight: styling.subheading.weight 
                }}>
                  {exp.role}
                  <span className="font-normal text-sm block sm:inline" style={{color: styling.font.color, fontWeight: 'normal'}}>
                    {exp.company && `, ${exp.company}`}{exp.location && ` -- ${exp.location}`}
                  </span>
                </h3>
                <p className="text-xs text-neutral-600 mt-1 sm:mt-0">
                  {exp.startDate}{exp.endDate && ` - ${exp.endDate}`}
                </p>
              </div>
              {exp.highlights.some(h => h) && (
                <ul className="list-disc list-inside mt-2 ml-4 space-y-1 text-sm">
                  {exp.highlights.filter(h => h).map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              )}
            </div>
          ))}
        </section>
      ),
      education: education.length > 0 && education.some(e => e.university) && (
        <section key="education" className="mb-6">
          <h2 className="text-lg font-bold border-b-2 pb-1 mb-3" style={{ 
            fontFamily: styling.sectionTitle.family, 
            fontSize: `${Math.max(14, styling.sectionTitle.size * 0.9)}pt`, 
            color: styling.sectionTitle.color, 
            borderColor: styling.sectionTitle.color, 
            fontWeight: styling.sectionTitle.weight 
          }}>
            Education
          </h2>
          {education.map(edu => edu.university && (
            <div key={edu.id} className="mb-3 last:mb-0">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline">
                <h3 className="font-semibold text-base" style={{ 
                  fontFamily: styling.subheading.family, 
                  fontSize: `${Math.max(12, styling.subheading.size * 0.9)}pt`, 
                  color: styling.subheading.color, 
                  fontWeight: styling.subheading.weight 
                }}>
                  {edu.university}
                  <span className="font-normal text-sm block sm:inline" style={{color: styling.font.color, fontWeight: 'normal'}}>
                    {edu.degree && `, ${edu.degree}`}
                  </span>
                </h3>
                <p className="text-xs text-neutral-600 mt-1 sm:mt-0">
                  {edu.startDate}{edu.endDate && ` - ${edu.endDate}`}
                </p>
              </div>
              {(edu.gpa || (edu.coursework && edu.coursework.some(c => c))) && (
                <ul className="list-disc list-inside mt-2 ml-4 text-sm">
                  {edu.gpa && <li>GPA: {edu.gpa}</li>}
                  {edu.coursework && edu.coursework.some(c => c) && (
                    <li>Coursework: {edu.coursework.filter(c => c).join(', ')}</li>
                  )}
                </ul>
              )}
            </div>
          ))}
        </section>
      ),
      projects: projects.length > 0 && projects.some(p => p.name) && (
        <section key="projects" className="mb-6">
          <h2 className="text-lg font-bold border-b-2 pb-1 mb-3" style={{ 
            fontFamily: styling.sectionTitle.family, 
            fontSize: `${Math.max(14, styling.sectionTitle.size * 0.9)}pt`, 
            color: styling.sectionTitle.color, 
            borderColor: styling.sectionTitle.color, 
            fontWeight: styling.sectionTitle.weight 
          }}>
            Projects
          </h2>
          {projects.map(proj => proj.name && (
            <div key={proj.id} className="mb-4 last:mb-0">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline">
                <h3 className="font-semibold text-base" style={{ 
                  fontFamily: styling.subheading.family, 
                  fontSize: `${Math.max(12, styling.subheading.size * 0.9)}pt`, 
                  color: styling.subheading.color, 
                  fontWeight: styling.subheading.weight 
                }}>
                  {proj.name}
                </h3>
                {proj.url && (
                  <a 
                    href={`https://${proj.url.replace(/^https?:\/\//, '')}`} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs text-primary-500 hover:underline mt-1 sm:mt-0"
                  >
                    {proj.url}
                  </a>
                )}
              </div>
              <ul className="list-disc list-inside mt-2 ml-4 space-y-1 text-sm">
                {proj.description && <li>{proj.description}</li>}
                {proj.tools && proj.tools.some(t => t) && (
                  <li>Tools Used: {proj.tools.filter(t => t).join(', ')}</li>
                )}
              </ul>
            </div>
          ))}
        </section>
      ),
      customSections: customSections.length > 0 && customSections.some(s => s.title) && (
        <React.Fragment key="customSections">
          {customSections.map(section => section.title && (
            <section key={section.id} className="mb-6">
              <h2 className="text-lg font-bold border-b-2 pb-1 mb-3" style={{ 
                fontFamily: styling.sectionTitle.family, 
                fontSize: `${Math.max(14, styling.sectionTitle.size * 0.9)}pt`, 
                color: styling.sectionTitle.color, 
                borderColor: styling.sectionTitle.color, 
                fontWeight: styling.sectionTitle.weight 
              }}>
                {section.title}
              </h2>
              {section.content.some(c => c) && (
                <ul className="list-disc list-inside mt-2 ml-4 space-y-1 text-sm">
                  {section.content.filter(c => c).map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              )}
            </section>
          ))}
        </React.Fragment>
      ),
      skills: skills.length > 0 && skills.some(s => s.skills.some(skill => skill)) && (
        <section key="skills" className="mb-6">
          <h2 className="text-lg font-bold border-b-2 pb-1 mb-3" style={{ 
            fontFamily: styling.sectionTitle.family, 
            fontSize: `${Math.max(14, styling.sectionTitle.size * 0.9)}pt`, 
            color: styling.sectionTitle.color, 
            borderColor: styling.sectionTitle.color, 
            fontWeight: styling.sectionTitle.weight 
          }}>
            Skills
          </h2>
          <div className="space-y-2">
            {skills.map(skillGroup => skillGroup.skills.some(s => s) && (
              <p key={skillGroup.id} className="text-sm">
                {skillGroup.category && (
                  <span style={{ fontWeight: 'bold' }}>{skillGroup.category}: </span>
                )}
                {skillGroup.skills.filter(s => s).join(', ')}
              </p>
            ))}
          </div>
        </section>
      )
    };

    return sectionOrder.map(key => sections[key] || null);
  }, [debouncedResumeData]);

  return (
    <div className={`fixed inset-0 z-50 bg-black bg-opacity-50 ${className}`}>
      {/* Header with controls */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-white border-b border-neutral-200 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">Resume Preview</h2>
          
          <div className="flex items-center gap-2">
            {/* Zoom controls */}
            <button
              onClick={zoomOut}
              className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation"
              aria-label="Zoom out"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            
            <span className="text-sm text-neutral-600 min-w-[3rem] text-center">
              {Math.round(gestureState.scale * 100)}%
            </span>
            
            <button
              onClick={zoomIn}
              className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation"
              aria-label="Zoom in"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
            
            <button
              onClick={resetView}
              className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation"
              aria-label="Reset view"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 text-neutral-600 bg-neutral-100 rounded-lg hover:bg-neutral-200 transition-colors touch-manipulation ml-2"
                aria-label="Close preview"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Preview content */}
      <div 
        ref={containerRef}
        className="absolute inset-0 pt-20 overflow-hidden bg-gray-100"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div 
          ref={contentRef}
          className="w-full h-full flex items-center justify-center p-4"
          style={{
            transform: `scale(${gestureState.scale}) translate(${gestureState.translateX}px, ${gestureState.translateY}px)`,
            transformOrigin: 'center center',
            transition: gestureState.isDragging || gestureState.isPinching ? 'none' : 'transform 0.2s ease-out',
          }}
        >
          {/* A4 Paper simulation */}
          <div 
            className="bg-white shadow-2xl rounded-lg overflow-hidden"
            style={{
              width: '21cm',
              minHeight: '29.7cm',
              maxWidth: '100%',
              aspectRatio: '210/297',
            }}
          >
            <div className="p-6 sm:p-8" style={bodyStyle}>
              {/* Header */}
              <div className="text-center border-b pb-4 mb-6 border-neutral-300">
                <h1 
                  className="text-neutral-900 break-words text-2xl sm:text-3xl"
                  style={{
                    fontFamily: debouncedResumeData.styling.heading.family,
                    fontSize: `${Math.max(18, debouncedResumeData.styling.heading.size * 0.9)}pt`,
                    color: debouncedResumeData.styling.heading.color,
                    fontWeight: debouncedResumeData.styling.heading.weight,
                  }}
                >
                  {debouncedResumeData.personalDetails.name}
                </h1>
                <div className="text-sm mt-3 break-words flex flex-wrap justify-center items-center gap-x-3 gap-y-1">
                  {debouncedResumeData.personalDetails.location && <span>{debouncedResumeData.personalDetails.location}</span>}
                  {debouncedResumeData.personalDetails.email && <span>•</span>}
                  {debouncedResumeData.personalDetails.email && <span>{debouncedResumeData.personalDetails.email}</span>}
                  {debouncedResumeData.personalDetails.phone && <span>•</span>}
                  {debouncedResumeData.personalDetails.phone && <span>{debouncedResumeData.personalDetails.phone}</span>}
                  {debouncedResumeData.personalDetails.website && <span>•</span>}
                  {debouncedResumeData.personalDetails.website && <span>{debouncedResumeData.personalDetails.website}</span>}
                  {debouncedResumeData.personalDetails.linkedin && <span>•</span>}
                  {debouncedResumeData.personalDetails.linkedin && <span>{debouncedResumeData.personalDetails.linkedin}</span>}
                  {debouncedResumeData.personalDetails.github && <span>•</span>}
                  {debouncedResumeData.personalDetails.github && <span>{debouncedResumeData.personalDetails.github}</span>}
                </div>
              </div>

              {/* Summary */}
              {debouncedResumeData.summary && (
                <section className="mb-6">
                  <h2 className="text-lg font-bold border-b-2 pb-1 mb-3" style={{ 
                    fontFamily: debouncedResumeData.styling.sectionTitle.family, 
                    fontSize: `${Math.max(14, debouncedResumeData.styling.sectionTitle.size * 0.9)}pt`, 
                    color: debouncedResumeData.styling.sectionTitle.color, 
                    borderColor: debouncedResumeData.styling.sectionTitle.color, 
                    fontWeight: debouncedResumeData.styling.sectionTitle.weight 
                  }}>
                    Summary
                  </h2>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{debouncedResumeData.summary}</p>
                </section>
              )}

              {/* Dynamic sections */}
              {renderSections}
            </div>
          </div>
        </div>
      </div>

      {/* Help text for gestures */}
      <div className="absolute bottom-4 left-4 right-4 text-center">
        <p className="text-white text-sm bg-black bg-opacity-50 rounded-lg px-3 py-2">
          Pinch to zoom • Drag to pan • Tap controls to adjust
        </p>
      </div>
    </div>
  );
};

export default MobileResumePreview;