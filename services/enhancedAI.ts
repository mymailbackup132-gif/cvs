// Enhanced AI Services Integration
export { enhancedAIService } from './enhancedAIService';
export { aiContentAssistant } from './aiContentAssistant';
export { aiWritingAssistant } from './aiWritingAssistant';

// Re-export types for convenience
export type {
  AIAnalysisResult,
  AISuggestion,
  KeywordAnalysis,
  SectionAnalysis,
  ATSAnalysis,
  ContentSuggestion,
  OptimizedContent
} from './enhancedAIService';

export type {
  ExperienceContext,
  InconsistencyReport,
  DateInconsistency,
  FormatInconsistency,
  ContentInconsistency
} from './aiContentAssistant';

export type {
  WritingSuggestion,
  KeywordRecommendation,
  AchievementSuggestion,
  WritingMetrics,
  RealTimeAnalysis
} from './aiWritingAssistant';

// Unified AI service interface
import { enhancedAIService } from './enhancedAIService';
import { aiContentAssistant } from './aiContentAssistant';
import { aiWritingAssistant } from './aiWritingAssistant';
import type { ResumeData } from '../types';

/**
 * Unified Enhanced AI Service that combines all AI capabilities
 */
export class UnifiedAIService {
  /**
   * Comprehensive resume analysis with detailed scoring
   */
  async analyzeResume(data: ResumeData, jobDescription?: string) {
    return enhancedAIService.analyzeResume(data, jobDescription);
  }

  /**
   * Generate intelligent bullet point suggestions
   */
  async suggestBulletPoints(role: string, company: string, achievements?: string[]) {
    return aiContentAssistant.suggestBulletPoints(role, company, achievements);
  }

  /**
   * Improve existing bullet point with AI suggestions
   */
  async improveBulletPoint(text: string, context: any) {
    return aiContentAssistant.improveBulletPoint(text, context);
  }

  /**
   * Generate project description with AI assistance
   */
  async generateProjectDescription(projectName: string, technologies: string[]) {
    return aiContentAssistant.generateProjectDescription(projectName, technologies);
  }

  /**
   * Optimize skills section with AI recommendations
   */
  async optimizeSkillsSection(currentSkills: any[], targetRole?: string) {
    return aiContentAssistant.optimizeSkillsSection(currentSkills, targetRole);
  }

  /**
   * Suggest optimal section order
   */
  async suggestSectionOrder(data: ResumeData, targetRole?: string) {
    return aiContentAssistant.suggestSectionOrder(data, targetRole);
  }

  /**
   * Detect inconsistencies in resume data
   */
  async detectInconsistencies(data: ResumeData) {
    return aiContentAssistant.detectInconsistencies(data);
  }

  /**
   * Generate AI-powered summary
   */
  async generateSummary(experience: any[], targetRole?: string) {
    return aiContentAssistant.generateSummary(experience, targetRole);
  }

  /**
   * Provide real-time writing feedback
   */
  async provideRealTimeFeedback(
    text: string,
    context: 'summary' | 'bullet_point' | 'description',
    fieldId: string,
    targetRole?: string
  ) {
    return aiWritingAssistant.provideRealTimeFeedback(text, context, fieldId, targetRole);
  }

  /**
   * Get industry-specific keywords
   */
  getIndustryKeywords(industry: string) {
    return aiWritingAssistant.getIndustryKeywords(industry as any);
  }

  /**
   * Get action verbs by category
   */
  getActionVerbsByCategory(category: string) {
    return aiWritingAssistant.getActionVerbsByCategory(category as any);
  }

  /**
   * Clear all AI service caches
   */
  clearCaches() {
    aiWritingAssistant.clearCache();
  }
}

// Export singleton instance
export const unifiedAIService = new UnifiedAIService();