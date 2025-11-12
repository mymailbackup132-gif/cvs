import type { ResumeData, FontStyle } from '../types';
import EnhancedTypographyManager from './pdfTypography';

declare global {
  interface Window {
    jsPDF: any;
  }
}

// Enhanced layout constants for professional formatting
const PAGE_MARGIN = 54; // 0.75 inches (54 points) as per requirements
const SECTION_SPACING = 18;
const ITEM_SPACING = 12;
const HEADING_SPACING = 6;
const LIST_INDENT = 20;
const MIN_LINES_BEFORE_BREAK = 3; // Minimum lines to keep together before page break
const ORPHAN_WIDOW_THRESHOLD = 2; // Minimum lines to prevent orphans/widows

interface LayoutContext {
  doc: any;
  pageWidth: number;
  pageHeight: number;
  contentWidth: number;
  currentY: number;
  lineHeight: number;
  styling: any;
  typography: EnhancedTypographyManager;
}

interface TextMeasurement {
  width: number;
  height: number;
  lines: string[];
}

interface PageBreakRule {
  avoidOrphans: boolean;
  avoidWidows: boolean;
  keepSectionsTogether: boolean;
  minimumLinesBeforeBreak: number;
}

class AdvancedLayoutManager {
  private context: LayoutContext;
  private pageBreakRules: PageBreakRule;

  constructor(context: LayoutContext) {
    this.context = context;
    this.pageBreakRules = {
      avoidOrphans: true,
      avoidWidows: true,
      keepSectionsTogether: true,
      minimumLinesBeforeBreak: MIN_LINES_BEFORE_BREAK
    };
  }

