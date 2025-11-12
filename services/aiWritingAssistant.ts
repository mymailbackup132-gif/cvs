import type { ResumeData } from '../types';

// Real-time AI Writing Assistant Types
export interface WritingSuggestion {
  id: string;
  type: 'grammar' | 'style' | 'keyword' | 'impact' | 'quantification' | 'action_verb' | 'clarity';
  severity: 'error' | 'warning' | 'suggestion';
  position: {
    start: number;
    end: number;
  };
  message: string;
  suggestion: string;
  reasoning: string;
  confidence: number;
  autoFix?: boolean;
}

export interface KeywordRecommendation {
  keyword: string;
  relevance: number;
  context: string;
  suggestion: string;
}

export interface AchievementSuggestion {
  type: 'quantify' | 'action_verb' | 'impact' | 'specificity';
  original: string;
  suggested: string;
  reasoning: string;
  impact: 'high' | 'medium' | 'low';
}

export interface WritingMetrics {
  readabilityScore: number;
  impactScore: number;
  atsScore: number;
  actionVerbCount: number;
  quantificationCount: number;
  keywordDensity: number;
  averageSentenceLength: number;
  suggestions: WritingSuggestion[];
}

export interface RealTimeAnalysis {
  suggestions: WritingSuggestion[];
  metrics: WritingMetrics;
  keywordRecommendations: KeywordRecommendation[];
  achievementSuggestions: AchievementSuggestion[];
}

/**
 * Real-time AI Writing Assistant for live feedback and suggestions
 */
export class AIWritingAssistant {
  private readonly apiEndpoint = '/.netlify/functions/gemini-proxy';
  private debounceTimers = new Map<string, NodeJS.Timeout>();
  private analysisCache = new Map<string, RealTimeAnalysis>();
  
  // Grammar and style rules
  private readonly grammarRules = [
    {
      pattern: /\b(very|really|quite|pretty|rather)\s+/gi,
      type: 'style' as const,
      message: 'Avoid weak qualifiers',
      suggestion: 'Remove unnecessary qualifiers for stronger impact'
    },
    {
      pattern: /\b(I|me|my|myself)\b/gi,
      type: 'style' as const,
      message: 'Avoid first person pronouns',
      suggestion: 'Use third person or omit pronouns for professional tone'
    },
    {
      pattern: /\b(responsible for|duties included|tasks involved)\b/gi,
      type: 'action_verb' as const,
      message: 'Use stronger action verbs',
      suggestion: 'Replace with specific action verbs like "managed", "developed", "led"'
    },
    {
      pattern: /\b(helped|assisted)\b/gi,
      type: 'action_verb' as const,
      message: 'Use more specific action verbs',
      suggestion: 'Replace with specific verbs like "collaborated", "supported", "facilitated"'
    }
  ];

  // Strong action verbs by category
  private readonly actionVerbs = {
    leadership: ['led', 'managed', 'directed', 'supervised', 'coordinated', 'spearheaded', 'orchestrated'],
    achievement: ['achieved', 'accomplished', 'delivered', 'exceeded', 'surpassed', 'attained'],
    improvement: ['improved', 'enhanced', 'optimized', 'streamlined', 'upgraded', 'modernized'],
    creation: ['developed', 'created', 'built', 'designed', 'established', 'launched', 'implemented'],
    analysis: ['analyzed', 'evaluated', 'assessed', 'researched', 'investigated', 'examined'],
    collaboration: ['collaborated', 'partnered', 'facilitated', 'coordinated', 'liaised']
  };

  // Industry-specific keywords
  private readonly industryKeywords = {
    technology: [
      'agile', 'scrum', 'devops', 'ci/cd', 'microservices', 'api', 'cloud computing',
      'machine learning', 'artificial intelligence', 'data science', 'full-stack',
      'frontend', 'backend', 'mobile development', 'web development', 'software engineering'
    ],
    finance: [
      'financial modeling', 'risk management', 'portfolio management', 'investment analysis',
      'budgeting', 'forecasting', 'compliance', 'audit', 'valuation', 'derivatives'
    ],
    marketing: [
      'digital marketing', 'content marketing', 'social media marketing', 'seo', 'sem',
      'email marketing', 'brand management', 'campaign management', 'lead generation',
      'conversion optimization', 'customer acquisition', 'marketing automation'
    ],
    healthcare: [
      'patient care', 'clinical research', 'medical records', 'healthcare compliance',
      'medical devices', 'pharmaceuticals', 'telemedicine', 'health informatics'
    ]
  };

