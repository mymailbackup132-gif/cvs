// Template Components
export { BaseTemplateRenderer } from './BaseTemplateRenderer';
export { ModernTemplate } from './ModernTemplate';
export { ClassicTemplate } from './ClassicTemplate';
export { CreativeTemplate } from './CreativeTemplate';
export { TemplateRenderer } from './TemplateRenderer';

// Template Selector and Customizer
export { TemplateSelector } from '../TemplateSelector';
export { TemplateCustomizer } from '../TemplateCustomizer';

// Re-export template types
export type {
  ResumeTemplate,
  TemplateCustomization,
  TemplateValidationResult,
  LayoutConfiguration,
  MarginSettings,
  SpacingSettings
} from '../../types/template';