  /**
   * Intelligent text wrapping at word boundaries with proper hyphenation
   */
  wrapTextIntelligently(text: string, maxWidth: number): string[] {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = this.context.doc.getTextWidth(testLine);

      if (testWidth <= maxWidth) {
        currentLine = testLine;
      } else {
        // If current line has content, push it and start new line
        if (currentLine) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          // Word is too long, need to break it
          const brokenWord = this.breakLongWord(word, maxWidth);
          lines.push(...brokenWord.slice(0, -1));
          currentLine = brokenWord[brokenWord.length - 1];
        }
      }
    }

    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  /**
   * Break long words that don't fit on a single line
   */
  private breakLongWord(word: string, maxWidth: number): string[] {
    const lines: string[] = [];
    let currentPart = '';

    for (let i = 0; i < word.length; i++) {
      const testPart = currentPart + word[i];
      const testWidth = this.context.doc.getTextWidth(testPart + '-');

      if (testWidth <= maxWidth && i < word.length - 1) {
        currentPart = testPart;
      } else {
        if (currentPart) {
          lines.push(currentPart + (i < word.length - 1 ? '-' : ''));
          currentPart = word[i];
        } else {
          // Single character doesn't fit, force it
          lines.push(word[i]);
        }
      }
    }

    if (currentPart) {
      lines.push(currentPart);
    }

    return lines;
  }

  /**
   * Check if content should trigger a page break with orphan/widow prevention
   */
  shouldBreakPage(contentHeight: number, isNewSection: boolean = false): boolean {
    const remainingSpace = this.context.pageHeight - PAGE_MARGIN - this.context.currentY;
    
    // If it's a new section and we're close to the bottom, break
    if (isNewSection && remainingSpace < contentHeight + SECTION_SPACING * 2) {
      return true;
    }

    // Standard page break check
    if (remainingSpace < contentHeight) {
      return true;
    }

    return false;
  }

  /**
   * Smart page break with section-aware breaking
   */
  handlePageBreak(isNewSection: boolean = false): void {
    this.context.doc.addPage();
    this.context.currentY = PAGE_MARGIN;
    
    // Ensure consistent margins on new page
    this.ensureConsistentMargins();
  }

  /**
   * Ensure consistent margins and spacing across pages
   */
  private ensureConsistentMargins(): void {
    // Reset any page-specific settings to maintain consistency
    this.context.doc.setLineWidth(0.5);
    this.context.doc.setDrawColor(this.context.styling.font.color);
  }

  /**
   * Add text with advanced layout management
   */
  addManagedText(
    text: string, 
    x: number, 
    maxWidth: number, 
    options: {
      isListItem?: boolean;
      indent?: number;
      align?: 'left' | 'center' | 'right';
      preventOrphan?: boolean;
      isSection?: boolean;
    } = {}
  ): void {
    const { 
      isListItem = false, 
      indent = 0, 
      align = 'left', 
      preventOrphan = true,
      isSection = false 
    } = options;

    const textX = x + indent;
    const textMaxWidth = maxWidth - indent;
    let lines: string[];

    if (isListItem) {
      const bullet = '•  ';
      const bulletWidth = this.context.doc.getTextWidth(bullet);
      const itemMaxWidth = textMaxWidth - bulletWidth;
      lines = this.wrapTextIntelligently(text, itemMaxWidth);
    } else {
      lines = this.wrapTextIntelligently(text, textMaxWidth);
    }

    // Orphan/widow prevention
    if (preventOrphan && lines.length > 1) {
      const totalHeight = lines.length * this.context.lineHeight;
      const remainingSpace = this.context.pageHeight - PAGE_MARGIN - this.context.currentY;

      // If we can't fit at least ORPHAN_WIDOW_THRESHOLD lines, break page
      if (remainingSpace < ORPHAN_WIDOW_THRESHOLD * this.context.lineHeight && 
          remainingSpace < totalHeight) {
        this.handlePageBreak(isSection);
      }
    }

    // Render the lines
    lines.forEach((line: string, index: number) => {
      // Check for page break before each line
      if (this.shouldBreakPage(this.context.lineHeight)) {
        this.handlePageBreak();
      }

      if (isListItem) {
        if (index === 0) {
          const bullet = '•  ';
          this.context.doc.text(bullet + line, textX, this.context.currentY);
        } else {
          const bulletWidth = this.context.doc.getTextWidth('•  ');
          this.context.doc.text(line, textX + bulletWidth, this.context.currentY);
        }
      } else {
        const textOptions = align === 'left' ? {} : { align };
        const renderX = align === 'center' ? this.context.pageWidth / 2 : textX;
        this.context.doc.text(line, renderX, this.context.currentY, textOptions);
      }

      this.context.currentY += this.context.lineHeight;
    });
  }

  /**
   * Measure text dimensions for layout planning
   */
  measureText(text: string, maxWidth: number): TextMeasurement {
    const lines = this.wrapTextIntelligently(text, maxWidth);
    const width = Math.max(...lines.map(line => this.context.doc.getTextWidth(line)));
    const height = lines.length * this.context.lineHeight;

    return { width, height, lines };
  }

  /**
   * Add section with intelligent spacing and page break handling
   */
  addSection(title: string, renderContent: () => void): void {
    const titleHeight = this.context.styling.sectionTitle.size + HEADING_SPACING * 4;
    
    // Check if we should start section on new page
    if (this.shouldBreakPage(titleHeight + SECTION_SPACING, true)) {
      this.handlePageBreak(true);
    }

    // Render section title
    this.renderSectionTitle(title);
    
    // Render section content
    renderContent();
    
    // Add section spacing
    this.context.currentY += SECTION_SPACING;
  }

  private renderSectionTitle(title: string): void {
    const { doc, styling, typography, contentWidth } = this.context;
    
    // Use enhanced typography for section titles
    const result = typography.applyVisualHierarchy(
      'sectionTitle', 
      title, 
      PAGE_MARGIN, 
      this.context.currentY,
      { 
        maxWidth: contentWidth,
        color: styling.sectionTitle.color 
      }
    );
    
    this.context.currentY += result.height;
    
    // Add professional underline
    doc.setLineWidth(0.75);
    doc.setDrawColor(styling.sectionTitle.color);
    doc.line(PAGE_MARGIN, this.context.currentY, this.context.pageWidth - PAGE_MARGIN, this.context.currentY);
    this.context.currentY += HEADING_SPACING * 2;
  }

  private applyFontStyle(style: FontStyle): void {
    const family = this.getPdfFontFamily(style.family);
    const fontStyle = style.weight === 'bold' ? 'bold' : 'normal';
    this.context.doc.setFont(family, fontStyle);
    this.context.doc.setFontSize(style.size);
    this.context.doc.setTextColor(style.color);
  }

  private getPdfFontFamily(family: string): string {
    const serifFonts = ['Charter', 'Georgia', 'Times New Roman', 'Garamond'];
    return serifFonts.includes(family) ? 'times' : 'helvetica';
  }
}

export { AdvancedLayoutManager, type LayoutContext, type PageBreakRule };
/**
 
* Enhanced PDF generation with advanced formatting and layout management
 */
