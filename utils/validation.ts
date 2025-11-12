import { ValidationRule, ValidationResult } from '../components/ui/EnhancedInput';
import { ResumeData } from '../types';
import { validationRulesEngine, ValidationContext } from '../services/validationRulesEngine';

export interface ValidationSummary {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: string[];
}

export interface ValidationError {
  field: string;
  message: string;
  severity: 'error' | 'warning';
}

export interface ValidationWarning {
  field: string;
  message: string;
  suggestion?: string;
}

export class ValidationService {
  /**
   * Validates a single field value against provided rules
   */
  validateField(field: string, value: any, rules?: ValidationRule[], context?: ValidationContext): ValidationResult {
    // Use validation rules engine if no custom rules provided
    if (!rules || rules.length === 0) {
      return validationRulesEngine.validateField(field, value, context);
    }
    
    // Use custom rules
    const errors: string[] = [];
    
    for (const rule of rules) {
      const error = this.validateRule(value, rule);
      if (error) {
        errors.push(error);
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings: []
    };
  }

  /**
   * Validates a single rule against a value
   */
  private validateRule(value: any, rule: ValidationRule): string | null {
    const stringValue = String(value || '').trim();
    
    switch (rule.type) {
      case 'required':
        return !stringValue ? (rule.message || 'This field is required') : null;
        
      case 'email':
        if (!stringValue) return null;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return !emailRegex.test(stringValue) ? (rule.message || 'Please enter a valid email address') : null;
        
      case 'url':
        if (!stringValue) return null;
        try {
          new URL(stringValue.startsWith('http') ? stringValue : `https://${stringValue}`);
          return null;
        } catch {
          return rule.message || 'Please enter a valid URL';
        }
        
      case 'phone':
        if (!stringValue) return null;
        const phoneRegex = /^[\d+\-() ]{10,}$/;
        return !phoneRegex.test(stringValue) ? (rule.message || 'Please enter a valid phone number') : null;
        
      case 'length':
        const { min, max } = rule.params || {};
        if (min && stringValue.length < min) {
          return rule.message || `Minimum length is ${min} characters`;
        }
        if (max && stringValue.length > max) {
          return rule.message || `Maximum length is ${max} characters`;
        }
        return null;
        
      case 'pattern':
        if (!stringValue) return null;
        const pattern = rule.params?.pattern;
        if (pattern && !pattern.test(stringValue)) {
          return rule.message || 'Invalid format';
        }
        return null;
        
      default:
        return null;
    }
  }

  /**
   * Validates entire resume data structure
   */
  validateResumeData(data: ResumeData): ValidationSummary {
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];
    const suggestions: string[] = [];

    // Validate personal details
    this.validatePersonalDetails(data, errors, warnings, suggestions);
    
    // Validate experience entries
    this.validateExperience(data, errors, warnings, suggestions);
    
    // Validate education entries
    this.validateEducation(data, errors, warnings, suggestions);
    
    // Validate projects
    this.validateProjects(data, errors, warnings, suggestions);
    
    // Validate skills
    this.validateSkills(data, errors, warnings, suggestions);
    
    // Cross-field validations
    this.validateCrossFields(data, errors, warnings, suggestions);

    return {
      isValid: errors.filter(e => e.severity === 'error').length === 0,
      errors,
      warnings,
      suggestions
    };
  }

  private validatePersonalDetails(data: ResumeData, errors: ValidationError[], warnings: ValidationWarning[], suggestions: string[]) {
    const { personalDetails } = data;
    
    // Required fields
    if (!personalDetails.name?.trim()) {
      errors.push({ field: 'personalDetails.name', message: 'Full name is required', severity: 'error' });
    }
    
    if (!personalDetails.email?.trim()) {
      errors.push({ field: 'personalDetails.email', message: 'Email address is required', severity: 'error' });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalDetails.email)) {
      errors.push({ field: 'personalDetails.email', message: 'Invalid email format', severity: 'error' });
    }
    
    // Optional but recommended fields
    if (!personalDetails.phone?.trim()) {
      warnings.push({ 
        field: 'personalDetails.phone', 
        message: 'Phone number is recommended',
        suggestion: 'Adding a phone number makes it easier for employers to contact you'
      });
    }
    
    if (!personalDetails.location?.trim()) {
      warnings.push({ 
        field: 'personalDetails.location', 
        message: 'Location is recommended',
        suggestion: 'Adding your location helps with location-based job searches'
      });
    }
    
