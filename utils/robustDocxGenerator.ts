import type { ResumeData } from '../types';
import { libraryLoadingService } from '../services/libraryLoadingService';
import { errorReportingService } from '../services/errorReportingService';
import { generateEnhancedDocxBlob } from './docxGenerator';

interface DocxGenerationOptions {
  retries?: number;
  timeout?: number;
  fallbackToBasic?: boolean;
  template?: 'modern' | 'classic' | 'creative';
  enableHyperlinks?: boolean;
}

interface DocxGenerationResult {
  success: boolean;
  blob?: Blob;
  error?: Error;
  method?: 'enhanced' | 'basic' | 'fallback';
  generationTime?: number;
}

class RobustDocxGenerator {
  private defaultOptions: DocxGenerationOptions = {
    retries: 3,
    timeout: 45000, // DOCX generation can take longer
    fallbackToBasic: true,
    template: 'modern',
    enableHyperlinks: true
  };

  public async generateDocx(data: ResumeData, options?: DocxGenerationOptions): Promise<DocxGenerationResult> {
    const opts = { ...this.defaultOptions, ...options };
    const startTime = performance.now();

    // First, ensure the library is loaded
    try {
      await this.ensureDocxLibraryLoaded();
    } catch (libraryError) {
      return this.handleLibraryLoadFailure(libraryError as Error, data, opts);
    }

    // Try enhanced generation with retries
    for (let attempt = 0; attempt < (opts.retries || 3); attempt++) {
      try {
        const result = await this.attemptDocxGeneration(data, opts, attempt);
        const generationTime = performance.now() - startTime;

        return {
          success: true,
          blob: result,
          method: 'enhanced',
          generationTime
        };

      } catch (error) {
        const isLastAttempt = attempt === (opts.retries || 3) - 1;
        
        // Log the error
        errorReportingService.reportError(
          error as Error,
          {
            component: 'docx_generator',
            action: 'generate_docx',
            resumeDataSize: JSON.stringify(data).length,
            templateId: opts.template,
            browserInfo: {
              userAgent: navigator.userAgent,
              language: navigator.language,
              platform: navigator.platform,
              cookieEnabled: navigator.cookieEnabled,
              onLine: navigator.onLine,
              screenResolution: `${screen.width}x${screen.height}`,
              viewportSize: `${window.innerWidth}x${window.innerHeight}`
            }
          },
          'high',
          'docx_generation',
          attempt
        );

        if (isLastAttempt) {
          // Try fallback methods
          return this.tryFallbackGeneration(data, error as Error, startTime, opts);
        }

        // Wait before retry with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // This should never be reached, but just in case
    return {
      success: false,
      error: new Error('DOCX generation failed after all attempts')
    };
  }

  private async ensureDocxLibraryLoaded(): Promise<void> {
    const maxAttempts = 3;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        await libraryLoadingService.ensureLibraryLoaded('docx');
        return;
      } catch (error) {
        if (attempt === maxAttempts - 1) {
          throw new Error(
            'DOCX library failed to load after multiple attempts. ' +
            'Please check your internet connection and try refreshing the page.'
          );
        }
        
        // Wait before retry
        const delay = Math.min(1000 * Math.pow(2, attempt), 3000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  private async attemptDocxGeneration(
    data: ResumeData, 
    options: DocxGenerationOptions, 
    attempt: number
  ): Promise<Blob> {
    // Add timeout wrapper
    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`DOCX generation timed out after ${options.timeout}ms (attempt ${attempt + 1})`));
      }, options.timeout);

      try {
        // Use the enhanced DOCX generator
        const blob = await generateEnhancedDocxBlob(data, {
          template: options.template,
          enableHyperlinks: options.enableHyperlinks,
          useNativeStyles: true
        });
        clearTimeout(timeoutId);
        resolve(blob);
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }

  private async tryFallbackGeneration(
    data: ResumeData, 
    originalError: Error, 
    startTime: number,
    options: DocxGenerationOptions
  ): Promise<DocxGenerationResult> {
    console.warn('Enhanced DOCX generation failed, trying fallback methods...');

    // Try basic DOCX generation (without enhanced features)
    try {
      const basicBlob = await this.generateBasicDocx(data);
      const generationTime = performance.now() - startTime;

      return {
        success: true,
        blob: basicBlob,
        method: 'basic',
        generationTime
      };
    } catch (basicError) {
      console.error('Basic DOCX generation also failed:', basicError);
    }

    // Try RTF fallback (Rich Text Format - more compatible)
    try {
      const rtfBlob = await this.generateRtfFallback(data);
      const generationTime = performance.now() - startTime;

      return {
        success: true,
        blob: rtfBlob,
        method: 'fallback',
        generationTime
      };
    } catch (rtfError) {
      console.error('RTF fallback also failed:', rtfError);
    }

    // Try text-based fallback
    try {
      const textBlob = await this.generateTextFallback(data);
      const generationTime = performance.now() - startTime;

      return {
        success: true,
        blob: textBlob,
        method: 'fallback',
        generationTime
      };
    } catch (fallbackError) {
      console.error('Text fallback also failed:', fallbackError);
    }

    // All methods failed
    return {
      success: false,
      error: new Error(
        'All DOCX generation methods failed. ' +
        'Please check your internet connection, disable any ad-blockers, and try refreshing the page. ' +
        `Original error: ${originalError.message}`
      )
    };
  }

  private async generateBasicDocx(data: ResumeData): Promise<Blob> {
    const docx = libraryLoadingService.getLoadedLibrary('docx');
    if (!docx) {
      throw new Error('DOCX library not available for basic generation');
    }

    const { Document, Packer, Paragraph, TextRun, AlignmentType } = docx;

    const doc = new Document({
      creator: "CVScriptly-AI",
      title: `${data.personalDetails.name}'s Resume`,
      description: "Resume generated by CVScriptly-AI (Basic Mode)"
    });

    const children: any[] = [];

    // Personal Details
    children.push(new Paragraph({
      children: [new TextRun({ text: data.personalDetails.name, bold: true, size: 32 })],
      alignment: AlignmentType.CENTER
    }));

    const contactParts = [
      data.personalDetails.location,
      data.personalDetails.email,
      data.personalDetails.phone
    ].filter(Boolean);

    if (contactParts.length > 0) {
      children.push(new Paragraph({
        children: [new TextRun({ text: contactParts.join(' | '), size: 20 })],
        alignment: AlignmentType.CENTER
      }));
    }

    children.push(new Paragraph({ text: '' })); // Empty line

    // Summary
    if (data.summary) {
      children.push(new Paragraph({
        children: [new TextRun({ text: 'Summary', bold: true, size: 24 })]
      }));
      children.push(new Paragraph({
        children: [new TextRun({ text: data.summary, size: 20 })]
      }));
      children.push(new Paragraph({ text: '' })); // Empty line
    }

    // Experience
    if (data.experience.length > 0) {
      children.push(new Paragraph({
        children: [new TextRun({ text: 'Experience', bold: true, size: 24 })]
      }));

      data.experience.forEach(exp => {
        if (exp.role) {
          children.push(new Paragraph({
            children: [
              new TextRun({ text: exp.role, bold: true, size: 22 }),
              new TextRun({ text: exp.company ? ` at ${exp.company}` : '', size: 22 })
            ]
          }));

          if (exp.startDate || exp.endDate) {
            children.push(new Paragraph({
              children: [new TextRun({ 
                text: `${exp.startDate || ''} - ${exp.endDate || 'Present'}`, 
                size: 20,
                italics: true 
              })]
            }));
          }

          if (exp.highlights && exp.highlights.length > 0) {
            exp.highlights.forEach(highlight => {
              if (highlight) {
                children.push(new Paragraph({
                  children: [new TextRun({ text: `• ${highlight}`, size: 20 })]
                }));
              }
            });
          }

          children.push(new Paragraph({ text: '' })); // Empty line
        }
      });
    }

    doc.addSection({ children });

    return Packer.toBlob(doc);
  }

  private async generateRtfFallback(data: ResumeData): Promise<Blob> {
    // Generate RTF (Rich Text Format) as a more compatible fallback
    let rtfContent = '{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}';
    
    // Title
    rtfContent += `\\f0\\fs32\\b ${data.personalDetails.name}\\b0\\fs20\\par\\par`;

    // Contact info
    const contactParts = [
      data.personalDetails.email,
      data.personalDetails.phone,
      data.personalDetails.location
    ].filter(Boolean);

    if (contactParts.length > 0) {
      rtfContent += `${contactParts.join(' | ')}\\par\\par`;
    }

    // Summary
    if (data.summary) {
      rtfContent += '\\b Summary\\b0\\par';
      rtfContent += `${data.summary}\\par\\par`;
    }

    // Experience
    if (data.experience.length > 0) {
      rtfContent += '\\b Experience\\b0\\par';
      data.experience.forEach(exp => {
        if (exp.role) {
          rtfContent += `\\b ${exp.role}\\b0`;
          if (exp.company) rtfContent += ` at ${exp.company}`;
          rtfContent += '\\par';
          
          if (exp.startDate || exp.endDate) {
            rtfContent += `\\i ${exp.startDate || ''} - ${exp.endDate || 'Present'}\\i0\\par`;
          }

          if (exp.highlights && exp.highlights.length > 0) {
            exp.highlights.forEach(highlight => {
              if (highlight) {
                rtfContent += `• ${highlight}\\par`;
              }
            });
          }
          rtfContent += '\\par';
        }
      });
    }

    rtfContent += '}';

    return new Blob([rtfContent], { type: 'application/rtf' });
  }

  private async generateTextFallback(data: ResumeData): Promise<Blob> {
    // Generate a plain text version as absolute fallback
    let content = `${data.personalDetails.name}\n`;
    content += '='.repeat(data.personalDetails.name.length) + '\n\n';

    const contactInfo = [
      data.personalDetails.email,
      data.personalDetails.phone,
      data.personalDetails.location
    ].filter(Boolean);
    
    if (contactInfo.length > 0) {
      content += contactInfo.join(' | ') + '\n\n';
    }

    if (data.summary) {
      content += 'SUMMARY\n-------\n';
      content += data.summary + '\n\n';
    }

    if (data.experience.length > 0) {
      content += 'EXPERIENCE\n----------\n';
      data.experience.forEach(exp => {
        if (exp.role) {
          content += `${exp.role}`;
          if (exp.company) content += ` at ${exp.company}`;
          content += '\n';
          if (exp.startDate || exp.endDate) {
            content += `${exp.startDate || ''} - ${exp.endDate || 'Present'}\n`;
          }
          if (exp.highlights && exp.highlights.length > 0) {
            exp.highlights.forEach(highlight => {
              if (highlight) content += `• ${highlight}\n`;
            });
          }
          content += '\n';
        }
      });
    }

    // Create a text file blob
    return new Blob([content], { type: 'text/plain;charset=utf-8' });
  }

  private async handleLibraryLoadFailure(
    error: Error, 
    data: ResumeData, 
    options: DocxGenerationOptions
  ): Promise<DocxGenerationResult> {
    console.error('DOCX library failed to load:', error);

    // Report the library loading failure
    errorReportingService.reportError(
      error,
      {
        component: 'docx_generator',
        action: 'library_load_failure',
        browserInfo: {
          userAgent: navigator.userAgent,
          language: navigator.language,
          platform: navigator.platform,
          cookieEnabled: navigator.cookieEnabled,
          onLine: navigator.onLine,
          screenResolution: `${screen.width}x${screen.height}`,
          viewportSize: `${window.innerWidth}x${window.innerHeight}`
        }
      },
      'critical',
      'library_loading'
    );

    // Try RTF fallback as first alternative
    try {
      const rtfBlob = await this.generateRtfFallback(data);
      return {
        success: true,
        blob: rtfBlob,
        method: 'fallback',
        error: new Error('DOCX library unavailable, generated RTF version instead')
      };
    } catch (rtfError) {
      // Try text fallback as last resort
      try {
        const textBlob = await this.generateTextFallback(data);
        return {
          success: true,
          blob: textBlob,
          method: 'fallback',
          error: new Error('DOCX library unavailable, generated text version instead')
        };
      } catch (fallbackError) {
        return {
          success: false,
          error: new Error(
            'DOCX generation is currently unavailable due to library loading issues. ' +
            'Please check your internet connection, disable any ad-blockers, and refresh the page. ' +
            'If the problem persists, try using a different browser.'
          )
        };
      }
    }
  }

  public async checkDocxCapability(): Promise<{ available: boolean; message?: string }> {
    try {
      const isLoaded = libraryLoadingService.isLibraryLoaded('docx');
      if (isLoaded) {
        return { available: true };
      }

      // Try to load the library
      await libraryLoadingService.loadLibrary('docx');
      return { available: true };
    } catch (error) {
      return {
        available: false,
        message: 'DOCX generation is currently unavailable. Please check your internet connection and try refreshing the page.'
      };
    }
  }
}

// Create singleton instance
export const robustDocxGenerator = new RobustDocxGenerator();

// Export types
export type { DocxGenerationOptions, DocxGenerationResult };