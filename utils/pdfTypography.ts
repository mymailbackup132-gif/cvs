import type { FontStyle } from '../types';

/**
 * Enhanced typography and styling system for professional PDF generation
 */

export interface TypographySettings {
  baseLineHeight: number;
  characterSpacing: number;
  wordSpacing: number;
  paragraphSpacing: number;
  visualHierarchy: VisualHierarchy;
}

export interface VisualHierarchy {
  name: HierarchyLevel;
  sectionTitle: HierarchyLevel;
  subheading: HierarchyLevel;
  body: HierarchyLevel;
  caption: HierarchyLevel;
}

export interface HierarchyLevel {
  fontSize: number;
  fontWeight: 'normal' | 'bold';
  lineHeight: number;
  marginTop: number;
  marginBottom: number;
  letterSpacing?: number;
}

export interface BulletPointStyle {
  symbol: string;
  indent: number;
  hangingIndent: number;
  spacing: number;
  alignment: 'left' | 'justified';
}

export interface ContactLayoutStyle {
  alignment: 'left' | 'center' | 'right';
  separator: string;
  lineSpacing: number;
  groupSpacing: number;
}

export class EnhancedTypographyManager {
  private doc: any;
  private settings: TypographySettings;

  constructor(doc: any) {
    this.doc = doc;
    this.settings = this.getDefaultTypographySettings();
  }

  /**
   * Get default professional typography settings
   */
  private getDefaultTypographySettings(): TypographySettings {
    return {
      baseLineHeight: 1.2,
      characterSpacing: 0,
      wordSpacing: 0,
      paragraphSpacing: 6,
      visualHierarchy: {
        name: {
          fontSize: 24,
          fontWeight: 'bold',
          lineHeight: 1.1,
          marginTop: 0,
          marginBottom: 8,
          letterSpacing: 0.5
        },
        sectionTitle: {
          fontSize: 14,
          fontWeight: 'bold',
          lineHeight: 1.2,
          marginTop: 18,
          marginBottom: 6,
          letterSpacing: 0.3
        },
        subheading: {
          fontSize: 12,
          fontWeight: 'bold',
          lineHeight: 1.15,
          marginTop: 12,
          marginBottom: 4,
          letterSpacing: 0.1
        },
        body: {
          fontSize: 11,
          fontWeight: 'normal',
          lineHeight: 1.15,
          marginTop: 0,
          marginBottom: 4,
          letterSpacing: 0
        },
        caption: {
          fontSize: 10,
          fontWeight: 'normal',
          lineHeight: 1.1,
          marginTop: 0,
          marginBottom: 2,
          letterSpacing: 0
        }
      }
    };
  }

  /**
   * Apply enhanced font styling with improved character spacing
   */
  applyEnhancedFontStyle(style: FontStyle, hierarchyLevel?: keyof VisualHierarchy): void {
    const family = this.getProfessionalFontFamily(style.family);
    const fontStyle = style.weight === 'bold' ? 'bold' : 'normal';
    
    // Set basic font properties
    this.doc.setFont(family, fontStyle);
    this.doc.setFontSize(style.size);
    this.doc.setTextColor(style.color);

    // Apply enhanced character spacing if hierarchy level is specified
    if (hierarchyLevel) {
      const hierarchy = this.settings.visualHierarchy[hierarchyLevel];
      if (hierarchy.letterSpacing) {
        this.doc.setCharSpace(hierarchy.letterSpacing);
      }
    }

    // Set word spacing for better readability
    if (this.settings.wordSpacing > 0) {
      this.doc.setWordSpace(this.settings.wordSpacing);
    }
  }

  /**
   * Get professional font family mapping
   */
  private getProfessionalFontFamily(family: string): string {
    const fontMappings: { [key: string]: string } = {
      // Serif fonts
      'Charter': 'times',
      'Georgia': 'times',
      'Times New Roman': 'times',
      'Garamond': 'times',
      'Minion Pro': 'times',
      
      // Sans-serif fonts
      'Helvetica': 'helvetica',
      'Arial': 'helvetica',
      'Calibri': 'helvetica',
      'Open Sans': 'helvetica',
      'Lato': 'helvetica',
      'Source Sans Pro': 'helvetica',
      
      // Monospace fonts
      'Courier New': 'courier',
      'Monaco': 'courier',
      'Consolas': 'courier'
    };

    return fontMappings[family] || 'helvetica';
  }