    // URL validations using validation rules engine
    if (personalDetails.website) {
      const websiteResult = validationRulesEngine.validateField('personalDetails.website', personalDetails.website);
      if (!websiteResult.isValid) {
        errors.push({ field: 'personalDetails.website', message: websiteResult.errors[0], severity: 'error' });
      }
    }
    
    if (personalDetails.linkedin) {
      const linkedinResult = validationRulesEngine.validateField('personalDetails.linkedin', personalDetails.linkedin);
      if (!linkedinResult.isValid) {
        errors.push({ field: 'personalDetails.linkedin', message: linkedinResult.errors[0], severity: 'error' });
      }
    }
    
    if (personalDetails.github) {
      const githubResult = validationRulesEngine.validateField('personalDetails.github', personalDetails.github);
      if (!githubResult.isValid) {
        errors.push({ field: 'personalDetails.github', message: githubResult.errors[0], severity: 'error' });
      }
    }
  }

  private validateExperience(data: ResumeData, errors: ValidationError[], warnings: ValidationWarning[], suggestions: string[]) {
    if (!data.experience || data.experience.length === 0) {
      warnings.push({ 
        field: 'experience', 
        message: 'No work experience entries',
        suggestion: 'Adding work experience significantly strengthens your resume'
      });
      return;
    }

    data.experience.forEach((exp, index) => {
      const fieldPrefix = `experience[${index}]`;
      
      // Required fields using validation rules engine
      const roleResult = validationRulesEngine.validateField('experience.role', exp.role);
      if (!roleResult.isValid) {
        roleResult.errors.forEach(error => {
          errors.push({ field: `${fieldPrefix}.role`, message: error, severity: 'error' });
        });
      }
      
      const companyResult = validationRulesEngine.validateField('experience.company', exp.company);
      if (!companyResult.isValid) {
        companyResult.errors.forEach(error => {
          errors.push({ field: `${fieldPrefix}.company`, message: error, severity: 'error' });
        });
      }
      
      // Date validation using validation rules engine
      const startDateResult = validationRulesEngine.validateField('experience.startDate', exp.startDate);
      if (!startDateResult.isValid) {
        startDateResult.errors.forEach(error => {
          errors.push({ field: `${fieldPrefix}.startDate`, message: error, severity: 'error' });
        });
      }
      
      if (exp.startDate && exp.endDate && exp.endDate !== 'Present' && exp.endDate !== 'Current') {
        if (!this.isValidDateOrder(exp.startDate, exp.endDate)) {
          errors.push({ 
            field: `${fieldPrefix}.endDate`, 
            message: 'End date must be after start date', 
            severity: 'error' 
          });
        }
      }
      
      // Highlights validation
      if (!exp.highlights || exp.highlights.length === 0 || exp.highlights.every(h => !h.trim())) {
        warnings.push({ 
          field: `${fieldPrefix}.highlights`, 
          message: 'No achievements or highlights listed',
          suggestion: 'Add specific achievements with quantifiable results'
        });
      } else {
        // Check for weak bullet points
        exp.highlights.forEach((highlight, hIndex) => {
          if (highlight.trim() && highlight.length < 20) {
            warnings.push({ 
              field: `${fieldPrefix}.highlights[${hIndex}]`, 
              message: 'Achievement description is very short',
              suggestion: 'Provide more detailed descriptions with specific results'
            });
          }
        });
      }
    });
  }

  private validateEducation(data: ResumeData, errors: ValidationError[], warnings: ValidationWarning[], suggestions: string[]) {
    if (!data.education || data.education.length === 0) {
      warnings.push({ 
        field: 'education', 
        message: 'No education entries',
        suggestion: 'Adding education information is important for most positions'
      });
      return;
    }

    data.education.forEach((edu, index) => {
      const fieldPrefix = `education[${index}]`;
      
      // Required fields
      if (!edu.university?.trim()) {
        errors.push({ field: `${fieldPrefix}.university`, message: 'University/School name is required', severity: 'error' });
      }
      
      if (!edu.degree?.trim()) {
        errors.push({ field: `${fieldPrefix}.degree`, message: 'Degree is required', severity: 'error' });
      }
      
      // Date validation
      if (edu.startDate && edu.endDate && edu.endDate !== 'Present' && edu.endDate !== 'Current') {
        if (!this.isValidDateOrder(edu.startDate, edu.endDate)) {
          errors.push({ 
            field: `${fieldPrefix}.endDate`, 
            message: 'End date must be after start date', 
            severity: 'error' 
          });
        }
      }
    });
  }

  private validateProjects(data: ResumeData, errors: ValidationError[], warnings: ValidationWarning[], suggestions: string[]) {
    if (!data.projects || data.projects.length === 0) {
      suggestions.push('Consider adding personal or professional projects to showcase your skills');
      return;
    }

    data.projects.forEach((project, index) => {
      const fieldPrefix = `projects[${index}]`;
      
      if (!project.name?.trim()) {
        errors.push({ field: `${fieldPrefix}.name`, message: 'Project name is required', severity: 'error' });
      }
      
      if (!project.description?.trim()) {
        warnings.push({ 
          field: `${fieldPrefix}.description`, 
          message: 'Project description is missing',
          suggestion: 'Add a clear description of what the project does and your role'
        });
      }
      
      if (project.url) {
        const urlResult = validationRulesEngine.validateField('projects.url', project.url);
        if (!urlResult.isValid) {
          errors.push({ field: `${fieldPrefix}.url`, message: urlResult.errors[0], severity: 'error' });
        }
      }
    });
  }

  private validateSkills(data: ResumeData, errors: ValidationError[], warnings: ValidationWarning[], suggestions: string[]) {
    if (!data.skills || data.skills.length === 0) {
      warnings.push({ 
        field: 'skills', 
        message: 'No skills listed',
        suggestion: 'Adding relevant skills helps with ATS filtering and recruiter searches'
      });
      return;
    }

    data.skills.forEach((skillGroup, index) => {
      const fieldPrefix = `skills[${index}]`;
      
      if (!skillGroup.category?.trim()) {
        errors.push({ field: `${fieldPrefix}.category`, message: 'Skill category is required', severity: 'error' });
      }
      
      if (!skillGroup.skills || skillGroup.skills.length === 0) {
        warnings.push({ 
          field: `${fieldPrefix}.skills`, 
          message: 'No skills in this category',
          suggestion: 'Add specific skills or remove empty categories'
        });
      }
    });
  }

  private validateCrossFields(data: ResumeData, errors: ValidationError[], warnings: ValidationWarning[], suggestions: string[]) {
    // Check for overall resume completeness
    const hasExperience = data.experience && data.experience.length > 0;
    const hasEducation = data.education && data.education.length > 0;
    const hasProjects = data.projects && data.projects.length > 0;
    const hasSkills = data.skills && data.skills.length > 0;
    
    if (!hasExperience && !hasEducation && !hasProjects) {
      errors.push({ 
        field: 'resume', 
        message: 'Resume must have at least experience, education, or projects', 
        severity: 'error' 
      });
    }
    
    // Check for summary
    if (!data.summary?.trim()) {
      warnings.push({ 
        field: 'summary', 
        message: 'Professional summary is missing',
        suggestion: 'A compelling summary helps recruiters quickly understand your value proposition'
      });
    } else if (data.summary.length < 50) {
      warnings.push({ 
        field: 'summary', 
        message: 'Professional summary is very short',
        suggestion: 'Expand your summary to 2-3 sentences highlighting your key strengths'
      });
    }
    
    // Check for consistent date formats
    const allDates = [
      ...data.experience.flatMap(exp => [exp.startDate, exp.endDate]),
      ...data.education.flatMap(edu => [edu.startDate, edu.endDate])
    ].filter(date => date && date !== 'Present' && date !== 'Current');
    
    if (allDates.length > 0) {
      const dateFormats = new Set(allDates.map(date => this.getDateFormat(date)));
      if (dateFormats.size > 1) {
        warnings.push({ 
          field: 'dates', 
          message: 'Inconsistent date formats detected',
          suggestion: 'Use consistent date format throughout your resume (e.g., MM/YYYY)'
        });
      }
    }
  }

  /**
   * Sanitizes input by removing potentially harmful characters and normalizing whitespace
   */
  sanitizeInput(input: string, type: 'text' | 'email' | 'url' | 'tel' = 'text', fieldName?: string): string {
    if (!input) return '';
    
    // Use validation rules engine if fieldName is provided
    if (fieldName) {
      return validationRulesEngine.sanitizeValue(fieldName, input);
    }
    
    // Fallback to basic sanitization
    let sanitized = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, ''); // Remove script tags and content
    sanitized = sanitized.replace(/<[^>]*>/g, ''); // Remove HTML tags
    sanitized = sanitized.replace(/[<>]/g, ''); // Remove remaining angle brackets
    sanitized = sanitized.replace(/\s+/g, ' ').trim();
    
    // Type-specific sanitization
    switch (type) {
      case 'email':
        sanitized = sanitized.toLowerCase();
        break;
      case 'url':
        sanitized = sanitized.toLowerCase();
        if (sanitized && !sanitized.startsWith('http://') && !sanitized.startsWith('https://')) {
          sanitized = `https://${sanitized}`;
        }
        break;
      case 'tel':
        sanitized = sanitized.replace(/[^\d+\-() ]/g, '');
        break;
    }
    
    return sanitized;
  }

  /**
   * Normalizes resume data by sanitizing all text fields
   */
  normalizeData(data: ResumeData): ResumeData {
    const normalized = { ...data };
    
    // Normalize personal details
    normalized.personalDetails = {
      ...data.personalDetails,
      name: this.sanitizeInput(data.personalDetails.name, 'text', 'personalDetails.name'),
      location: this.sanitizeInput(data.personalDetails.location, 'text', 'personalDetails.location'),
      email: this.sanitizeInput(data.personalDetails.email, 'email', 'personalDetails.email'),
      phone: this.sanitizeInput(data.personalDetails.phone, 'tel', 'personalDetails.phone'),
      website: this.sanitizeInput(data.personalDetails.website, 'url', 'personalDetails.website'),
      linkedin: this.sanitizeInput(data.personalDetails.linkedin, 'url', 'personalDetails.linkedin'),
      github: this.sanitizeInput(data.personalDetails.github, 'url', 'personalDetails.github')
    };
    
    // Normalize summary
    normalized.summary = this.sanitizeInput(data.summary);
    
    // Normalize experience
    normalized.experience = data.experience.map(exp => ({
      ...exp,
      role: this.sanitizeInput(exp.role, 'text', 'experience.role'),
      company: this.sanitizeInput(exp.company, 'text', 'experience.company'),
      location: this.sanitizeInput(exp.location, 'text', 'experience.location'),
      highlights: exp.highlights.map(h => this.sanitizeInput(h).replace(/\b\w/g, l => l.toUpperCase()))
    }));
    
    // Normalize education
    normalized.education = data.education.map(edu => ({
      ...edu,
      university: this.sanitizeInput(edu.university),
      degree: this.sanitizeInput(edu.degree),
      coursework: edu.coursework.map(c => this.sanitizeInput(c))
    }));
    
    // Normalize projects
    normalized.projects = data.projects.map(project => ({
      ...project,
      name: this.sanitizeInput(project.name),
      description: this.sanitizeInput(project.description),
      url: this.sanitizeInput(project.url, 'url'),
      tools: project.tools.map(t => this.sanitizeInput(t))
    }));
    
    // Normalize skills
    normalized.skills = data.skills.map(skillGroup => ({
      ...skillGroup,
      category: this.sanitizeInput(skillGroup.category),
      skills: skillGroup.skills.map(s => this.sanitizeInput(s))
    }));
    
    // Normalize custom sections
    normalized.customSections = data.customSections.map(section => ({
      ...section,
      title: this.sanitizeInput(section.title),
      content: section.content.map(c => this.sanitizeInput(c))
    }));
    
    return normalized;
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  }

  private isValidDateOrder(startDate: string, endDate: string): boolean {
    try {
      const start = this.parseDate(startDate);
      const end = this.parseDate(endDate);
      return start <= end;
    } catch {
      return true; // If we can't parse, don't show error
    }
  }

  private parseDate(dateStr: string): Date {
    // Handle MM/YYYY format
    if (/^\d{2}\/\d{4}$/.test(dateStr)) {
      const [month, year] = dateStr.split('/');
      return new Date(parseInt(year), parseInt(month) - 1);
    }
    
    // Handle MM/DD/YYYY format
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) {
      const [month, day, year] = dateStr.split('/');
      return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    }
    
    // Fallback to Date constructor
    return new Date(dateStr);
  }

  private getDateFormat(dateStr: string): string {
    if (/^\d{2}\/\d{4}$/.test(dateStr)) return 'MM/YYYY';
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return 'MM/DD/YYYY';
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return 'YYYY-MM-DD';
    return 'unknown';
  }
}

// Export singleton instance
export const validationService = new ValidationService();