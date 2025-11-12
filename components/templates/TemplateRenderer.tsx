import React from 'react';
import type { ResumeData } from '../../types';
import type { ResumeTemplate } from '../../types/template';
import { ModernTemplate } from './ModernTemplate';
import { ClassicTemplate } from './ClassicTemplate';
import { CreativeTemplate } from './CreativeTemplate';
import { BaseTemplateRenderer } from './BaseTemplateRenderer';

interface TemplateRendererProps {
  resumeData: ResumeData;
  template: ResumeTemplate;
  className?: string;
}

export const TemplateRenderer: React.FC<TemplateRendererProps> = ({
  resumeData,
  template,
  className = ''
}) => {
  // Select the appropriate template component based on template category
  const renderTemplate = () => {
    switch (template.category) {
      case 'modern':
        return (
          <ModernTemplate 
            resumeData={resumeData} 
            template={template} 
            className={className}
          />
        );
      case 'classic':
        return (
          <ClassicTemplate 
            resumeData={resumeData} 
            template={template} 
            className={className}
          />
        );
      case 'creative':
        return (
          <CreativeTemplate 
            resumeData={resumeData} 
            template={template} 
            className={className}
          />
        );
      default:
        // Fallback to base template renderer
        return (
          <BaseTemplateRenderer 
            resumeData={resumeData} 
            template={template} 
            className={className}
          />
        );
    }
  };

  return (
    <div className={`template-renderer-wrapper ${className}`}>
      {renderTemplate()}
    </div>
  );
};

export default TemplateRenderer;