  /**
   * Create professional visual hierarchy
   */
  applyVisualHierarchy(level: keyof VisualHierarchy, text: string, x: number, y: number, options: {
    maxWidth?: number;
    align?: 'left' | 'center' | 'right';
    color?: string;
  } = {}): { height: number; lines: string[] } {
    const hierarchy = this.settings.visualHierarchy[level];
    const { maxWidth, align = 'left', color } = options;

    // Apply hierarchy styling
    const fontStyle = hierarchy.fontWeight === 'bold' ? 'bold' : 'normal';
    this.doc.setFont('helvetica', fontStyle);
    this.doc.setFontSize(hierarchy.fontSize);
    
    if (color) {
      this.doc.setTextColor(color);
    }

    if (hierarchy.letterSpacing) {
      this.doc.setCharSpace(hierarchy.letterSpacing);
    }

    // Handle text wrapping if maxWidth is specified
    let lines: string[] = [text];
    if (maxWidth) {
      lines = this.doc.splitTextToSize(text, maxWidth);
    }

    // Calculate total height
    const lineHeight = hierarchy.fontSize * hierarchy.lineHeight;
    const totalHeight = lines.length * lineHeight + hierarchy.marginTop + hierarchy.marginBottom;

    // Render text
    const renderY = y + hierarchy.marginTop;
    lines.forEach((line: string, index: number) => {
      const currentY = renderY + (index * lineHeight);
      if (align === 'center') {
        this.doc.text(line, x, currentY, { align: 'center' });
      } else if (align === 'right') {
        this.doc.text(line, x, currentY, { align: 'right' });
      } else {
        this.doc.text(line, x, currentY);
      }
    });

    // Reset character spacing
    this.doc.setCharSpace(0);

    return { height: totalHeight, lines };
  }

  /**
   * Enhanced bullet point formatting with professional styling
   */
  renderProfessionalBulletPoint(
    text: string, 
    x: number, 
    y: number, 
    maxWidth: number,
    style: Partial<BulletPointStyle> = {}
  ): { height: number; lines: string[] } {
    const bulletStyle: BulletPointStyle = {
      symbol: '•',
      indent: 20,
      hangingIndent: 15,
      spacing: 4,
      alignment: 'left',
      ...style
    };

    const bulletX = x + bulletStyle.indent;
    const textX = bulletX + bulletStyle.hangingIndent;
    const textMaxWidth = maxWidth - bulletStyle.indent - bulletStyle.hangingIndent;

    // Wrap text to fit within available width
    const lines = this.doc.splitTextToSize(text, textMaxWidth);
    const lineHeight = this.doc.getLineHeight();

    // Render bullet symbol
    this.doc.text(bulletStyle.symbol, bulletX, y);

    // Render text lines with hanging indent
    lines.forEach((line: string, index: number) => {
      const currentY = y + (index * lineHeight);
      this.doc.text(line, textX, currentY);
    });

    const totalHeight = lines.length * lineHeight + bulletStyle.spacing;
    return { height: totalHeight, lines };
  }