  /**
   * Provide real-time writing feedback as user types
   */
  async provideRealTimeFeedback(
    text: string,
    context: 'summary' | 'bullet_point' | 'description',
    fieldId: string,
    targetRole?: string
  ): Promise<RealTimeAnalysis> {
    // Debounce analysis to avoid excessive API calls
    return new Promise((resolve) => {
      if (this.debounceTimers.has(fieldId)) {
        clearTimeout(this.debounceTimers.get(fieldId)!);
      }

      const timer = setTimeout(async () => {
        const analysis = await this.analyzeText(text, context, targetRole);
        resolve(analysis);
      }, 300); // 300ms debounce

      this.debounceTimers.set(fieldId, timer);
    });
  }

  /**
   * Analyze text and provide comprehensive feedback
   */
  private async analyzeText(
    text: string,
    context: 'summary' | 'bullet_point' | 'description',
    targetRole?: string
  ): Promise<RealTimeAnalysis> {
    const cacheKey = `${text}:${context}:${targetRole || 'general'}`;
    const cached = this.analysisCache.get(cacheKey);
    if (cached) return cached;

    try {
      // Perform local analysis first for immediate feedback
      const localAnalysis = this.performLocalAnalysis(text, context, targetRole);
      
      // Enhance with AI analysis if available
      const aiAnalysis = await this.getAIAnalysis(text, context, targetRole);
      
      const combinedAnalysis: RealTimeAnalysis = {
        suggestions: [...localAnalysis.suggestions, ...(aiAnalysis?.suggestions || [])],
        metrics: {
          ...localAnalysis.metrics,
          // Combine scores with AI if available
          readabilityScore: aiAnalysis ? 
            Math.round((localAnalysis.metrics.readabilityScore + aiAnalysis.metrics.readabilityScore) / 2) :
            localAnalysis.metrics.readabilityScore,
          impactScore: aiAnalysis ?
            Math.round((localAnalysis.metrics.impactScore + aiAnalysis.metrics.impactScore) / 2) :
            localAnalysis.metrics.impactScore
        },
        keywordRecommendations: aiAnalysis?.keywordRecommendations || localAnalysis.keywordRecommendations,
        achievementSuggestions: aiAnalysis?.achievementSuggestions || localAnalysis.achievementSuggestions
      };

      this.analysisCache.set(cacheKey, combinedAnalysis);
      return combinedAnalysis;

    } catch (error) {
      console.error('Error in real-time analysis:', error);
      return this.performLocalAnalysis(text, context, targetRole);
    }
  }

  /**
   * Perform immediate local analysis for real-time feedback
   */
  private performLocalAnalysis(
    text: string,
    context: 'summary' | 'bullet_point' | 'description',
    targetRole?: string
  ): RealTimeAnalysis {
    const suggestions: WritingSuggestion[] = [];
    let suggestionId = 1;

    // Apply grammar and style rules
    this.grammarRules.forEach(rule => {
      let match;
      while ((match = rule.pattern.exec(text)) !== null) {
        suggestions.push({
          id: `local-${suggestionId++}`,
          type: rule.type,
          severity: rule.type === 'grammar' ? 'error' : 'suggestion',
          position: {
            start: match.index,
            end: match.index + match[0].length
          },
          message: rule.message,
          suggestion: rule.suggestion,
          reasoning: 'Improves professional tone and readability',
          confidence: 0.8,
          autoFix: false
        });
      }
      rule.pattern.lastIndex = 0; // Reset regex
    });

    // Check for quantification opportunities
    if (context === 'bullet_point' && !/\d/.test(text)) {
      suggestions.push({
        id: `quant-${suggestionId++}`,
        type: 'quantification',
        severity: 'suggestion',
        position: { start: 0, end: text.length },
        message: 'Consider adding numbers or metrics',
        suggestion: 'Add specific numbers, percentages, or timeframes to show impact',
        reasoning: 'Quantified achievements are more compelling and memorable',
        confidence: 0.7
      });
    }

    // Check for action verbs
    const hasActionVerb = Object.values(this.actionVerbs).flat().some(verb =>
      text.toLowerCase().startsWith(verb.toLowerCase())
    );

    if (context === 'bullet_point' && !hasActionVerb) {
      suggestions.push({
        id: `action-${suggestionId++}`,
        type: 'action_verb',
        severity: 'warning',
        position: { start: 0, end: Math.min(10, text.length) },
        message: 'Start with a strong action verb',
        suggestion: 'Begin with verbs like "developed", "managed", "improved", or "achieved"',
        reasoning: 'Action verbs create more impactful and engaging bullet points',
        confidence: 0.9
      });
    }

    // Calculate metrics
    const metrics = this.calculateWritingMetrics(text, suggestions);
    
    // Generate keyword recommendations
    const keywordRecommendations = this.generateKeywordRecommendations(text, targetRole);
    
    // Generate achievement suggestions
    const achievementSuggestions = this.generateAchievementSuggestions(text, context);

    return {
      suggestions: suggestions.slice(0, 5), // Limit to top 5 for performance
      metrics,
      keywordRecommendations,
      achievementSuggestions
    };
  }

