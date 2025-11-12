import type { ResumeData, Experience, Project, Skill } from '../types';

// AI Content Assistant Types
export interface ExperienceContext {
  role: string;
  company: string;
  industry?: string;
  duration: string;
  achievements?: string[];
}

export interface InconsistencyReport {
  dateInconsistencies: DateInconsistency[];
  formatInconsistencies: FormatInconsistency[];
  contentInconsistencies: ContentInconsistency[];
  suggestions: string[];
}

export interface DateInconsistency {
  section: string;
  issue: string;
  suggestion: string;
}

export interface FormatInconsistency {
  section: string;
  issue: string;
  suggestion: string;
}

export interface ContentInconsistency {
  section: string;
  issue: string;
  suggestion: string;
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

/**
 * AI Content Assistant for intelligent resume content generation and optimization
 */
export class AIContentAssistant {
  private readonly apiEndpoint = '/.netlify/functions/gemini-proxy';
  
  // Cache for frequently used suggestions
  private cache = new Map<string, any>();
  private readonly CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

  /**
   * Generate intelligent bullet point suggestions for experience entries
   */
  async suggestBulletPoints(
    role: string, 
    company: string, 
    achievements?: string[]
  ): Promise<string[]> {
    const cacheKey = `bulletPoints:${role}:${company}`;
    const cached = this.getFromCache<string[]>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'generateBulletPoints',
          role,
          company,
          achievements
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to generate bullet points: ${response.status}`);
      }

      const result = await response.json();
      const bulletPoints = result.bulletPoints || this.getFallbackBulletPoints(role);
      
      this.setCache(cacheKey, bulletPoints);
      return bulletPoints;

    } catch (error) {
      console.error('Error generating bullet points:', error);
      return this.getFallbackBulletPoints(role);
    }
  }

  /**
   * Improve existing bullet point with AI suggestions
   */
  async improveBulletPoint(text: string, context: ExperienceContext): Promise<OptimizedContent> {
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'improveBulletPoint',
          text,
          context
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to improve bullet point: ${response.status}`);
      }

      const result = await response.json();
      
