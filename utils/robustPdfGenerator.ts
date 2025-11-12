import type { ResumeData } from '../types';
import { libraryLoadingService } from '../services/libraryLoadingService';
import { errorReportingService } from '../services/errorReportingService';
import { generateEnhancedPdfBlob } from './enhancedPdfGenerator';

interface PdfGenerationOptions {
  retries?: number;
  timeout?: number;
  fallbackToBasic?: boolean;
  quality?: 'standard' | 'high';
}

interface PdfGenerationResult {
  success: boolean;
  blob?: Blob;
  error?: Error;
  method?: 'enhanced' | 'basic' | 'fallback';
  generationTime?: number;
}

class RobustPdfGenerator {
  private defaultOptions: PdfGenerationOptions = {
    retries: 3,
    timeout: 30000,
    fallbackToBasic: true,
    quality: 'standard'
  };

  public async generatePdf(data: ResumeData, options?: PdfGenerationOptions): Promise<PdfGenerationResult> {
    const opts = { ...this.defaultOptions, ...options };
    const startTime = performance.now();

    // First, ensure the library is loaded
    try {
      await this.ensurePdfLibraryLoaded();
    } catch (libraryError) {
      return this.handleLibraryLoadFailure(libraryError as Error, data, opts);
    }

    // Try enhanced generation with retries
    for (let attempt = 0; attempt < (opts.retries || 3); attempt++) {
      try {
        const result = await this.attemptPdfGeneration(data, opts, attempt);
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
            component: 'pdf_generator',
            action: 'generate_pdf',
            resumeDataSize: JSON.stringify(data).length,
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
          'pdf_generation',
          attempt
        );

        if (isLastAttempt) {
          // Try fallback methods
          return this.tryFallbackGeneration(data, error as Error, startTime);
        }

        // Wait before retry with exponential backoff
        const delay = Math.min(1000 * Math.pow(2, attempt), 5000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // This should never be reached, but just in case
    return {
      success: false,
      error: new Error('PDF generation failed after all attempts')
    };
  }

  private async ensurePdfLibraryLoaded(): Promise<void> {
    const maxAttempts = 3;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        await libraryLoadingService.ensureLibraryLoaded('jsPDF');
        return;
      } catch (error) {
        if (attempt === maxAttempts - 1) {
          throw new Error(
            'PDF library failed to load after multiple attempts. ' +
            'Please check your internet connection and try refreshing the page.'
          );
        }
        
        // Wait before retry
        const delay = Math.min(1000 * Math.pow(2, attempt), 3000);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  private async attemptPdfGeneration(
    data: ResumeData, 
    options: PdfGenerationOptions, 
    attempt: number
  ): Promise<Blob> {
    // Add timeout wrapper
    return new Promise((resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`PDF generation timed out after ${options.timeout}ms (attempt ${attempt + 1})`));
      }, options.timeout);

      try {
        // Use the enhanced PDF generator
        const blob = generateEnhancedPdfBlob(data);
        clearTimeout(timeoutId);
        resolve(blob);
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }

  private async tryFallbackGeneration(data: ResumeData, originalError: Error, startTime: number): Promise<PdfGenerationResult> {
    console.warn('Enhanced PDF generation failed, trying fallback methods...');

    // Try basic PDF generation (without enhanced features)
    try {
      const basicBlob = await this.generateBasicPdf(data);
      const generationTime = performance.now() - startTime;

      return {
        success: true,
        blob: basicBlob,
        method: 'basic',
        generationTime
      };
    } catch (basicError) {
      console.error('Basic PDF generation also failed:', basicError);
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
        'All PDF generation methods failed. ' +
        'Please check your internet connection, disable any ad-blockers, and try refreshing the page. ' +
        `Original error: ${originalError.message}`
      )
    };
  }

  private async generateBasicPdf(data: ResumeData): Promise<Blob> {
    const jsPDF = libraryLoadingService.getLoadedLibrary('jsPDF');
    if (!jsPDF) {
      throw new Error('jsPDF library not available for basic generation');
    }

    const doc = new jsPDF({
      orientation: 'p',
      unit: 'pt',
      format: 'letter'
    });

    const margin = 72;
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = margin;

    // Basic text-only generation
    doc.setFontSize(16);
    doc.text(data.personalDetails.name, pageWidth / 2, y, { align: 'center' });
    y += 30;

    doc.setFontSize(10);
    const contactInfo = [
      data.personalDetails.email,
      data.personalDetails.phone,
      data.personalDetails.location
    ].filter(Boolean).join(' | ');
    
    if (contactInfo) {
      doc.text(contactInfo, pageWidth / 2, y, { align: 'center' });
      y += 30;
    }

    // Summary
    if (data.summary) {
      doc.setFontSize(12);
      doc.text('Summary', margin, y);
      y += 20;
      doc.setFontSize(10);
      const summaryLines = doc.splitTextToSize(data.summary, pageWidth - 2 * margin);
      doc.text(summaryLines, margin, y);
      y += summaryLines.length * 12 + 20;
    }

    // Experience
    if (data.experience.length > 0) {
      doc.setFontSize(12);
      doc.text('Experience', margin, y);
      y += 20;
      
      data.experience.forEach(exp => {
        if (exp.role) {
          doc.setFontSize(10);
          doc.text(`${exp.role} at ${exp.company || 'Unknown Company'}`, margin, y);
          y += 15;
          if (exp.startDate || exp.endDate) {
            doc.text(`${exp.startDate || ''} - ${exp.endDate || 'Present'}`, margin, y);
            y += 15;
          }
          y += 10;
        }
      });
    }

    return doc.output('blob');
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

  private async handleLibraryLoadFailure(error: Error, data: ResumeData, options: PdfGenerationOptions): Promise<PdfGenerationResult> {
    console.error('PDF library failed to load:', error);

    // Report the library loading failure
    errorReportingService.reportError(
      error,
      {
        component: 'pdf_generator',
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

    // Try text fallback as last resort
    try {
      const textBlob = await this.generateTextFallback(data);
      return {
        success: true,
        blob: textBlob,
        method: 'fallback',
        error: new Error('PDF library unavailable, generated text version instead')
      };
    } catch (fallbackError) {
      return {
        success: false,
        error: new Error(
          'PDF generation is currently unavailable due to library loading issues. ' +
          'Please check your internet connection, disable any ad-blockers, and refresh the page. ' +
          'If the problem persists, try using a different browser.'
        )
      };
    }
  }

  public async checkPdfCapability(): Promise<{ available: boolean; message?: string }> {
    try {
      const isLoaded = libraryLoadingService.isLibraryLoaded('jsPDF');
      if (isLoaded) {
        return { available: true };
      }

      // Try to load the library
      await libraryLoadingService.loadLibrary('jsPDF');
      return { available: true };
    } catch (error) {
      return {
        available: false,
        message: 'PDF generation is currently unavailable. Please check your internet connection and try refreshing the page.'
      };
    }
  }
}

// Create singleton instance
export const robustPdfGenerator = new RobustPdfGenerator();

// Export types
export type { PdfGenerationOptions, PdfGenerationResult };