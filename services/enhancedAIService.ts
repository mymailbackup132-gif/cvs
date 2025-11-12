import type { ResumeData, Experience, Skill } from '../types';

// Enhanced AI Analysis Types
export interface AIAnalysisResult {
  overallScore: number;
  atsScore: number;
  readabilityScore: number;
  completenessScore: number;
  impactScore: number;
  suggestions: AISuggestion[];
  strengths: string[];
  improvements: string[];
  keywordAnalysis: KeywordAnalysis;
  sectionAnalysis: SectionAnalysis;
}

export interface AISuggestion {
  id: string;
  type: 'bullet_point' | 'skill' | 'achievement' | 'summary' | 'keyword' | 'format' | 'content';
  section: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  originalContent?: string;
  suggestedContent?: string;
  reasoning: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
}

export interface KeywordAnalysis {
  presentKeywords: string[];
  missingKeywords: string[];
  industryKeywords: string[];
  skillKeywords: string[];
  actionWords: string[];
  keywordDensity: { [keyword: string]: number };
  recommendations: string[];
}

export interface SectionAnalysis {
  summary: SectionScore;
  experience: SectionScore;
  skills: SectionScore;
  education: SectionScore;
  projects: SectionScore;
  overall: SectionScore;
}

export interface SectionScore {
  score: number;
  completeness: number;
  quality: number;
  atsOptimization: number;
  suggestions: string[];
  strengths: string[];
  issues: string[];
}

export interface ATSAnalysis {
  score: number;
  passedChecks: string[];
  failedChecks: string[];
  recommendations: string[];
  keywordDensity: { [keyword: string]: number };
  formatIssues: string[];
  sectionIssues: string[];
  contentIssues: string[];
}

export interface ContentSuggestion {
  type: 'bullet_point' | 'skill' | 'achievement' | 'summary' | 'description';
  content: string;
  reasoning: string;
  confidence: number;
  context?: any;
}

export interface OptimizedContent {
  original: string;
  optimized: string;
  improvements: string[];
  metrics: {
    impactScore: number;
    clarityScore: number;
    conciseness: number;
    actionWordCount: number;
    quantificationCount: number;
  };
}

// Enhanced AI Service Class
export class EnhancedAIService {
  private readonly apiEndpoint = '/.netlify/functions/gemini-proxy';
  
  // Industry-specific keywords database
  private readonly industryKeywords = {
    technology: [
      'software development', 'programming', 'coding', 'debugging', 'testing',
      'agile', 'scrum', 'devops', 'ci/cd', 'cloud computing', 'microservices',
      'api', 'database', 'frontend', 'backend', 'full-stack', 'mobile development',
      'web development', 'machine learning', 'artificial intelligence', 'data science'
    ],
    finance: [
      'financial analysis', 'risk management', 'portfolio management', 'investment',
      'budgeting', 'forecasting', 'compliance', 'audit', 'accounting', 'taxation',
      'financial modeling', 'valuation', 'derivatives', 'securities', 'banking'
    ],
    marketing: [
      'digital marketing', 'content marketing', 'social media', 'seo', 'sem',
      'email marketing', 'brand management', 'campaign management', 'analytics',
      'conversion optimization', 'lead generation', 'customer acquisition'
    ],
    healthcare: [
      'patient care', 'clinical research', 'medical records', 'healthcare compliance',
      'medical devices', 'pharmaceuticals', 'telemedicine', 'health informatics'
    ]
  };

  // Action words for impact analysis
  private readonly actionWords = [
    'achieved', 'accelerated', 'accomplished', 'advanced', 'analyzed', 'built',
    'created', 'delivered', 'developed', 'designed', 'enhanced', 'established',
    'executed', 'generated', 'implemented', 'improved', 'increased', 'initiated',
    'launched', 'led', 'managed', 'optimized', 'organized', 'reduced', 'resolved',
    'streamlined', 'transformed', 'upgraded', 'utilized', 'spearheaded', 'pioneered'
  ];

  // ATS-friendly section headers
  private readonly atsHeaders = [
    'experience', 'work experience', 'professional experience', 'employment',
    'education', 'academic background', 'skills', 'technical skills', 'core competencies',
    'projects', 'key projects', 'notable projects', 'summary', 'professional summary',
    'profile', 'objective', 'certifications', 'achievements', 'accomplishments'
  ];