      return {
        original: text,
        optimized: result.improved || text,
        improvements: [result.changes || 'No specific changes suggested'],
        metrics: this.calculateContentMetrics(result.improved || text)
      };

    } catch (error) {
      console.error('Error improving bullet point:', error);
      return this.getFallbackOptimization(text);
    }
  }

  /**
   * Generate project description with AI assistance
   */
  async generateProjectDescription(
    projectName: string, 
    technologies: string[]
  ): Promise<string> {
    const cacheKey = `projectDesc:${projectName}:${technologies.join(',')}`;
    const cached = this.getFromCache<string>(cacheKey);
    if (cached) return cached;

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'generateProjectDescription',
          projectName,
          technologies
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to generate project description: ${response.status}`);
      }

      const result = await response.json();
      const description = result.description || this.getFallbackProjectDescription(projectName, technologies);
      
      this.setCache(cacheKey, description);
      return description;

    } catch (error) {
      console.error('Error generating project description:', error);
      return this.getFallbackProjectDescription(projectName, technologies);
    }
  }

  /**
   * Optimize skills section with AI recommendations
   */
  async optimizeSkillsSection(
    currentSkills: Skill[], 
    targetRole?: string
  ): Promise<Skill[]> {
    try {
      // Analyze current skills and suggest improvements
      const allSkills = currentSkills.flatMap(group => group.skills);
      const suggestions = await this.getSkillSuggestions(allSkills, targetRole);
      
      // Merge suggestions with existing skills
      const optimizedSkills = [...currentSkills];
      
      // Add suggested skills to appropriate categories
      suggestions.forEach(suggestion => {
        const category = this.categorizeSkill(suggestion);
        const existingGroup = optimizedSkills.find(group => 
          group.category.toLowerCase() === category.toLowerCase()
        );
        
        if (existingGroup && !existingGroup.skills.includes(suggestion)) {
          existingGroup.skills.push(suggestion);
        } else if (!existingGroup) {
          optimizedSkills.push({
            id: `skill-${Date.now()}-${Math.random()}`,
            category,
            skills: [suggestion]
          });
        }
      });

      return optimizedSkills;

    } catch (error) {
      console.error('Error optimizing skills section:', error);
      return currentSkills;
    }
  }

  /**
   * Suggest optimal section order based on content and target role
   */
  async suggestSectionOrder(
    data: ResumeData, 
    targetRole?: string
  ): Promise<string[]> {
    // Analyze content strength and relevance
    const sectionScores = this.analyzeSectionStrength(data);
    
    // Base order for most professional resumes
    let recommendedOrder = [
      'personalDetails',
      'summary',
      'experience',
      'skills',
      'projects',
      'education',
      'customSections'
    ];

    // Adjust based on content strength and target role
    if (targetRole?.toLowerCase().includes('entry') || data.experience.length < 2) {
      // For entry-level positions, prioritize education and projects
      recommendedOrder = [
        'personalDetails',
        'summary',
        'education',
        'projects',
        'skills',
        'experience',
        'customSections'
      ];
    } else if (data.projects.length > 3 && targetRole?.toLowerCase().includes('developer')) {
      // For developer roles with strong projects, prioritize projects
      recommendedOrder = [
        'personalDetails',
        'summary',
        'experience',
        'projects',
        'skills',
        'education',
        'customSections'
      ];
    }

    // Filter out empty sections
    return recommendedOrder.filter(section => {
      switch (section) {
        case 'experience': return data.experience.length > 0;
        case 'education': return data.education.length > 0;
        case 'projects': return data.projects.length > 0;
        case 'skills': return data.skills.length > 0;
        case 'customSections': return data.customSections.length > 0;
        case 'summary': return !!data.summary;
        default: return true;
      }
    });
  }

  /**
   * Detect inconsistencies in resume data
   */
  async detectInconsistencies(data: ResumeData): Promise<InconsistencyReport> {
    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'detectInconsistencies',
          resumeData: data
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to detect inconsistencies: ${response.status}`);
      }

      const result = await response.json();
      
      // Enhance with local analysis
      const localInconsistencies = this.performLocalInconsistencyCheck(data);
      
      return {
        dateInconsistencies: [
          ...this.mapToDateInconsistencies(result.dateInconsistencies || []),
          ...localInconsistencies.dateInconsistencies
        ],
        formatInconsistencies: [
          ...this.mapToFormatInconsistencies(result.formatInconsistencies || []),
          ...localInconsistencies.formatInconsistencies
        ],
        contentInconsistencies: [
          ...this.mapToContentInconsistencies(result.contentInconsistencies || []),
          ...localInconsistencies.contentInconsistencies
        ],
        suggestions: [
          ...(result.suggestions || []),
          ...localInconsistencies.suggestions
        ]
      };

    } catch (error) {
      console.error('Error detecting inconsistencies:', error);
      return this.performLocalInconsistencyCheck(data);
    }
  }

  /**
   * Generate AI-powered summary based on resume content
   */
  async generateSummary(
    experience: Experience[], 
    targetRole?: string
  ): Promise<string> {
    const cacheKey = `summary:${experience.length}:${targetRole || 'general'}`;
    const cached = this.getFromCache<string>(cacheKey);
    if (cached) return cached;

    try {
      // Use existing generateSummary from geminiService but with enhanced context
      const mockResumeData = {
        experience,
        projects: [],
        skills: [],
        personalDetails: { name: '', email: '', phone: '', location: '', website: '', linkedin: '', github: '' },
        summary: '',
        education: [],
        customSections: [],
        sectionOrder: [],
        styling: {} as any
      };

      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'generateSummary',
          resumeData: mockResumeData
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to generate summary: ${response.status}`);
      }

      const result = await response.json();
      const summary = result.summary || this.getFallbackSummary(experience);
      
      this.setCache(cacheKey, summary);
      return summary;

    } catch (error) {
      console.error('Error generating summary:', error);
      return this.getFallbackSummary(experience);
    }
  }

  // Private helper methods

  private getFromCache<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private getFallbackBulletPoints(role: string): string[] {
    const roleTemplates: { [key: string]: string[] } = {
      'software engineer': [
        'Developed and maintained scalable web applications using modern frameworks',
        'Collaborated with cross-functional teams to deliver high-quality software solutions',
        'Implemented automated testing procedures to improve code quality and reduce bugs',
        'Optimized application performance resulting in improved user experience'
      ],
      'product manager': [
        'Led product development initiatives from conception to launch',
        'Conducted market research and user interviews to inform product decisions',
        'Collaborated with engineering and design teams to prioritize feature development',
        'Analyzed product metrics and user feedback to drive continuous improvement'
      ],
      'data scientist': [
        'Built and deployed machine learning models to solve business problems',
        'Analyzed large datasets to extract actionable insights and trends',
        'Collaborated with stakeholders to translate business requirements into technical solutions',
        'Developed data visualization dashboards for executive decision-making'
      ]
    };

    const roleLower = role.toLowerCase();
    for (const [key, templates] of Object.entries(roleTemplates)) {
      if (roleLower.includes(key)) {
        return templates;
      }
    }

    return [
      'Contributed to team objectives and organizational goals',
      'Collaborated effectively with colleagues and stakeholders',
      'Demonstrated strong problem-solving and analytical skills',
      'Maintained high standards of quality and professionalism'
    ];
  }

  private getFallbackOptimization(text: string): OptimizedContent {
    return {
      original: text,
      optimized: text,
      improvements: ['Unable to generate AI suggestions at this time'],
      metrics: this.calculateContentMetrics(text)
    };
  }

  private getFallbackProjectDescription(projectName: string, technologies: string[]): string {
    const techList = technologies.length > 0 ? technologies.join(', ') : 'various technologies';
    return `${projectName} is a project built using ${techList}. This project demonstrates technical skills and problem-solving abilities through practical implementation.`;
  }

  private getFallbackSummary(experience: Experience[]): string {
    const totalYears = this.calculateTotalExperience(experience);
    const roles = experience.map(exp => exp.role).slice(0, 2);
    
    if (totalYears >= 5) {
      return `Experienced professional with ${totalYears}+ years in ${roles.join(' and ')} roles. Proven track record of delivering results and contributing to organizational success.`;
    } else if (totalYears >= 2) {
      return `Motivated professional with ${totalYears} years of experience in ${roles.join(' and ')}. Demonstrated ability to learn quickly and contribute effectively to team objectives.`;
    } else {
      return `Emerging professional with experience in ${roles.join(' and ')}. Eager to apply skills and knowledge to contribute to organizational growth and success.`;
    }
  }

  private calculateContentMetrics(text: string): OptimizedContent['metrics'] {
    const words = text.split(/\s+/);
    const actionWords = ['achieved', 'developed', 'implemented', 'managed', 'led', 'created', 'improved', 'increased', 'reduced'];
    const actionWordCount = actionWords.filter(word => 
      text.toLowerCase().includes(word.toLowerCase())
    ).length;
    
    const quantificationCount = (text.match(/\d+/g) || []).length;
    
    return {
      impactScore: Math.min(100, (actionWordCount * 20) + (quantificationCount * 15) + 40),
      clarityScore: Math.max(20, 100 - (words.length > 20 ? (words.length - 20) * 2 : 0)),
      conciseness: Math.max(20, 100 - (words.length > 15 ? (words.length - 15) * 3 : 0)),
      actionWordCount,
      quantificationCount
    };
  }

  private async getSkillSuggestions(currentSkills: string[], targetRole?: string): Promise<string[]> {
    // This would typically call the AI service, but for now return role-based suggestions
    const roleSuggestions: { [key: string]: string[] } = {
      'software engineer': ['React', 'Node.js', 'Python', 'AWS', 'Docker', 'Git'],
      'data scientist': ['Python', 'R', 'SQL', 'Machine Learning', 'TensorFlow', 'Pandas'],
      'product manager': ['Agile', 'Scrum', 'Analytics', 'A/B Testing', 'Roadmapping', 'Stakeholder Management']
    };

    if (targetRole) {
      const roleLower = targetRole.toLowerCase();
      for (const [role, suggestions] of Object.entries(roleSuggestions)) {
        if (roleLower.includes(role)) {
          return suggestions.filter(skill => !currentSkills.includes(skill));
        }
      }
    }

    return [];
  }

  private categorizeSkill(skill: string): string {
    const categories = {
      'Programming Languages': ['JavaScript', 'Python', 'Java', 'C++', 'TypeScript', 'Go', 'Rust'],
      'Frameworks & Libraries': ['React', 'Angular', 'Vue', 'Node.js', 'Django', 'Flask', 'Express'],
      'Tools & Technologies': ['Git', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'Jenkins', 'Terraform'],
      'Databases': ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch'],
      'Soft Skills': ['Leadership', 'Communication', 'Problem Solving', 'Team Management']
    };

    for (const [category, skills] of Object.entries(categories)) {
      if (skills.some(s => s.toLowerCase() === skill.toLowerCase())) {
        return category;
      }
    }

    return 'Technical Skills';
  }

  private analyzeSectionStrength(data: ResumeData): { [section: string]: number } {
    return {
      experience: data.experience.length * 25,
      education: data.education.length * 20,
      projects: data.projects.length * 15,
      skills: Math.min(100, data.skills.reduce((sum, group) => sum + group.skills.length, 0) * 5),
      summary: data.summary ? 80 : 0
    };
  }

  private performLocalInconsistencyCheck(data: ResumeData): InconsistencyReport {
    const dateInconsistencies: DateInconsistency[] = [];
    const formatInconsistencies: FormatInconsistency[] = [];
    const contentInconsistencies: ContentInconsistency[] = [];
    const suggestions: string[] = [];

    // Check date formats
    const dateFormats = new Set<string>();
    data.experience.forEach((exp, index) => {
      if (exp.startDate) dateFormats.add(this.getDateFormat(exp.startDate));
      if (exp.endDate) dateFormats.add(this.getDateFormat(exp.endDate));
      
      // Check for logical date issues
      if (exp.startDate && exp.endDate && exp.endDate !== 'Present') {
        const start = new Date(exp.startDate);
        const end = new Date(exp.endDate);
        if (start > end) {
          dateInconsistencies.push({
            section: `Experience ${index + 1}`,
            issue: 'End date is before start date',
            suggestion: 'Verify and correct the date order'
          });
        }
      }
    });

    if (dateFormats.size > 1) {
      formatInconsistencies.push({
        section: 'Experience',
        issue: 'Inconsistent date formats used',
        suggestion: 'Use consistent date format throughout (e.g., MM/YYYY)'
      });
    }

    // Check for missing essential information
    if (!data.personalDetails.email) {
      contentInconsistencies.push({
        section: 'Personal Details',
        issue: 'Missing email address',
        suggestion: 'Add a professional email address'
      });
    }

    if (!data.personalDetails.phone) {
      contentInconsistencies.push({
        section: 'Personal Details',
        issue: 'Missing phone number',
        suggestion: 'Add a contact phone number'
      });
    }

    // Generate general suggestions
    if (dateInconsistencies.length > 0) {
      suggestions.push('Review all dates for accuracy and consistency');
    }
    if (formatInconsistencies.length > 0) {
      suggestions.push('Standardize formatting across all sections');
    }
    if (contentInconsistencies.length > 0) {
      suggestions.push('Complete all essential contact information');
    }

    return {
      dateInconsistencies,
      formatInconsistencies,
      contentInconsistencies,
      suggestions
    };
  }

  private getDateFormat(date: string): string {
    if (/^\d{2}\/\d{4}$/.test(date)) return 'MM/YYYY';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(date)) return 'MM/DD/YYYY';
    if (/^\d{4}-\d{2}$/.test(date)) return 'YYYY-MM';
    if (/^[A-Za-z]+ \d{4}$/.test(date)) return 'Month YYYY';
    return 'unknown';
  }

  private mapToDateInconsistencies(items: string[]): DateInconsistency[] {
    return items.map(item => ({
      section: 'General',
      issue: item,
      suggestion: 'Review and standardize date formats'
    }));
  }

  private mapToFormatInconsistencies(items: string[]): FormatInconsistency[] {
    return items.map(item => ({
      section: 'General',
      issue: item,
      suggestion: 'Standardize formatting across sections'
    }));
  }

  private mapToContentInconsistencies(items: string[]): ContentInconsistency[] {
    return items.map(item => ({
      section: 'General',
      issue: item,
      suggestion: 'Review and complete missing information'
    }));
  }

  private calculateTotalExperience(experience: Experience[]): number {
    let totalMonths = 0;
    
    experience.forEach(exp => {
      if (exp.startDate) {
        const start = new Date(exp.startDate);
        const end = exp.endDate === 'Present' ? new Date() : new Date(exp.endDate);
        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
        totalMonths += Math.max(0, months);
      }
    });

    return Math.round(totalMonths / 12 * 10) / 10; // Round to 1 decimal place
  }
}

// Export singleton instance
export const aiContentAssistant = new AIContentAssistant();