  /**
   * Enhanced contact information layout with professional formatting
   */
  renderContactInformation(
    contactParts: string[], 
    x: number, 
    y: number, 
    maxWidth: number,
    style: Partial<ContactLayoutStyle> = {}
  ): { height: number; width: number } {
    const contactStyle: ContactLayoutStyle = {
      alignment: 'center',
      separator: ' | ',
      lineSpacing: 1.1,
      groupSpacing: 4,
      ...style
    };

    const filteredParts = contactParts.filter(Boolean);
    if (filteredParts.length === 0) {
      return { height: 0, width: 0 };
    }

    // Try to fit all contact info on one line
    const singleLineText = filteredParts.join(contactStyle.separator);
    const singleLineWidth = this.doc.getTextWidth(singleLineText);

    if (singleLineWidth <= maxWidth) {
      // Single line layout
      const renderX = contactStyle.alignment === 'center' ? x + maxWidth / 2 : x;
      const textOptions = contactStyle.alignment === 'center' ? { align: 'center' } : {};
      
      this.doc.text(singleLineText, renderX, y, textOptions);
      
      return { 
        height: this.doc.getLineHeight() * contactStyle.lineSpacing, 
        width: singleLineWidth 
      };
    } else {
      // Multi-line layout - group related items
      const groups = this.groupContactInformation(filteredParts);
      let currentY = y;
      let maxLineWidth = 0;

      groups.forEach((group, index) => {
        const groupText = group.join(contactStyle.separator);
        const groupWidth = this.doc.getTextWidth(groupText);
        maxLineWidth = Math.max(maxLineWidth, groupWidth);

        const renderX = contactStyle.alignment === 'center' ? x + maxWidth / 2 : x;
        const textOptions = contactStyle.alignment === 'center' ? { align: 'center' } : {};
        
        this.doc.text(groupText, renderX, currentY, textOptions);
        currentY += this.doc.getLineHeight() * contactStyle.lineSpacing;
        
        if (index < groups.length - 1) {
          currentY += contactStyle.groupSpacing;
        }
      });

      return { 
        height: currentY - y, 
        width: maxLineWidth 
      };
    }
  }

  /**
   * Group contact information intelligently
   */
  private groupContactInformation(contactParts: string[]): string[][] {
    const groups: string[][] = [];
    let currentGroup: string[] = [];

    contactParts.forEach(part => {
      // Start new group if current group would be too long
      const testGroup = [...currentGroup, part];
      const testText = testGroup.join(' | ');
      const testWidth = this.doc.getTextWidth(testText);

      if (testWidth > 400 && currentGroup.length > 0) { // 400pt is reasonable line length
        groups.push([...currentGroup]);
        currentGroup = [part];
      } else {
        currentGroup.push(part);
      }
    });

    if (currentGroup.length > 0) {
      groups.push(currentGroup);
    }

    return groups;
  }

  /**
   * Apply consistent spacing throughout the document
   */
  getConsistentSpacing(type: 'section' | 'item' | 'paragraph' | 'line'): number {
    switch (type) {
      case 'section':
        return 18;
      case 'item':
        return 12;
      case 'paragraph':
        return this.settings.paragraphSpacing;
      case 'line':
        return this.doc.getLineHeight() * this.settings.baseLineHeight;
      default:
        return 6;
    }
  }

  /**
   * Calculate optimal line height for readability
   */
  getOptimalLineHeight(fontSize: number): number {
    // Professional typography rule: line height should be 120-145% of font size
    return fontSize * 1.25;
  }

  /**
   * Apply professional text alignment and justification
   */
  applyTextAlignment(
    text: string, 
    x: number, 
    y: number, 
    maxWidth: number, 
    alignment: 'left' | 'center' | 'right' | 'justify'
  ): void {
    if (alignment === 'justify') {
      // Simple justification by adjusting word spacing
      const words = text.split(' ');
      if (words.length > 1) {
        const textWidth = this.doc.getTextWidth(text);
        const extraSpace = maxWidth - textWidth;
        const spacePerGap = extraSpace / (words.length - 1);
        
        let currentX = x;
        words.forEach((word, index) => {
          this.doc.text(word, currentX, y);
          if (index < words.length - 1) {
            currentX += this.doc.getTextWidth(word) + this.doc.getTextWidth(' ') + spacePerGap;
          }
        });
      } else {
        this.doc.text(text, x, y);
      }
    } else {
      const textOptions = alignment === 'left' ? {} : { align: alignment };
      const renderX = alignment === 'center' ? x + maxWidth / 2 : 
                     alignment === 'right' ? x + maxWidth : x;
      this.doc.text(text, renderX, y, textOptions);
    }
  }
}

export default EnhancedTypographyManager;