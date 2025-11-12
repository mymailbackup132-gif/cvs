import React, { useState, useEffect } from 'react';
import type { ResumeTemplate, TemplateCustomization } from '../types/template';
import type { ResumeData } from '../types';
import { templateManager } from '../services/templateManager';

interface TemplateSelectorProps {
  currentTemplate?: ResumeTemplate;
  resumeData: ResumeData;
  onTemplateSelect: (template: ResumeTemplate) => void;
  onTemplateCustomize: (customizations: Partial<TemplateCustomization>) => void;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  currentTemplate,
  resumeData,
  onTemplateSelect,
  onTemplateCustomize
}) => {
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'modern' | 'classic' | 'creative'>('all');
  const [showCustomization, setShowCustomization] = useState(false);
  const [customizations, setCustomizations] = useState<Partial<TemplateCustomization>>({});

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = () => {
    const availableTemplates = templateManager.getAvailableTemplates();
    setTemplates(availableTemplates);
  };

  const filteredTemplates = selectedCategory === 'all' 
    ? templates 
    : templates.filter(template => template.category === selectedCategory);

  const handleTemplateSelect = (template: ResumeTemplate) => {
    onTemplateSelect(template);
  };

  const handleCustomizationChange = (key: keyof TemplateCustomization, value: string) => {
    const newCustomizations = { ...customizations, [key]: value };
    setCustomizations(newCustomizations);
    onTemplateCustomize(newCustomizations);
  };

  return (
    <div className="template-selector">
      <div className="template-selector__header">
        <h3>Choose Template</h3>
        <div className="template-selector__filters">
          {(['all', 'modern', 'classic', 'creative'] as const).map(category => (
            <button
              key={category}
              className={`filter-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="template-grid">
        {filteredTemplates.map(template => (
          <div
            key={template.id}
            className={`template-card ${currentTemplate?.id === template.id ? 'selected' : ''}`}
            onClick={() => handleTemplateSelect(template)}
          >
            <div className="template-preview">
              <img 
                src={template.preview} 
                alt={`${template.name} preview`}
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxMiIgZmlsbD0iIzY2NzI4NSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIFByZXZpZXc8L3RleHQ+PC9zdmc+';
                }}
              />
            </div>
            <div className="template-info">
              <h4>{template.name}</h4>
              <p>{template.description}</p>
              <div className="template-badges">
                <span className={`category-badge ${template.category}`}>
                  {template.category}
                </span>
                {template.atsCompatible && (
                  <span className="ats-badge">ATS Compatible</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};