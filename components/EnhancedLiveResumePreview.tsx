import React, { memo, useMemo, useCallback, useRef, useEffect } from 'react';
import type { ResumeData } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import PageBreakVisualizer from './PageBreakVisualizer';
import usePageBreaks from '../hooks/usePageBreaks';

interface EnhancedLiveResumePreviewProps {
  resumeData: ResumeData;
  showPageBreaks?: boolean;
  zoom?: number;
  viewMode?: 'single' | 'multi';
  paperSize?: 'A4' | 'Letter';
  onPageCountChange?: (pageCount: number) => void;
  className?: string;
}

// Memoized section components for better performance
const ExperienceSection = memo(({ experience, styling }: { 
  experience: ResumeData['experience'], 
  styling: ResumeData['styling'] 
}) => {
  if (!experience.length || !experience.some(e => e.role)) return null;

  return (
    <section>
      <h2 
        className="border-b-2 pb-1 mb-2" 
        style={{ 
          fontFamily: styling.sectionTitle.family, 
          fontSize: `${styling.sectionTitle.size}pt`, 
          color: styling.sectionTitle.color, 
          borderColor: styling.sectionTitle.color, 
          fontWeight: styling.sectionTitle.weight 
        }}
      >
        Experience
      </h2>
      {experience.map(exp => exp.role && (
        <div key={exp.id} className="mb-4 last:mb-0">
          <div className="flex justify-between items-baseline flex-wrap">
            <h3 
              className="flex-grow pr-2" 
              style={{ 
                fontFamily: styling.subheading.family, 
                fontSize: `${styling.subheading.size}pt`, 
                color: styling.subheading.color, 
                fontWeight: styling.subheading.weight 
              }}
            >
              {exp.role}
              <span 
                className="font-normal" 
                style={{ color: styling.font.color, fontWeight: 'normal' }}
              >
                {exp.company && `, ${exp.company}`}
                {exp.location && ` -- ${exp.location}`}
              </span>
            </h3>
            <p className="text-[10px] sm:text-xs text-neutral-600 whitespace-nowrap">
              {exp.startDate}{exp.endDate && ` - ${exp.endDate}`}
            </p>
          </div>
          {exp.highlights.some(h => h) && (
            <ul className="list-disc list-inside mt-1 ml-4 space-y-1">
              {exp.highlights.filter(h => h).map((h, i) => <li key={i}>{h}</li>)}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
});

const EducationSection = memo(({ education, styling }: { 
  education: ResumeData['education'], 
  styling: ResumeData['styling'] 
}) => {
  if (!education.length || !education.some(e => e.university)) return null;

  return (
    <section>
      <h2 
        className="border-b-2 pb-1 mb-2" 
        style={{ 
          fontFamily: styling.sectionTitle.family, 
          fontSize: `${styling.sectionTitle.size}pt`, 
          color: styling.sectionTitle.color, 
          borderColor: styling.sectionTitle.color, 
          fontWeight: styling.sectionTitle.weight 
        }}
      >
        Education
      </h2>
      {education.map(edu => edu.university && (
        <div key={edu.id} className="mb-2 last:mb-0">
          <div className="flex justify-between items-baseline flex-wrap">
            <h3 
              className="flex-grow pr-2" 
              style={{ 
                fontFamily: styling.subheading.family, 
                fontSize: `${styling.subheading.size}pt`, 
                color: styling.subheading.color, 
                fontWeight: styling.subheading.weight 
              }}
            >
              {edu.university}
              <span 
                className="font-normal" 
                style={{ color: styling.font.color, fontWeight: 'normal' }}
              >
                {edu.degree && `, ${edu.degree}`}
              </span>
            </h3>
            <p className="text-[10px] sm:text-xs text-neutral-600 whitespace-nowrap">
              {edu.startDate}{edu.endDate && ` - ${edu.endDate}`}
            </p>
          </div>
          {(edu.gpa || (edu.coursework && edu.coursework.some(c => c))) && (
            <ul className="list-disc list-inside mt-1 ml-4">
              {edu.gpa && <li>GPA: {edu.gpa}</li>}
              {edu.coursework && edu.coursework.some(c => c) && (
                <li>Coursework: {edu.coursework.filter(c => c).join(', ')}</li>
              )}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
});

const ProjectsSection = memo(({ projects, styling }: { 
  projects: ResumeData['projects'], 
  styling: ResumeData['styling'] 
}) => {
  if (!projects.length || !projects.some(p => p.name)) return null;

  return (
    <section>
      <h2 
        className="border-b-2 pb-1 mb-2" 
        style={{ 
          fontFamily: styling.sectionTitle.family, 
          fontSize: `${styling.sectionTitle.size}pt`, 
          color: styling.sectionTitle.color, 
          borderColor: styling.sectionTitle.color, 
          fontWeight: styling.sectionTitle.weight 
        }}
      >
        Projects
      </h2>
      {projects.map(proj => proj.name && (
        <div key={proj.id} className="mb-4 last:mb-0">
          <div className="flex justify-between items-baseline flex-wrap">
            <h3 
              className="flex-grow pr-2" 
              style={{ 
                fontFamily: styling.subheading.family, 
                fontSize: `${styling.subheading.size}pt`, 
                color: styling.subheading.color, 
                fontWeight: styling.subheading.weight 
              }}
            >
              {proj.name}
            </h3>
            {proj.url && (
              <a 
                href={`https://${proj.url.replace(/^https?:\/\//, '')}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-[10px] sm:text-xs text-primary-500 hover:underline whitespace-nowrap"
              >
                {proj.url}
              </a>
            )}
          </div>
          <ul className="list-disc list-inside mt-1 ml-4 space-y-1">
            {proj.description && <li>{proj.description}</li>}
            {proj.tools && proj.tools.some(t => t) && (
              <li>Tools Used: {proj.tools.filter(t => t).join(', ')}</li>
            )}
          </ul>
        </div>
      ))}
    </section>
  );
});

const CustomSectionsComponent = memo(({ customSections, styling }: { 
  customSections: ResumeData['customSections'], 
  styling: ResumeData['styling'] 
}) => {
  if (!customSections.length || !customSections.some(s => s.title)) return null;

  return (
    <>
      {customSections.map(section => section.title && (
        <section key={section.id}>
          <h2 
            className="border-b-2 pb-1 mb-2" 
            style={{ 
              fontFamily: styling.sectionTitle.family, 
              fontSize: `${styling.sectionTitle.size}pt`, 
              color: styling.sectionTitle.color, 
              borderColor: styling.sectionTitle.color, 
              fontWeight: styling.sectionTitle.weight 
            }}
          >
            {section.title}
          </h2>
          {section.content.some(c => c) && (
            <ul className="list-disc list-inside mt-1 ml-4 space-y-1">
              {section.content.filter(c => c).map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          )}
        </section>
      ))}
    </>
  );
});

const SkillsSection = memo(({ skills, styling }: { 
  skills: ResumeData['skills'], 
  styling: ResumeData['styling'] 
}) => {
  if (!skills.length || !skills.some(s => s.skills.some(skill => skill))) return null;

  return (
    <section>
      <h2 
        className="border-b-2 pb-1 mb-2" 
        style={{ 
          fontFamily: styling.sectionTitle.family, 
          fontSize: `${styling.sectionTitle.size}pt`, 
          color: styling.sectionTitle.color, 
          borderColor: styling.sectionTitle.color, 
          fontWeight: styling.sectionTitle.weight 
        }}
      >
        Skills
      </h2>
      <div className="space-y-1">
        {skills.map(skillGroup => skillGroup.skills.some(s => s) && (
          <p key={skillGroup.id}>
            {skillGroup.category && (
              <span style={{ fontWeight: 'bold' }}>{skillGroup.category}: </span>
            )}
            {skillGroup.skills.filter(s => s).join(', ')}
          </p>
        ))}
      </div>
    </section>
  );
});

const ResumeHeader = memo(({ personalDetails, styling }: { 
  personalDetails: ResumeData['personalDetails'], 
  styling: ResumeData['styling'] 
}) => (
  <div className="text-center border-b pb-4 mb-4 border-neutral-300">
    <h1 
      className="text-neutral-900 break-words"
      style={{
        fontFamily: styling.heading.family,
        fontSize: `${styling.heading.size}pt`,
        color: styling.heading.color,
        fontWeight: styling.heading.weight,
      }}
    >
      {personalDetails.name}
    </h1>
    <div className="text-xs sm:text-sm mt-2 break-words flex flex-wrap justify-center items-center gap-x-2 gap-y-1">
      {personalDetails.location && <span>{personalDetails.location}</span>}
      {personalDetails.email && <span className="hidden sm:inline">|</span>}
      {personalDetails.email && <span>{personalDetails.email}</span>}
      {personalDetails.phone && <span className="hidden sm:inline">|</span>}
      {personalDetails.phone && <span>{personalDetails.phone}</span>}
      {personalDetails.website && <span className="hidden sm:inline">|</span>}
      {personalDetails.website && <span>{personalDetails.website}</span>}
      {personalDetails.linkedin && <span className="hidden sm:inline">|</span>}
      {personalDetails.linkedin && <span>{personalDetails.linkedin}</span>}
      {personalDetails.github && <span className="hidden sm:inline">|</span>}
      {personalDetails.github && <span>{personalDetails.github}</span>}
    </div>
  </div>
));

const SummarySection = memo(({ summary, styling }: { 
  summary: string, 
  styling: ResumeData['styling'] 
}) => {
  if (!summary) return null;

  return (
    <section>
      <h2 
        className="border-b-2 pb-1 mb-2" 
        style={{ 
          fontFamily: styling.sectionTitle.family, 
          fontSize: `${styling.sectionTitle.size}pt`, 
          color: styling.sectionTitle.color, 
          borderColor: styling.sectionTitle.color, 
          fontWeight: styling.sectionTitle.weight 
        }}
      >
        Summary
      </h2>
      <p className="whitespace-pre-wrap">{summary}</p>
    </section>
  );
});

const EnhancedLiveResumePreview: React.FC<EnhancedLiveResumePreviewProps> = ({
  resumeData,
  showPageBreaks = true,
  zoom = 1,
  viewMode = 'multi',
  paperSize = 'A4',
  onPageCountChange,
  className = '',
}) => {
  const scrollPositionRef = useRef<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce resume data updates for better performance
  const debouncedResumeData = useDebounce(resumeData, 150);

  const { 
    settings, 
    onPageCountChange: handlePageCountChange 
  } = usePageBreaks({
    showPageBreaks,
    zoom,
    viewMode: viewMode as 'single' | 'multi',
    paperSize: paperSize as 'A4' | 'Letter',
  });

  // Memoize body style to prevent unnecessary recalculations
  const bodyStyle = useMemo((): React.CSSProperties => ({
    fontFamily: debouncedResumeData.styling.font.family,
    fontSize: `${debouncedResumeData.styling.font.size}pt`,
    color: debouncedResumeData.styling.font.color,
    fontWeight: debouncedResumeData.styling.font.weight,
    lineHeight: debouncedResumeData.styling.lineHeight,
  }), [debouncedResumeData.styling]);

  // Memoize sections to prevent unnecessary re-renders
  const sections = useMemo(() => {
    const { personalDetails, summary, education, experience, projects, customSections, skills, sectionOrder, styling } = debouncedResumeData;

    const sectionComponents: { [key: string]: React.ReactNode } = {
      experience: <ExperienceSection experience={experience} styling={styling} />,
      education: <EducationSection education={education} styling={styling} />,
      projects: <ProjectsSection projects={projects} styling={styling} />,
      customSections: <CustomSectionsComponent customSections={customSections} styling={styling} />,
      skills: <SkillsSection skills={skills} styling={styling} />,
    };

    return sectionOrder.map(key => sectionComponents[key] || null);
  }, [debouncedResumeData]);

  // Handle page count changes with callback
  const handlePageCount = useCallback((pageCount: number) => {
    handlePageCountChange(pageCount);
    onPageCountChange?.(pageCount);
  }, [handlePageCountChange, onPageCountChange]);

  // Maintain scroll position during updates
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = scrollPositionRef.current;
    }
  }, [debouncedResumeData]);

  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      scrollPositionRef.current = containerRef.current.scrollTop;
    }
  }, []);

  // Progressive rendering for large content
  const resumeContent = useMemo(() => (
    <div style={bodyStyle}>
      <ResumeHeader 
        personalDetails={debouncedResumeData.personalDetails} 
        styling={debouncedResumeData.styling} 
      />
      <div className="space-y-6">
        <SummarySection 
          summary={debouncedResumeData.summary} 
          styling={debouncedResumeData.styling} 
        />
        {sections}
      </div>
    </div>
  ), [bodyStyle, debouncedResumeData.personalDetails, debouncedResumeData.styling, debouncedResumeData.summary, sections]);

  if (viewMode === 'single') {
    return (
      <div 
        ref={containerRef}
        className={`bg-white shadow-2xl rounded-lg p-4 sm:p-6 md:p-8 w-full overflow-y-auto ${className}`}
        style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}
        onScroll={handleScroll}
      >
        {resumeContent}
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className={`overflow-y-auto ${className}`}
      onScroll={handleScroll}
    >
      <PageBreakVisualizer
        paperSize={settings.paperSize}
        margins={settings.margins}
        showPageBreaks={settings.showPageBreaks}
        zoom={settings.zoom}
        onPageCountChange={handlePageCount}
      >
        {resumeContent}
      </PageBreakVisualizer>
    </div>
  );
};

// Set display names for better debugging
ExperienceSection.displayName = 'ExperienceSection';
EducationSection.displayName = 'EducationSection';
ProjectsSection.displayName = 'ProjectsSection';
CustomSectionsComponent.displayName = 'CustomSectionsComponent';
SkillsSection.displayName = 'SkillsSection';
ResumeHeader.displayName = 'ResumeHeader';
SummarySection.displayName = 'SummarySection';

export default memo(EnhancedLiveResumePreview);