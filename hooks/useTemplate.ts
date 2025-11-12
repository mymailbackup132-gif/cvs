import { useState, useEffect, useCallback } from 'react';
import type { ResumeTemplate, TemplateCustomization, TemplateValidationResult } from '../types/template';
import type { ResumeData } from '../types';
import { templateManager } from '../services/templateManager';

interface UseTemplateReturn {
  currentTemplate: ResumeTemplate | null;
  availableTemplates: ResumeTemplate[];
  isLoading: boolean;
  error: string | null;
  validationResult: TemplateValidationResult | null;
  selectTemplate: (templateId: string) => Promise<void>;
  customizeTemplate: (customizations: Partial<TemplateCustomization>) => Promise<ResumeTemplate>;
  applyTemplateToResume: (resumeData: ResumeData) => ResumeData;
  validateCurrentTemplate: () => TemplateValidationResult | null;
  refreshTemplates: () => Promise<void>;
}

export const useTemplate = (initialTemplateId?: string): UseTemplateReturn => {
  const [currentTemplate, setCurrentTemplate] = useState<ResumeTemplate | null>(null);
  const [availableTemplates, setAvailableTemplates] = useState<ResumeTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<TemplateValidationResult | null>(null);

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  // Set initial template if provided
  useEffect(() => {
    if (initialTemplateId && availableTemplates.length > 0) {
      const template = templateManager.getTemplate(initialTemplateId);
      if (template) {
        setCurrentTemplate(template);
        validateTemplate(template);
      }
    }
  }, [initialTemplateId, availableTemplates]);

  const loadTemplates = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const templates = templateManager.getAvailableTemplates();
      setAvailableTemplates(templates);
      
      // Set default template if none is selected
      if (!currentTemplate && templates.length > 0) {
        const defaultTemplate = templates.find(t => t.id === 'modern-professional') || templates[0];
        setCurrentTemplate(defaultTemplate);
        validateTemplate(defaultTemplate);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setIsLoading(false);
    }
  };

  const validateTemplate = (template: ResumeTemplate) => {
    try {
      const result = templateManager.validateTemplate(template);
      setValidationResult(result);
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Template validation failed');
      return null;
    }
  };

  const selectTemplate = useCallback(async (templateId: string) => {
    try {
      setError(null);
      const template = templateManager.getTemplate(templateId);
      
      if (!template) {
        throw new Error(`Template with ID ${templateId} not found`);
      }

      setCurrentTemplate(template);
      validateTemplate(template);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to select template');
      throw err;
    }
  }, []);

  const customizeTemplate = useCallback(async (customizations: Partial<TemplateCustomization>) => {
    try {
      setError(null);
      
      if (!currentTemplate) {
        throw new Error('No template selected for customization');
      }

      const customizedTemplate = templateManager.customizeTemplate(currentTemplate.id, customizations);
      setCurrentTemplate(customizedTemplate);
      validateTemplate(customizedTemplate);
      
      return customizedTemplate;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to customize template');
      throw err;
    }
  }, [currentTemplate]);

  const applyTemplateToResume = useCallback((resumeData: ResumeData): ResumeData => {
    if (!currentTemplate) {
      return resumeData;
    }

    try {
      return templateManager.applyTemplate(currentTemplate.id, resumeData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply template');
      return resumeData;
    }
  }, [currentTemplate]);

  const validateCurrentTemplate = useCallback(() => {
    if (!currentTemplate) {
      return null;
    }
    return validateTemplate(currentTemplate);
  }, [currentTemplate]);

  const refreshTemplates = useCallback(async () => {
    await loadTemplates();
  }, []);

  return {
    currentTemplate,
    availableTemplates,
    isLoading,
    error,
    validationResult,
    selectTemplate,
    customizeTemplate,
    applyTemplateToResume,
    validateCurrentTemplate,
    refreshTemplates
  };
};