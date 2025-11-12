import type { 
  ResumeTemplate, 
  TemplateValidationResult, 
  TemplatePreview, 
  TemplateCache,
  TemplateCustomization,
  LayoutConfiguration,
  MarginSettings,
  SpacingSettings,
  ColumnSettings,
  PageBreakRule
} from '../types/template';
import type { ResumeData, StylingOptions } from '../types';

class TemplateManager {
  private cache: TemplateCache;
  private readonly CACHE_KEY = 'cvscriptly_template_cache';
  private readonly CACHE_VERSION = '1.0.0';

  constructor() {
    this.cache = this.loadCache();
    this.initializeDefaultTemplates();
  }

  /**
   * Get all available templates
   */
  getAvailableTemplates(): ResumeTemplate[] {
    return Array.from(this.cache.templates.values());
  }

  /**
   * Get templates by category
   */
  getTemplatesByCategory(category: 'modern' | 'classic' | 'creative'): ResumeTemplate[] {
    return this.getAvailableTemplates().filter(template => template.category === category);
  }

  /**
   * Get a specific template by ID
   */
  getTemplate(templateId: string): ResumeTemplate | null {
    return this.cache.templates.get(templateId) || null;
  }

  /**
   * Apply a template to resume data
   */
  applyTemplate(templateId: string, data: ResumeData): ResumeData {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template with ID ${templateId} not found`);
    }

    return {
      ...data,
      styling: { ...template.styling }
    };
  }

  /**
   * Customize a template with user preferences
   */
  customizeTemplate(templateId: string, customizations: Partial<TemplateCustomization>): ResumeTemplate {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template with ID ${templateId} not found`);
    }

    const customizedTemplate: ResumeTemplate = {
      ...template,
      id: `${templateId}_custom_${Date.now()}`,
      name: `${template.name} (Custom)`,
      customization: { ...template.customization, ...customizations },
      updatedAt: new Date()
    };

    // Apply customizations to styling
    if (customizations.primaryColor) {
      customizedTemplate.styling.sectionTitle.color = customizations.primaryColor;
    }
    if (customizations.secondaryColor) {
      customizedTemplate.styling.subheading.color = customizations.secondaryColor;
    }
    if (customizations.accentColor) {
      customizedTemplate.styling.heading.color = customizations.accentColor;
    }
    if (customizations.fontFamily) {
      customizedTemplate.styling.font.family = customizations.fontFamily;
      customizedTemplate.styling.heading.family = customizations.fontFamily;
      customizedTemplate.styling.subheading.family = customizations.fontFamily;
      customizedTemplate.styling.sectionTitle.family = customizations.fontFamily;
    }

    return customizedTemplate;
  }

  /**
   * Validate template compatibility and structure
   */
  validateTemplate(template: ResumeTemplate): TemplateValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic validation
    if (!template.id || template.id.trim() === '') {
      errors.push('Template ID is required');
    }
    if (!template.name || template.name.trim() === '') {
      errors.push('Template name is required');
    }
    if (!['modern', 'classic', 'creative'].includes(template.category)) {
      errors.push('Invalid template category');
    }

    // Styling validation
    if (!template.styling) {
      errors.push('Template styling is required');
    } else {
      if (!template.styling.font || !template.styling.font.family) {
        errors.push('Font family is required');
      }
      if (template.styling.font.size < 8 || template.styling.font.size > 16) {
        warnings.push('Font size should be between 8-16pt for readability');
      }
    }

    // Layout validation
    if (!template.layout) {
      errors.push('Template layout configuration is required');
    } else {
      if (template.layout.margins.top < 0.5 || template.layout.margins.top > 2) {
        warnings.push('Top margin should be between 0.5-2 inches for professional appearance');
      }
    }

    // ATS compatibility checks
    const atsCompatible = this.checkATSCompatibility(template);
    if (!atsCompatible && template.atsCompatible) {
      warnings.push('Template may not be fully ATS compatible');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      compatibility: {
        ats: atsCompatible,
        pdf: true, // Assume PDF compatibility for now
        docx: true, // Assume DOCX compatibility for now
        mobile: template.layout.sectionLayout !== 'two-column' // Two-column layouts may not be mobile-friendly
      }
    };
  }

  /**
   * Generate preview for a template
   */
  async generatePreview(templateId: string, sampleData?: Partial<ResumeData>): Promise<TemplatePreview> {
    const template = this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template with ID ${templateId} not found`);
    }

    // For now, return a placeholder preview
    // In a real implementation, this would generate an actual preview image
    const preview: TemplatePreview = {
      templateId,
      previewUrl: `/api/templates/${templateId}/preview`,
      thumbnailUrl: `/api/templates/${templateId}/thumbnail`,
      generatedAt: new Date()
    };

    this.cache.previews.set(templateId, preview);
    this.saveCache();

    return preview;
  }

  /**
   * Get cached preview for a template
   */
  getPreview(templateId: string): TemplatePreview | null {
    return this.cache.previews.get(templateId) || null;
  }

  /**
   * Clear template cache
   */
  clearCache(): void {
    this.cache = {
      templates: new Map(),
      previews: new Map(),
      lastUpdated: new Date(),
      version: this.CACHE_VERSION
    };
    this.initializeDefaultTemplates();
    this.saveCache();
  }

  /**
   * Load cache from localStorage
   */
  private loadCache(): TemplateCache {
    try {
      const cached = localStorage.getItem(this.CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.version === this.CACHE_VERSION) {
          return {
            templates: new Map(parsed.templates),
            previews: new Map(parsed.previews),
            lastUpdated: new Date(parsed.lastUpdated),
            version: parsed.version
          };
        }
      }
    } catch (error) {
      console.warn('Failed to load template cache:', error);
    }

    return {
      templates: new Map(),
      previews: new Map(),
      lastUpdated: new Date(),
      version: this.CACHE_VERSION
    };
  }

  /**
   * Save cache to localStorage
   */
  private saveCache(): void {
    try {
      const cacheData = {
        templates: Array.from(this.cache.templates.entries()),
        previews: Array.from(this.cache.previews.entries()),
        lastUpdated: this.cache.lastUpdated.toISOString(),
        version: this.cache.version
      };
      localStorage.setItem(this.CACHE_KEY, JSON.stringify(cacheData));
    } catch (error) {
      console.warn('Failed to save template cache:', error);
    }
  }

  /**
   * Check if template is ATS compatible
   */
  private checkATSCompatibility(template: ResumeTemplate): boolean {
    // Basic ATS compatibility checks
    const styling = template.styling;
    const layout = template.layout;

    // Font size should be readable
    if (styling.font.size < 10 || styling.font.size > 12) {
      return false;
    }

    // Should not use complex layouts
    if (layout.columns.count > 1 && layout.sectionLayout === 'two-column') {
      return false;
    }

    // Should use standard fonts
    const atsCompatibleFonts = [
      'Arial', 'Helvetica', 'Times New Roman', 'Calibri', 
      'Georgia', 'Verdana', 'Tahoma', 'Roboto'
    ];
    if (!atsCompatibleFonts.includes(styling.font.family)) {
      return false;
    }

    return true;
  }

  /**
   * Initialize default templates
   */
  private initializeDefaultTemplates(): void {
    const defaultTemplates = this.createDefaultTemplates();
    defaultTemplates.forEach(template => {
      this.cache.templates.set(template.id, template);
    });
    this.cache.lastUpdated = new Date();
    this.saveCache();
  }

  /**
   * Create default template configurations
   */
  private createDefaultTemplates(): ResumeTemplate[] {
    const now = new Date();

    const defaultMargins: MarginSettings = {
      top: 0.75,
      right: 0.75,
      bottom: 0.75,
      left: 0.75,
      unit: 'in'
    };

    const defaultSpacing: SpacingSettings = {
      sectionSpacing: 12,
      itemSpacing: 6,
      lineSpacing: 1.15,
      paragraphSpacing: 3
    };

    const singleColumn: ColumnSettings = {
      count: 1,
      gap: 0,
      widths: [100]
    };

    const defaultPageBreakRules: PageBreakRule[] = [{
      avoidOrphans: true,
      avoidWidows: true,
      keepSectionsTogether: true,
      minimumLinesBeforeBreak: 2
    }];

    return [
      // Modern Template
      {
        id: 'modern-professional',
        name: 'Modern Professional',
        description: 'Clean, contemporary design with subtle accents and modern typography',
        category: 'modern',
        preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjhmOWZhIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzMzMzMzMyIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk1vZGVybiBUZW1wbGF0ZTwvdGV4dD48L3N2Zz4=',
        styling: {
          font: { family: 'Roboto', size: 10, color: '#404040', weight: 'normal' },
          heading: { family: 'Roboto', size: 24, color: '#1a1a1a', weight: 'bold' },
          subheading: { family: 'Roboto', size: 11, color: '#1a1a1a', weight: 'bold' },
          sectionTitle: { family: 'Roboto', size: 12, color: '#2563eb', weight: 'bold' },
          lineHeight: 1.4,
        },
        layout: {
          margins: defaultMargins,
          spacing: { ...defaultSpacing, sectionSpacing: 16 },
          columns: singleColumn,
          pageBreakRules: defaultPageBreakRules,
          headerLayout: 'centered',
          sectionLayout: 'standard'
        },
        customization: {
          primaryColor: '#2563eb',
          secondaryColor: '#1a1a1a',
          accentColor: '#1a1a1a',
          fontFamily: 'Roboto',
          headerStyle: 'bold',
          bulletStyle: 'standard'
        },
        atsCompatible: true,
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },

      // Classic Template
      {
        id: 'classic-traditional',
        name: 'Classic Traditional',
        description: 'Timeless professional formatting with traditional typography and layout',
        category: 'classic',
        preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZmZmZmZmIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJUaW1lcyBOZXcgUm9tYW4iIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiMwMDAwMDAiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5DbGFzc2ljIFRlbXBsYXRlPC90ZXh0Pjwvc3ZnPg==',
        styling: {
          font: { family: 'Times New Roman', size: 11, color: '#000000', weight: 'normal' },
          heading: { family: 'Times New Roman', size: 26, color: '#000000', weight: 'bold' },
          subheading: { family: 'Times New Roman', size: 12, color: '#000000', weight: 'bold' },
          sectionTitle: { family: 'Times New Roman', size: 13, color: '#000000', weight: 'bold' },
          lineHeight: 1.2,
        },
        layout: {
          margins: defaultMargins,
          spacing: { ...defaultSpacing, sectionSpacing: 14 },
          columns: singleColumn,
          pageBreakRules: defaultPageBreakRules,
          headerLayout: 'centered',
          sectionLayout: 'standard'
        },
        customization: {
          primaryColor: '#000000',
          secondaryColor: '#000000',
          accentColor: '#000000',
          fontFamily: 'Times New Roman',
          headerStyle: 'bold',
          bulletStyle: 'standard'
        },
        atsCompatible: true,
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      },

      // Creative Template
      {
        id: 'creative-elegant',
        name: 'Creative Elegant',
        description: 'Sophisticated design with subtle creative elements while maintaining professionalism',
        category: 'creative',
        preview: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjI2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZmFmYWZhIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzM3NDE1MSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkNyZWF0aXZlIFRlbXBsYXRlPC90ZXh0Pjwvc3ZnPg==',
        styling: {
          font: { family: 'Helvetica', size: 10, color: '#374151', weight: 'normal' },
          heading: { family: 'Helvetica', size: 22, color: '#1f2937', weight: 'bold' },
          subheading: { family: 'Helvetica', size: 11, color: '#1f2937', weight: 'bold' },
          sectionTitle: { family: 'Helvetica', size: 12, color: '#7c3aed', weight: 'bold' },
          lineHeight: 1.3,
        },
        layout: {
          margins: defaultMargins,
          spacing: { ...defaultSpacing, sectionSpacing: 15 },
          columns: singleColumn,
          pageBreakRules: defaultPageBreakRules,
          headerLayout: 'left',
          sectionLayout: 'standard'
        },
        customization: {
          primaryColor: '#7c3aed',
          secondaryColor: '#1f2937',
          accentColor: '#1f2937',
          fontFamily: 'Helvetica',
          headerStyle: 'bold',
          bulletStyle: 'dash'
        },
        atsCompatible: true,
        version: '1.0.0',
        createdAt: now,
        updatedAt: now
      }
    ];
  }
}

// Export singleton instance
export const templateManager = new TemplateManager();
export default templateManager;