  /**
   * Comprehensive resume analysis with detailed scoring
   */
  async analyzeResume(data: ResumeData, jobDescription?: string): Promise<AIAnalysisResult> {
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'enhancedAnalyzeResume', 
          resumeData: data,
          jobDescription 
        })
      });

      if (!response.ok) {
        throw new Error(`Analysis failed with status ${response.status}`);
      }

      const result = await response.json();
      
      // Enhance with local analysis
      const localAnalysis = this.performLocalAnalysis(data, jobDescription);
      
      return {
        ...result,
        ...localAnalysis,
        // Combine scores with weighted average
        overallScore: Math.round((result.overallScore + localAnalysis.overallScore) / 2),
        suggestions: [...result.suggestions, ...localAnalysis.suggestions]
      };

    } catch (error) {
      console.error('Enhanced AI analysis failed:', error);
      // Fallback to local analysis only
      return this.performLocalAnalysis(data, jobDescription);
    }
  }

  /**
   * Local analysis for immediate feedback and fallback
   */
  private performLocalAnalysis(data: ResumeData, jobDescription?: string): AIAnalysisResult {
    const atsAnalysis = this.analyzeATS(data);
    const readabilityScore = this.analyzeReadability(data);
    const completenessScore = this.analyzeCompleteness(data);
    const impactScore = this.analyzeImpact(data);
    const keywordAnalysis = this.analyzeKeywords(data, jobDescription);
    const sectionAnalysis = this.analyzeSections(data);

    const overallScore = Math.round(
      (atsAnalysis.score * 0.3 + 
       readabilityScore * 0.2 + 
       completenessScore * 0.2 + 
       impactScore * 0.3)
    );

    const suggestions = this.generateSuggestions(data, atsAnalysis, keywordAnalysis, sectionAnalysis);
    const strengths = this.identifyStrengths(data, sectionAnalysis);
    const improvements = this.identifyImprovements(data, atsAnalysis, sectionAnalysis);

    return {
      overallScore,
      atsScore: atsAnalysis.score,
      readabilityScore,
      completenessScore,
      impactScore,
      suggestions,
      strengths,
      improvements,
      keywordAnalysis,
      sectionAnalysis
    };
  }

  /**
   * ATS optimization analysis
   */
  private analyzeATS(data: ResumeData): ATSAnalysis {
    const passedChecks: string[] = [];
    const failedChecks: string[] = [];
    const recommendations: string[] = [];
    const formatIssues: string[] = [];
    const sectionIssues: string[] = [];
    const contentIssues: string[] = [];

    // Check section headers
    const sectionOrder = data.sectionOrder || [];
    let hasStandardHeaders = 0;
    
    sectionOrder.forEach(section => {
      const sectionLower = section.toLowerCase();
      if (this.atsHeaders.some(header => sectionLower.includes(header))) {
        hasStandardHeaders++;
        passedChecks.push(`Standard section header: ${section}`);
      } else {
        sectionIssues.push(`Non-standard section header: ${section}`);
      }
    });

    // Check contact information
    const { personalDetails } = data;
    if (personalDetails.email && personalDetails.email.includes('@')) {
      passedChecks.push('Valid email address provided');
    } else {
      failedChecks.push('Missing or invalid email address');
      contentIssues.push('Email address is required for ATS systems');
    }

    if (personalDetails.phone) {
      passedChecks.push('Phone number provided');
    } else {
      failedChecks.push('Missing phone number');
      contentIssues.push('Phone number helps with candidate contact');
    }

    // Check for consistent date formatting
    const dateFormats = new Set<string>();
    data.experience.forEach(exp => {
      if (exp.startDate) dateFormats.add(this.getDateFormat(exp.startDate));
      if (exp.endDate) dateFormats.add(this.getDateFormat(exp.endDate));
    });
    
    if (dateFormats.size <= 1) {
      passedChecks.push('Consistent date formatting');
    } else {
      failedChecks.push('Inconsistent date formatting');
      formatIssues.push('Use consistent date format throughout resume');
    }

    // Check for quantified achievements
    let quantifiedCount = 0;
    data.experience.forEach(exp => {
      exp.highlights.forEach(highlight => {
        if (/\d+/.test(highlight)) quantifiedCount++;
      });
    });

    if (quantifiedCount >= data.experience.length) {
      passedChecks.push('Good use of quantified achievements');
    } else {
      failedChecks.push('Limited quantified achievements');
      contentIssues.push('Add numbers and metrics to demonstrate impact');
    }

    // Calculate score
    const totalChecks = passedChecks.length + failedChecks.length;
    const score = totalChecks > 0 ? Math.round((passedChecks.length / totalChecks) * 100) : 0;

    return {
      score,
      passedChecks,
      failedChecks,
      recommendations: [...formatIssues, ...sectionIssues, ...contentIssues],
      keywordDensity: this.calculateKeywordDensity(data),
      formatIssues,
      sectionIssues,
      contentIssues
    };
  }

  /**
   * Readability analysis
   */
  private analyzeReadability(data: ResumeData): number {
    let totalScore = 0;
    let sections = 0;

    // Analyze summary
    if (data.summary) {
      const summaryScore = this.scoreSectionReadability(data.summary);
      totalScore += summaryScore;
      sections++;
    }

    // Analyze experience highlights
    data.experience.forEach(exp => {
      exp.highlights.forEach(highlight => {
        const highlightScore = this.scoreSectionReadability(highlight);
        totalScore += highlightScore;
        sections++;
      });
    });

    return sections > 0 ? Math.round(totalScore / sections) : 0;
  }

  private scoreSectionReadability(text: string): number {
    const words = text.split(/\s+/).length;
    const sentences = text.split(/[.!?]+/).length;
    const avgWordsPerSentence = words / sentences;

    // Optimal range: 15-20 words per sentence
    let score = 100;
    if (avgWordsPerSentence > 25) score -= 20;
    if (avgWordsPerSentence < 10) score -= 10;
    if (avgWordsPerSentence > 30) score -= 30;

    // Check for action words
    const hasActionWord = this.actionWords.some(word => 
      text.toLowerCase().includes(word.toLowerCase())
    );
    if (hasActionWord) score += 10;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Completeness analysis
   */
  private analyzeCompleteness(data: ResumeData): number {
    let score = 0;
    const maxScore = 100;

    // Essential sections (60 points)
    if (data.personalDetails.name) score += 10;
    if (data.personalDetails.email) score += 10;
    if (data.personalDetails.phone) score += 10;
    if (data.experience.length > 0) score += 15;
    if (data.skills.length > 0) score += 15;

    // Important sections (30 points)
    if (data.summary) score += 10;
    if (data.education.length > 0) score += 10;
    if (data.projects.length > 0) score += 10;

    // Additional details (10 points)
    if (data.personalDetails.linkedin) score += 3;
    if (data.personalDetails.github) score += 3;
    if (data.personalDetails.website) score += 2;
    if (data.personalDetails.location) score += 2;

    return Math.min(maxScore, score);
  }

  /**
   * Impact analysis
   */
  private analyzeImpact(data: ResumeData): number {
    let totalImpact = 0;
    let totalItems = 0;

    // Analyze experience highlights
    data.experience.forEach(exp => {
      exp.highlights.forEach(highlight => {
        totalImpact += this.scoreImpact(highlight);
        totalItems++;
      });
    });

    // Analyze project descriptions
    data.projects.forEach(project => {
      if (project.description) {
        totalImpact += this.scoreImpact(project.description);
        totalItems++;
      }
    });

    return totalItems > 0 ? Math.round(totalImpact / totalItems) : 0;
  }

  private scoreImpact(text: string): number {
    let score = 50; // Base score

    // Check for action words
    const actionWordCount = this.actionWords.filter(word => 
      text.toLowerCase().includes(word.toLowerCase())
    ).length;
    score += actionWordCount * 10;

    // Check for quantification
    const numbers = text.match(/\d+/g);
    if (numbers) {
      score += numbers.length * 15;
    }

    // Check for percentages
    if (text.includes('%')) score += 10;

    // Check for currency/financial impact
    if (text.match(/\$[\d,]+/)) score += 15;

    // Check for time-based achievements
    if (text.match(/\d+\s*(day|week|month|year)s?/i)) score += 10;

    return Math.min(100, score);
  }

  /**
   * Keyword analysis
   */
  private analyzeKeywords(data: ResumeData, jobDescription?: string): KeywordAnalysis {
    const allText = this.extractAllText(data);
    const presentKeywords: string[] = [];
    const missingKeywords: string[] = [];
    const industryKeywords: string[] = [];
    const skillKeywords: string[] = [];
    const actionWords: string[] = [];
    const keywordDensity: { [keyword: string]: number } = {};

    // Extract action words
    this.actionWords.forEach(word => {
      if (allText.toLowerCase().includes(word.toLowerCase())) {
        actionWords.push(word);
      }
    });

    // Extract skill keywords
    data.skills.forEach(skillGroup => {
      skillGroup.skills.forEach(skill => {
        skillKeywords.push(skill);
        if (allText.toLowerCase().includes(skill.toLowerCase())) {
          presentKeywords.push(skill);
        }
      });
    });

    // Calculate keyword density
    presentKeywords.forEach(keyword => {
      const regex = new RegExp(keyword, 'gi');
      const matches = allText.match(regex);
      keywordDensity[keyword] = matches ? matches.length : 0;
    });

    // Industry-specific analysis
    const detectedIndustry = this.detectIndustry(data);
    if (detectedIndustry && this.industryKeywords[detectedIndustry]) {
      industryKeywords.push(...this.industryKeywords[detectedIndustry]);
    }

    const recommendations = this.generateKeywordRecommendations(
      presentKeywords, 
      missingKeywords, 
      jobDescription
    );

    return {
      presentKeywords,
      missingKeywords,
      industryKeywords,
      skillKeywords,
      actionWords,
      keywordDensity,
      recommendations
    };
  }

  /**
   * Section-by-section analysis
   */
  private analyzeSections(data: ResumeData): SectionAnalysis {
    return {
      summary: this.analyzeSummarySection(data.summary),
      experience: this.analyzeExperienceSection(data.experience),
      skills: this.analyzeSkillsSection(data.skills),
      education: this.analyzeEducationSection(data.education),
      projects: this.analyzeProjectsSection(data.projects),
      overall: this.analyzeOverallStructure(data)
    };
  }

  private analyzeSummarySection(summary: string): SectionScore {
    const score = summary ? 85 : 0;
    const completeness = summary ? (summary.length > 50 ? 100 : 70) : 0;
    const quality = summary ? this.scoreSectionReadability(summary) : 0;
    const atsOptimization = summary ? (this.actionWords.some(word => 
      summary.toLowerCase().includes(word.toLowerCase())) ? 90 : 70) : 0;

    return {
      score: Math.round((completeness + quality + atsOptimization) / 3),
      completeness,
      quality,
      atsOptimization,
      suggestions: summary ? [] : ['Add a professional summary to introduce yourself'],
      strengths: summary ? ['Professional summary present'] : [],
      issues: summary ? [] : ['Missing professional summary']
    };
  }

  private analyzeExperienceSection(experience: Experience[]): SectionScore {
    if (experience.length === 0) {
      return {
        score: 0,
        completeness: 0,
        quality: 0,
        atsOptimization: 0,
        suggestions: ['Add work experience entries'],
        strengths: [],
        issues: ['No work experience listed']
      };
    }

    let totalQuality = 0;
    let totalATS = 0;
    const suggestions: string[] = [];
    const strengths: string[] = [];
    const issues: string[] = [];

    experience.forEach((exp, index) => {
      // Check completeness
      if (!exp.role) issues.push(`Experience ${index + 1}: Missing job title`);
      if (!exp.company) issues.push(`Experience ${index + 1}: Missing company name`);
      if (!exp.startDate) issues.push(`Experience ${index + 1}: Missing start date`);
      
      // Analyze highlights
      if (exp.highlights.length === 0) {
        issues.push(`Experience ${index + 1}: No achievements listed`);
      } else {
        strengths.push(`Experience ${index + 1}: Has ${exp.highlights.length} achievements`);
        
        exp.highlights.forEach(highlight => {
          totalQuality += this.scoreSectionReadability(highlight);
          totalATS += this.scoreImpact(highlight);
        });
      }
    });

    const completeness = Math.max(0, 100 - (issues.length * 10));
    const quality = experience.length > 0 ? totalQuality / experience.reduce((sum, exp) => sum + exp.highlights.length, 0) : 0;
    const atsOptimization = experience.length > 0 ? totalATS / experience.reduce((sum, exp) => sum + exp.highlights.length, 0) : 0;

    return {
      score: Math.round((completeness + quality + atsOptimization) / 3),
      completeness,
      quality,
      atsOptimization,
      suggestions,
      strengths,
      issues
    };
  }

  private analyzeSkillsSection(skills: Skill[]): SectionScore {
    if (skills.length === 0) {
      return {
        score: 0,
        completeness: 0,
        quality: 0,
        atsOptimization: 0,
        suggestions: ['Add skills section with relevant technical and soft skills'],
        strengths: [],
        issues: ['No skills listed']
      };
    }

    const totalSkills = skills.reduce((sum, group) => sum + group.skills.length, 0);
    const completeness = Math.min(100, totalSkills * 5); // 20 skills = 100%
    const quality = skills.every(group => group.category) ? 100 : 70;
    const atsOptimization = 90; // Skills are generally ATS-friendly

    return {
      score: Math.round((completeness + quality + atsOptimization) / 3),
      completeness,
      quality,
      atsOptimization,
      suggestions: totalSkills < 10 ? ['Consider adding more relevant skills'] : [],
      strengths: [`${totalSkills} skills listed across ${skills.length} categories`],
      issues: []
    };
  }

  private analyzeEducationSection(education: any[]): SectionScore {
    const completeness = education.length > 0 ? 100 : 0;
    const quality = education.every(edu => edu.university && edu.degree) ? 100 : 70;
    const atsOptimization = 90;

    return {
      score: Math.round((completeness + quality + atsOptimization) / 3),
      completeness,
      quality,
      atsOptimization,
      suggestions: education.length === 0 ? ['Add education background'] : [],
      strengths: education.length > 0 ? ['Education section present'] : [],
      issues: education.length === 0 ? ['No education listed'] : []
    };
  }

  private analyzeProjectsSection(projects: any[]): SectionScore {
    const completeness = Math.min(100, projects.length * 25); // 4 projects = 100%
    const quality = projects.every(proj => proj.description && proj.tools?.length > 0) ? 100 : 70;
    const atsOptimization = 85;

    return {
      score: Math.round((completeness + quality + atsOptimization) / 3),
      completeness,
      quality,
      atsOptimization,
      suggestions: projects.length < 2 ? ['Consider adding more projects to showcase your work'] : [],
      strengths: projects.length > 0 ? [`${projects.length} projects showcased`] : [],
      issues: projects.length === 0 ? ['No projects listed'] : []
    };
  }

  private analyzeOverallStructure(data: ResumeData): SectionScore {
    const hasEssentialSections = !!(data.personalDetails.name && data.experience.length > 0);
    const sectionCount = data.sectionOrder?.length || 0;
    
    const completeness = hasEssentialSections ? 100 : 50;
    const quality = sectionCount >= 4 ? 100 : 70;
    const atsOptimization = data.sectionOrder?.every(section => 
      this.atsHeaders.some(header => section.toLowerCase().includes(header))
    ) ? 100 : 80;

    return {
      score: Math.round((completeness + quality + atsOptimization) / 3),
      completeness,
      quality,
      atsOptimization,
      suggestions: sectionCount < 4 ? ['Consider adding more sections for a complete resume'] : [],
      strengths: hasEssentialSections ? ['Essential sections present'] : [],
      issues: !hasEssentialSections ? ['Missing essential resume sections'] : []
    };
  }

  // Helper methods
  private getDateFormat(date: string): string {
    if (/^\d{2}\/\d{4}$/.test(date)) return 'MM/YYYY';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) return 'MM/DD/YYYY';
    if (/^\d{4}-\d{2}$/.test(date)) return 'YYYY-MM';
    return 'unknown';
  }

  private calculateKeywordDensity(data: ResumeData): { [keyword: string]: number } {
    const allText = this.extractAllText(data);
    const density: { [keyword: string]: number } = {};
    
    // Calculate for common keywords
    const commonKeywords = ['experience', 'skills', 'development', 'management', 'team', 'project'];
    commonKeywords.forEach(keyword => {
      const regex = new RegExp(keyword, 'gi');
      const matches = allText.match(regex);
      density[keyword] = matches ? matches.length : 0;
    });

    return density;
  }

  private extractAllText(data: ResumeData): string {
    let text = '';
    
    // Personal details
    text += `${data.personalDetails.name} ${data.personalDetails.location} `;
    
    // Summary
    text += `${data.summary} `;
    
    // Experience
    data.experience.forEach(exp => {
      text += `${exp.role} ${exp.company} ${exp.highlights.join(' ')} `;
    });
    
    // Skills
    data.skills.forEach(skillGroup => {
      text += `${skillGroup.category} ${skillGroup.skills.join(' ')} `;
    });
    
    // Projects
    data.projects.forEach(project => {
      text += `${project.name} ${project.description} ${project.tools.join(' ')} `;
    });

    return text;
  }

  private detectIndustry(data: ResumeData): keyof typeof this.industryKeywords | null {
    const allText = this.extractAllText(data).toLowerCase();
    
    for (const [industry, keywords] of Object.entries(this.industryKeywords)) {
      const matchCount = keywords.filter(keyword => 
        allText.includes(keyword.toLowerCase())
      ).length;
      
      if (matchCount >= 3) {
        return industry as keyof typeof this.industryKeywords;
      }
    }
    
    return null;
  }

  private generateSuggestions(
    data: ResumeData, 
    atsAnalysis: ATSAnalysis, 
    keywordAnalysis: KeywordAnalysis,
    sectionAnalysis: SectionAnalysis
  ): AISuggestion[] {
    const suggestions: AISuggestion[] = [];
    let suggestionId = 1;

    // ATS suggestions
    atsAnalysis.failedChecks.forEach(check => {
      suggestions.push({
        id: `ats-${suggestionId++}`,
        type: 'format',
        section: 'overall',
        priority: 'high',
        title: 'ATS Optimization',
        description: check,
        reasoning: 'Improves compatibility with Applicant Tracking Systems',
        confidence: 0.9,
        impact: 'high'
      });
    });

    // Section-specific suggestions
    Object.entries(sectionAnalysis).forEach(([sectionName, analysis]) => {
      analysis.suggestions.forEach(suggestion => {
        suggestions.push({
          id: `section-${suggestionId++}`,
          type: 'content',
          section: sectionName,
          priority: analysis.score < 70 ? 'high' : 'medium',
          title: `${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)} Improvement`,
          description: suggestion,
          reasoning: `Improves ${sectionName} section quality and completeness`,
          confidence: 0.8,
          impact: analysis.score < 50 ? 'high' : 'medium'
        });
      });
    });

    // Keyword suggestions
    if (keywordAnalysis.actionWords.length < 5) {
      suggestions.push({
        id: `keyword-${suggestionId++}`,
        type: 'keyword',
        section: 'experience',
        priority: 'medium',
        title: 'Add More Action Words',
        description: 'Use more action verbs to start your bullet points',
        reasoning: 'Action words make achievements more impactful and ATS-friendly',
        confidence: 0.85,
        impact: 'medium'
      });
    }

    return suggestions.slice(0, 10); // Limit to top 10 suggestions
  }

  private identifyStrengths(data: ResumeData, sectionAnalysis: SectionAnalysis): string[] {
    const strengths: string[] = [];

    Object.entries(sectionAnalysis).forEach(([sectionName, analysis]) => {
      if (analysis.score >= 80) {
        strengths.push(`Strong ${sectionName} section (${analysis.score}/100)`);
      }
      strengths.push(...analysis.strengths);
    });

    return strengths.slice(0, 5); // Top 5 strengths
  }

  private identifyImprovements(
    data: ResumeData, 
    atsAnalysis: ATSAnalysis, 
    sectionAnalysis: SectionAnalysis
  ): string[] {
    const improvements: string[] = [];

    // Low-scoring sections
    Object.entries(sectionAnalysis).forEach(([sectionName, analysis]) => {
      if (analysis.score < 70) {
        improvements.push(`Improve ${sectionName} section (currently ${analysis.score}/100)`);
      }
    });

    // ATS issues
    if (atsAnalysis.score < 80) {
      improvements.push(`Enhance ATS compatibility (currently ${atsAnalysis.score}/100)`);
    }

    return improvements.slice(0, 5); // Top 5 improvements
  }

  private generateKeywordRecommendations(
    presentKeywords: string[], 
    missingKeywords: string[], 
    jobDescription?: string
  ): string[] {
    const recommendations: string[] = [];

    if (presentKeywords.length < 10) {
      recommendations.push('Add more relevant keywords to improve searchability');
    }

    if (jobDescription) {
      recommendations.push('Tailor keywords to match the job description');
    }

    recommendations.push('Use industry-specific terminology where appropriate');
    recommendations.push('Include both technical and soft skills as keywords');

    return recommendations;
  }
}

// Export singleton instance
export const enhancedAIService = new EnhancedAIService();