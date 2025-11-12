import type { StylingOptions } from '../types';

export interface MarginSettings {
  top: number;
  right: number;
  bottom: number;
  left: number;
  unit: 'pt' | 'in' | 'mm';
}

export interface SpacingSettings {
  sectionSpacing: number;
  itemSpacing: number;
  lineSpacing: number;
  paragraphSpacing: number;
}

export interface ColumnSettings {
  count: number;
  gap: number;
  widths?: number[]; // percentages for each column
}

export interface PageBreakRule {
  avoidOrphans: boolean;
  avoidWidows: boolean;
  keepSectionsTogether: boolean;
  minimumLinesBeforeBreak: number;
}

export interface LayoutConfiguration {
  margins: MarginSettings;
  spacing: SpacingSettings;
  columns: ColumnSettings;
  pageBreakRules: PageBreakRule[];
  headerLayout: 'centered' | 'left' | 'split';
  sectionLayout: 'standard' | 'sidebar' | 'two-column';
}

export interface TemplateCustomization {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
  headerStyle?: 'bold' | 'normal' | 'light';
  bulletStyle?: 'standard' | 'dash' | 'arrow' | 'none';
}

export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'creative';
  preview: string; // base64 encoded preview image or URL
  styling: StylingOptions;
  layout: LayoutConfiguration;
  customization: TemplateCustomization;
  atsCompatible: boolean;
  version: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  compatibility: {
    ats: boolean;
    pdf: boolean;
    docx: boolean;
    mobile: boolean;
  };
}

export interface TemplatePreview {
  templateId: string;
  previewUrl: string;
  thumbnailUrl: string;
  generatedAt: Date;
}

export interface TemplateCache {
  templates: Map<string, ResumeTemplate>;
  previews: Map<string, TemplatePreview>;
  lastUpdated: Date;
  version: string;
}