  /**
   * Get AI-powered analysis for enhanced suggestions
   */
  private async getAIAnalysis(
    text: string,
    context: string,
    targetRole?: string
  ): Promise<RealTimeAnalysis | null> {
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyzeWriting',
          text,
          context,
          targetRole
        })
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      console.error('AI analysis failed:', error);
      return null;
    }
  }

  /**
   * Calculate writing quality metrics
   */
  private calculateWritingMetrics(text: string, suggestions: WritingSuggestion[]): WritingMetrics {
    const words = text.split(/\s+/).filter(word => word.length > 0);
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    // Count action verbs
    const actionVerbCount = Object.values(this.actionVerbs).flat().filter(verb =>
      text.toLowerCase().includes(verb.toLowerCase())
    ).length;

    // Count quantifications
    const quantificationCount = (text.match(/\d+/g) || []).length;

    // Calculate readability (Flesch-like simplified)
    const avgWordsPerSentence = sentences.length > 0 ? words.length / sentences.length : 0;
    const readabilityScore = Math.max(0, Math.min(100, 
      100 - (avgWordsPerSentence > 20 ? (avgWordsPerSentence - 20) * 2 : 0)
    ));

    // Calculate impact score
    const impactScore = Math.min(100,
      (actionVerbCount * 15) +
      (quantificationCount * 20) +
      (suggestions.filter(s => s.severity === 'error').length === 0 ? 30 : 0) +
      35 // Base score
    );

    // Calculate ATS score
    const atsScore = Math.min(100,
      (actionVerbCount > 0 ? 25 : 0) +
      (quantificationCount > 0 ? 25 : 0) +
      (suggestions.filter(s => s.type === 'grammar').length === 0 ? 25 : 0) +
      25 // Base score
    );

    // Calculate keyword density (simplified)
    const keywordDensity = words.length > 0 ? 
      (this.countRelevantKeywords(text) / words.length) * 100 : 0;

    return {
      readabilityScore: Math.round(readabilityScore),
      impactScore: Math.round(impactScore),
      atsScore: Math.round(atsScore),
      actionVerbCount,
      quantificationCount,
      keywordDensity: Math.round(keywordDensity * 10) / 10,
      averageSentenceLength: Math.round(avgWordsPerSentence * 10) / 10,
      suggestions
    };
  }

  /**
   * Generate keyword recommendations based on role and industry
   */
  private generateKeywordRecommendations(text: string, targetRole?: string): KeywordRecommendation[] {
    const recommendations: KeywordRecommendation[] = [];
    
    if (!targetRole) return recommendations;

    // Detect industry from role
    const industry = this.detectIndustryFromRole(targetRole);
    const relevantKeywords = this.industryKeywords[industry] || [];

    // Find missing keywords
    const textLower = text.toLowerCase();
    const missingKeywords = relevantKeywords.filter(keyword => 
      !textLower.includes(keyword.toLowerCase())
    );

    // Generate recommendations for top missing keywords
    missingKeywords.slice(0, 3).forEach(keyword => {
      recommendations.push({
        keyword,
        relevance: this.calculateKeywordRelevance(keyword, targetRole),
        context: `Relevant for ${targetRole} positions`,
        suggestion: `Consider incorporating "${keyword}" if applicable to your experience`
      });
    });

    return recommendations;
  }

  /**
   * Generate achievement enhancement suggestions
   */
  private generateAchievementSuggestions(
    text: string,
    context: string
  ): AchievementSuggestion[] {
    const suggestions: AchievementSuggestion[] = [];

    if (context !== 'bullet_point') return suggestions;

    // Check for quantification opportunities
    if (!/\d/.test(text)) {
      suggestions.push({
        type: 'quantify',
        original: text,
        suggested: this.addQuantificationExample(text),
        reasoning: 'Adding specific numbers makes achievements more credible and impactful',
        impact: 'high'
      });
    }

    // Check for weak action verbs
    const weakVerbs = ['helped', 'assisted', 'worked on', 'was responsible for'];
    const hasWeakVerb = weakVerbs.some(verb => 
      text.toLowerCase().includes(verb.toLowerCase())
    );

    if (hasWeakVerb) {
      suggestions.push({
        type: 'action_verb',
        original: text,
        suggested: this.improveActionVerb(text),
        reasoning: 'Strong action verbs create more impactful statements',
        impact: 'medium'
      });
    }

    // Check for impact opportunities
    if (!this.hasImpactLanguage(text)) {
      suggestions.push({
        type: 'impact',
        original: text,
        suggested: this.addImpactLanguage(text),
        reasoning: 'Highlighting results and impact makes achievements more compelling',
        impact: 'high'
      });
    }

    return suggestions.slice(0, 2); // Limit to top 2 suggestions
  }

  // Helper methods

  private countRelevantKeywords(text: string): number {
    const textLower = text.toLowerCase();
    return Object.values(this.industryKeywords).flat().filter(keyword =>
      textLower.includes(keyword.toLowerCase())
    ).length;
  }

  private detectIndustryFromRole(role: string): keyof typeof this.industryKeywords {
    const roleLower = role.toLowerCase();
    
    if (roleLower.includes('engineer') || roleLower.includes('developer') || 
        roleLower.includes('programmer') || roleLower.includes('tech')) {
      return 'technology';
    }
    if (roleLower.includes('finance') || roleLower.includes('analyst') || 
        roleLower.includes('banking')) {
      return 'finance';
    }
    if (roleLower.includes('marketing') || roleLower.includes('brand') || 
        roleLower.includes('digital')) {
      return 'marketing';
    }
    if (roleLower.includes('health') || roleLower.includes('medical') || 
        roleLower.includes('clinical')) {
      return 'healthcare';
    }
    
    return 'technology'; // Default fallback
  }

  private calculateKeywordRelevance(keyword: string, role: string): number {
    const roleLower = role.toLowerCase();
    const keywordLower = keyword.toLowerCase();
    
    // Simple relevance scoring based on role-keyword matching
    if (roleLower.includes(keywordLower) || keywordLower.includes(roleLower)) {
      return 0.9;
    }
    
    // Industry-specific relevance
    const industry = this.detectIndustryFromRole(role);
    const industryKeywords = this.industryKeywords[industry] || [];
    
    return industryKeywords.includes(keyword) ? 0.7 : 0.5;
  }

  private addQuantificationExample(text: string): string {
    // Simple example of adding quantification
    if (text.toLowerCase().includes('improved')) {
      return text.replace(/improved/i, 'improved by 25%');
    }
    if (text.toLowerCase().includes('managed')) {
      return text.replace(/managed/i, 'managed team of 5');
    }
    if (text.toLowerCase().includes('developed')) {
      return text.replace(/developed/i, 'developed 3 key features');
    }
    
    return `${text} (add specific numbers, percentages, or timeframes)`;
  }

  private improveActionVerb(text: string): string {
    const improvements = {
      'helped': 'collaborated with',
      'assisted': 'supported',
      'worked on': 'developed',
      'was responsible for': 'managed'
    };

    let improved = text;
    Object.entries(improvements).forEach(([weak, strong]) => {
      improved = improved.replace(new RegExp(weak, 'gi'), strong);
    });

    return improved;
  }

  private hasImpactLanguage(text: string): boolean {
    const impactWords = ['increased', 'decreased', 'improved', 'reduced', 'enhanced', 
                        'optimized', 'achieved', 'delivered', 'resulted in'];
    return impactWords.some(word => text.toLowerCase().includes(word.toLowerCase()));
  }

  private addImpactLanguage(text: string): string {
    return `${text}, resulting in improved efficiency and team productivity`;
  }

  /**
   * Get industry-specific keyword suggestions
   */
  getIndustryKeywords(industry: keyof typeof this.industryKeywords): string[] {
    return this.industryKeywords[industry] || [];
  }

  /**
   * Get action verb suggestions by category
   */
  getActionVerbsByCategory(category: keyof typeof this.actionVerbs): string[] {
    return this.actionVerbs[category] || [];
  }

  /**
   * Clear analysis cache (useful for memory management)
   */
  clearCache(): void {
    this.analysisCache.clear();
    this.debounceTimers.forEach(timer => clearTimeout(timer));
    this.debounceTimers.clear();
  }
}

// Export singleton instance
export const aiWritingAssistant = new AIWritingAssistant();