export const generateEnhancedPdfBlob = (data: ResumeData): Blob => {
  const { jsPDF } = window;
  if (!jsPDF) {
    throw new Error('jsPDF library is not loaded. Please check your internet connection.');
  }
  
  // Create PDF with A4 format (as per requirements)
  const doc = new jsPDF({
    orientation: 'p',
    unit: 'pt',
    format: 'a4'  // Changed to A4 as per requirements
  });

  const { personalDetails, summary, styling, sectionOrder, ...sectionsData } = data;
  const PAGE_WIDTH = doc.internal.pageSize.getWidth();
  const PAGE_HEIGHT = doc.internal.pageSize.getHeight();
  const CONTENT_WIDTH = PAGE_WIDTH - 2 * PAGE_MARGIN;
  
  // Initialize enhanced typography manager
  const typography = new EnhancedTypographyManager(doc);
  
  // Create layout context
  const context: LayoutContext = {
    doc,
    pageWidth: PAGE_WIDTH,
    pageHeight: PAGE_HEIGHT,
    contentWidth: CONTENT_WIDTH,
    currentY: PAGE_MARGIN,
    lineHeight: doc.getLineHeight() * styling.lineHeight,
    styling,
    typography
  };

  const layoutManager = new AdvancedLayoutManager(context);

  // Helper function to apply font styles
  const applyFontStyle = (style: FontStyle) => {
    const family = style.family.includes('serif') || 
                   ['Charter', 'Georgia', 'Times New Roman', 'Garamond'].includes(style.family) 
                   ? 'times' : 'helvetica';
    const fontStyle = style.weight === 'bold' ? 'bold' : 'normal';
    doc.setFont(family, fontStyle);
    doc.setFontSize(style.size);
    doc.setTextColor(style.color);
  };

  // --- ENHANCED HEADER SECTION ---
  // Professional name rendering with enhanced typography
  const nameResult = typography.applyVisualHierarchy(
    'name',
    personalDetails.name,
    PAGE_WIDTH / 2,
    context.currentY,
    { 
      align: 'center',
      color: styling.heading.color 
    }
  );
  context.currentY += nameResult.height;

  // Enhanced contact information layout with professional formatting
  const contactParts = [
    personalDetails.location,
    personalDetails.email,
    personalDetails.phone,
    personalDetails.website,
    personalDetails.linkedin,
    personalDetails.github
  ].filter(Boolean);
  
  if (contactParts.length > 0) {
    applyFontStyle({...styling.font, size: styling.font.size * 0.9});
    const contactResult = typography.renderContactInformation(
      contactParts,
      0,
      context.currentY,
      PAGE_WIDTH,
      { 
        alignment: 'center',
        separator: ' | ',
        lineSpacing: 1.1 
      }
    );
    context.currentY += contactResult.height + HEADING_SPACING;
  }
  
  // Professional separator line
  doc.setDrawColor(styling.font.color);
  doc.setLineWidth(0.5);
  doc.line(PAGE_MARGIN, context.currentY, PAGE_WIDTH - PAGE_MARGIN, context.currentY);
  context.currentY += SECTION_SPACING;

  // --- SUMMARY SECTION ---
  if (summary) {
    layoutManager.addSection('Summary', () => {
      applyFontStyle(styling.font);
      layoutManager.addManagedText(summary, PAGE_MARGIN, CONTENT_WIDTH, {
        isSection: true
      });
    });
  }
  
  // --- SECTION RENDERERS WITH ENHANCED FORMATTING ---
  const sectionRenderers: { [key: string]: () => void } = {
    experience: () => {
      const items = sectionsData.experience.filter(e => e.role);
      if (items.length === 0) return;
      
      layoutManager.addSection('Experience', () => {
        items.forEach((exp, index) => {
          // Enhanced experience item layout
          applyFontStyle(styling.subheading);
          
          const roleText = exp.role;
          const companyText = exp.company ? `, ${exp.company}` : '';
          const locationText = exp.location ? ` -- ${exp.location}` : '';
          const dateText = `${exp.startDate}${exp.endDate ? ` - ${exp.endDate}` : ''}`;
          
          const leftPart = `${roleText}${companyText}${locationText}`;
          const leftWidth = doc.getTextWidth(leftPart);
          const dateWidth = doc.getTextWidth(dateText);
          
          // Intelligent layout based on content width
          if (leftWidth + dateWidth + 20 < CONTENT_WIDTH) {
            // Single line layout
            if (layoutManager.shouldBreakPage(context.lineHeight * 2)) {
              layoutManager.handlePageBreak();
            }
            doc.text(leftPart, PAGE_MARGIN, context.currentY);
            doc.text(dateText, PAGE_WIDTH - PAGE_MARGIN, context.currentY, { align: 'right' });
            context.currentY += doc.getTextDimensions(leftPart).h;
          } else {
            // Multi-line layout with proper spacing
            layoutManager.addManagedText(leftPart, PAGE_MARGIN, CONTENT_WIDTH, {
              preventOrphan: true
            });
            applyFontStyle({...styling.font, size: styling.font.size * 0.9});
            layoutManager.addManagedText(dateText, PAGE_MARGIN, CONTENT_WIDTH, {
              preventOrphan: false
            });
          }
          
          context.currentY += ITEM_SPACING;
          
          // Enhanced bullet point formatting with professional styling
          if (exp.highlights && exp.highlights.filter(h => h).length > 0) {
            applyFontStyle(styling.font);
            exp.highlights.filter(h => h).forEach(highlight => {
              if (layoutManager.shouldBreakPage(context.lineHeight * 2)) {
                layoutManager.handlePageBreak();
              }
              
              const bulletResult = typography.renderProfessionalBulletPoint(
                highlight,
                PAGE_MARGIN,
                context.currentY,
                CONTENT_WIDTH,
                {
                  symbol: '•',
                  indent: LIST_INDENT,
                  hangingIndent: 15,
                  spacing: 4
                }
              );
              context.currentY += bulletResult.height;
            });
          }
          
          // Add spacing between experience items
          if (index < items.length - 1) {
            context.currentY += ITEM_SPACING;
          }
        });
      });
    },
    
    education: () => {
      const items = sectionsData.education.filter(e => e.university);
      if (items.length === 0) return;
      
      layoutManager.addSection('Education', () => {
        items.forEach((edu, index) => {
          applyFontStyle(styling.subheading);
          
          const universityText = edu.university;
          const degreeText = edu.degree ? `, ${edu.degree}` : '';
          const dateText = `${edu.startDate}${edu.endDate ? ` - ${edu.endDate}` : ''}`;
          
          const leftPart = `${universityText}${degreeText}`;
          const leftWidth = doc.getTextWidth(leftPart);
          const dateWidth = doc.getTextWidth(dateText);
          
          // Intelligent layout
          if (leftWidth + dateWidth + 20 < CONTENT_WIDTH) {
            if (layoutManager.shouldBreakPage(context.lineHeight * 2)) {
              layoutManager.handlePageBreak();
            }
            doc.text(leftPart, PAGE_MARGIN, context.currentY);
            doc.text(dateText, PAGE_WIDTH - PAGE_MARGIN, context.currentY, { align: 'right' });
            context.currentY += doc.getTextDimensions(leftPart).h;
          } else {
            layoutManager.addManagedText(leftPart, PAGE_MARGIN, CONTENT_WIDTH);
            applyFontStyle({...styling.font, size: styling.font.size * 0.9});
            layoutManager.addManagedText(dateText, PAGE_MARGIN, CONTENT_WIDTH);
          }
          
          context.currentY += ITEM_SPACING / 2;
          
          // Enhanced GPA and coursework formatting
          if (edu.gpa || (edu.coursework && edu.coursework.filter(c => c).length > 0)) {
            applyFontStyle(styling.font);
            if (edu.gpa) {
              const gpaResult = typography.renderProfessionalBulletPoint(
                `GPA: ${edu.gpa}`,
                PAGE_MARGIN,
                context.currentY,
                CONTENT_WIDTH,
                { indent: LIST_INDENT, hangingIndent: 15, spacing: 4 }
              );
              context.currentY += gpaResult.height;
            }
            if (edu.coursework && edu.coursework.filter(c => c).length > 0) {
              const courseworkResult = typography.renderProfessionalBulletPoint(
                `Coursework: ${edu.coursework.filter(c => c).join(', ')}`,
                PAGE_MARGIN,
                context.currentY,
                CONTENT_WIDTH,
                { indent: LIST_INDENT, hangingIndent: 15, spacing: 4 }
              );
              context.currentY += courseworkResult.height;
            }
          }
          
          if (index < items.length - 1) {
            context.currentY += ITEM_SPACING / 2;
          }
        });
      });
    },
    
    projects: () => {
      const items = sectionsData.projects.filter(p => p.name);
      if (items.length === 0) return;
      
      layoutManager.addSection('Projects', () => {
        items.forEach((proj, index) => {
          applyFontStyle(styling.subheading);
          
          const nameText = proj.name;
          const urlText = proj.url || '';
          
          const nameWidth = doc.getTextWidth(nameText);
          const urlWidth = urlText ? doc.getTextWidth(urlText) : 0;
          
          // Enhanced project layout
          if (nameWidth + urlWidth + 20 < CONTENT_WIDTH) {
            if (layoutManager.shouldBreakPage(context.lineHeight * 2)) {
              layoutManager.handlePageBreak();
            }
            doc.text(nameText, PAGE_MARGIN, context.currentY);
            if (urlText) {
              const url = `https://${urlText.replace(/^https?:\/\//, '')}`;
              applyFontStyle({...styling.font, size: styling.font.size * 0.9, color: '#007BFF'});
              doc.textWithLink(urlText, PAGE_WIDTH - PAGE_MARGIN, context.currentY, { url, align: 'right' });
            }
            context.currentY += doc.getTextDimensions(nameText).h;
          } else {
            layoutManager.addManagedText(nameText, PAGE_MARGIN, CONTENT_WIDTH);
            if (urlText) {
              const url = `https://${urlText.replace(/^https?:\/\//, '')}`;
              applyFontStyle({...styling.font, size: styling.font.size * 0.9, color: '#007BFF'});
              doc.textWithLink(urlText, PAGE_MARGIN, context.currentY, { url });
              context.currentY += doc.getTextDimensions(urlText).h;
            }
          }
          
          context.currentY += ITEM_SPACING / 2;
          
          // Enhanced project details with professional bullet formatting
          if (proj.description || (proj.tools && proj.tools.filter(t => t).length > 0)) {
            applyFontStyle(styling.font);
            if (proj.description) {
              const descResult = typography.renderProfessionalBulletPoint(
                proj.description,
                PAGE_MARGIN,
                context.currentY,
                CONTENT_WIDTH,
                { indent: LIST_INDENT, hangingIndent: 15, spacing: 4 }
              );
              context.currentY += descResult.height;
            }
            if (proj.tools && proj.tools.filter(t => t).length > 0) {
              const toolsResult = typography.renderProfessionalBulletPoint(
                `Tools Used: ${proj.tools.filter(t => t).join(', ')}`,
                PAGE_MARGIN,
                context.currentY,
                CONTENT_WIDTH,
                { indent: LIST_INDENT, hangingIndent: 15, spacing: 4 }
              );
              context.currentY += toolsResult.height;
            }
          }
          
          if (index < items.length - 1) {
            context.currentY += ITEM_SPACING / 2;
          }
        });
      });
    },
    
    skills: () => {
      const items = sectionsData.skills.filter(s => s.skills.filter(i => i).length > 0);
      if (items.length === 0) return;
      
      layoutManager.addSection('Skills', () => {
        items.forEach((skillGroup, index) => {
          const skillsText = skillGroup.skills.filter(s => s).join(', ');
          
          if (skillGroup.category) {
            const categoryText = `${skillGroup.category}: `;
            applyFontStyle({...styling.font, weight: 'bold'});
            const categoryWidth = doc.getTextWidth(categoryText);
            
            if (layoutManager.shouldBreakPage(context.lineHeight)) {
              layoutManager.handlePageBreak();
            }
            
            doc.text(categoryText, PAGE_MARGIN, context.currentY);
            
            applyFontStyle(styling.font);
            const remainingWidth = CONTENT_WIDTH - categoryWidth;
            const skillLines = layoutManager.wrapTextIntelligently(skillsText, remainingWidth);
            
            doc.text(skillLines[0] || '', PAGE_MARGIN + categoryWidth, context.currentY);
            context.currentY += context.lineHeight;

            for (let i = 1; i < skillLines.length; i++) {
              if (layoutManager.shouldBreakPage(context.lineHeight)) {
                layoutManager.handlePageBreak();
              }
              doc.text(skillLines[i], PAGE_MARGIN + categoryWidth, context.currentY);
              context.currentY += context.lineHeight;
            }
          } else {
            applyFontStyle(styling.font);
            layoutManager.addManagedText(skillsText, PAGE_MARGIN, CONTENT_WIDTH);
          }
          
          if (index < items.length - 1) {
            context.currentY += 6;
          }
        });
      });
    },
    
    customSections: () => {
      const items = sectionsData.customSections.filter(s => s.title && s.content.some(c => c));
      if (items.length === 0) return;
      
      items.forEach(section => {
        layoutManager.addSection(section.title, () => {
          applyFontStyle(styling.font);
          section.content.filter(c => c).forEach(content => {
            const contentResult = typography.renderProfessionalBulletPoint(
              content,
              PAGE_MARGIN,
              context.currentY,
              CONTENT_WIDTH,
              { indent: LIST_INDENT, hangingIndent: 15, spacing: 4 }
            );
            context.currentY += contentResult.height;
          });
        });
      });
    },
  };

  // Render sections in specified order
  sectionOrder.forEach(key => {
    if (sectionRenderers[key]) {
      sectionRenderers[key]();
    }
  });

  return doc.output('blob');
};