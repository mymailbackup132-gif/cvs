import { ValidationRule, ValidationResult } from '../components/ui/EnhancedInput';

export type FieldType = 
  | 'text' 
  | 'email' 
  | 'url' 
  | 'phone' 
  | 'date' 
  | 'number' 
  | 'textarea' 
  | 'select'
  | 'multiselect'
  | 'gpa'
  | 'year'
  | 'name'
  | 'company'
  | 'role'
  | 'skill'
  | 'location';

export interface ValidationRuleDefinition extends Omit<ValidationRule, 'message'> {
  message?: string;
  severity?: 'error' | 'warning';
  context?: string;
}

export interface FieldValidationConfig {
  fieldType: FieldType;
  rules: ValidationRuleDefinition[];
  customValidators?: CustomValidator[];
  sanitizers?: SanitizerFunction[];
}

export interface CustomValidator {
  name: string;
  validate: (value: any, context?: any) => string | null;
  severity?: 'error' | 'warning';
}

export interface SanitizerFunction {
  name: string;
  sanitize: (value: string) => string;
}

export interface ValidationContext {
  fieldName: string;
  fieldType: FieldType;
  formData?: any;
  previousValue?: any;
}

export class ValidationRulesEngine {
  private fieldConfigs: Map<string, FieldValidationConfig> = new Map();
  private globalValidators: CustomValidator[] = [];
  private sanitizers: Map<FieldType, SanitizerFunction[]> = new Map();

  constructor() {
    this.initializeDefaultConfigs();
    this.initializeGlobalValidators();
    this.initializeSanitizers();
  }

  /**
   * Register a field validation configuration
   */
  registerField(fieldName: string, config: FieldValidationConfig): void {
    this.fieldConfigs.set(fieldName, config);
  }

  /**
   * Get validation rules for a specific field
   */
  getFieldRules(fieldName: string): ValidationRule[] {
    const config = this.fieldConfigs.get(fieldName);
    if (!config) {
      return this.getDefaultRulesForType('text');
    }

    return config.rules.map(rule => ({
      ...rule,
      message: rule.message || this.getDefaultMessage(rule.type, rule.params)
    }));
  }

  /**
   * Validate a field value with comprehensive error handling
   */
  validateField(
    fieldName: string, 
    value: any, 
    context?: ValidationContext
  ): ValidationResult {
    const config = this.fieldConfigs.get(fieldName);
    const rules = this.getFieldRules(fieldName);
    const errors: string[] = [];
    const warnings: string[] = [];

    // Apply standard validation rules
    for (const rule of rules) {
      const error = this.validateRule(value, rule, context);
      if (error) {
        if (rule.severity === 'warning') {
          warnings.push(error);
        } else {
          errors.push(error);
        }
      }
    }

    // Apply custom validators
    if (config?.customValidators) {
      for (const validator of config.customValidators) {
        const error = validator.validate(value, context);
        if (error) {
          if (validator.severity === 'warning') {
            warnings.push(error);
          } else {
            errors.push(error);
          }
        }
      }
    }

    // Apply global validators
    for (const validator of this.globalValidators) {
      const error = validator.validate(value, context);
      if (error) {
        if (validator.severity === 'warning') {
          warnings.push(error);
        } else {
          errors.push(error);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Sanitize input value based on field type
   */
  sanitizeValue(fieldName: string, value: string): string {
    const config = this.fieldConfigs.get(fieldName);
    const fieldType = config?.fieldType || 'text';
    
    let sanitized = value;

    // Apply field-specific sanitizers
    if (config?.sanitizers) {
      for (const sanitizer of config.sanitizers) {
        sanitized = sanitizer.sanitize(sanitized);
      }
    }

    // Apply type-based sanitizers
    const typeSanitizers = this.sanitizers.get(fieldType) || [];
    for (const sanitizer of typeSanitizers) {
      sanitized = sanitizer.sanitize(sanitized);
    }

    return sanitized;
  }

  /**
   * Get field-specific validation messages and guidance
   */
  getFieldGuidance(fieldName: string, fieldType?: FieldType): {
    placeholder: string;
    helpText: string;
    examples: string[];
  } {
    const type = fieldType || this.fieldConfigs.get(fieldName)?.fieldType || 'text';
    
    const guidanceMap: Record<FieldType, any> = {
      text: {
        placeholder: 'Enter text',
        helpText: 'Enter any text value',
        examples: []
      },
      name: {
        placeholder: 'John Doe',
        helpText: 'Enter your full name as you want it to appear on your resume',
        examples: ['John Smith', 'Jane Doe', 'Alex Johnson']
      },
      email: {
        placeholder: 'john.doe@email.com',
        helpText: 'Enter a valid email address where employers can reach you',
        examples: ['john.doe@gmail.com', 'jane.smith@company.com']
      },
      phone: {
        placeholder: '(555) 123-4567',
        helpText: 'Enter your phone number with area code',
        examples: ['(555) 123-4567', '+1 555-123-4567', '555.123.4567']
      },
      url: {
        placeholder: 'https://example.com',
        helpText: 'Enter a complete URL starting with http:// or https://',
        examples: ['https://linkedin.com/in/johndoe', 'https://github.com/johndoe']
      },
      location: {
        placeholder: 'San Francisco, CA',
        helpText: 'Enter your city and state/country',
        examples: ['San Francisco, CA', 'New York, NY', 'London, UK']
      },
      company: {
        placeholder: 'Google Inc.',
        helpText: 'Enter the full company name',
        examples: ['Google Inc.', 'Microsoft Corporation', 'Apple Inc.']
      },
      role: {
        placeholder: 'Software Engineer',
        helpText: 'Enter your job title or role',
        examples: ['Software Engineer', 'Product Manager', 'Data Scientist']
      },
      date: {
        placeholder: 'MM/YYYY',
        helpText: 'Enter date in MM/YYYY format, or use "Present" for current positions',
        examples: ['01/2023', '12/2022', 'Present']
      },
      gpa: {
        placeholder: '3.8',
        helpText: 'Enter your GPA (optional, only include if 3.5 or higher)',
        examples: ['3.8', '3.75', '4.0']
      },
      year: {
        placeholder: '2023',
        helpText: 'Enter a four-digit year',
        examples: ['2023', '2022', '2021']
      },
      skill: {
        placeholder: 'JavaScript',
        helpText: 'Enter a specific skill or technology',
        examples: ['JavaScript', 'Python', 'React', 'Machine Learning']
      },
      textarea: {
        placeholder: 'Enter detailed description...',
        helpText: 'Provide a detailed description with specific achievements and results',
        examples: []
      },
      number: {
        placeholder: '0',
        helpText: 'Enter a numeric value',
        examples: ['100', '25', '3.5']
      },
      select: {
        placeholder: 'Select an option',
        helpText: 'Choose from the available options',
        examples: []
      },
      multiselect: {
        placeholder: 'Select multiple options',
        helpText: 'Choose one or more options from the list',
        examples: []
      }
    };

    return guidanceMap[type] || guidanceMap.text;
  }

  private initializeDefaultConfigs(): void {
    // Personal Details
    this.registerField('personalDetails.name', {
      fieldType: 'name',
      rules: [
        { type: 'required', message: 'Full name is required' },
        { type: 'length', params: { min: 2, max: 100 }, message: 'Name must be between 2 and 100 characters' },
        { type: 'pattern', params: { pattern: /^[a-zA-Z\s\-'\.]+$/ }, message: 'Name can only contain letters, spaces, hyphens, apostrophes, and periods' }
      ]
    });

    this.registerField('personalDetails.email', {
      fieldType: 'email',
      rules: [
        { type: 'required', message: 'Email address is required' },
        { type: 'email', message: 'Please enter a valid email address' }
      ]
    });

    this.registerField('personalDetails.phone', {
      fieldType: 'phone',
      rules: [
        { type: 'phone', message: 'Please enter a valid phone number' },
        { type: 'length', params: { min: 10, max: 20 }, message: 'Phone number must be between 10 and 20 characters' }
      ]
    });

    this.registerField('personalDetails.location', {
      fieldType: 'location',
      rules: [
        { type: 'length', params: { max: 100 }, message: 'Location must be less than 100 characters' }
      ]
    });

    this.registerField('personalDetails.website', {
      fieldType: 'url',
      rules: [
        { type: 'url', message: 'Please enter a valid website URL' }
      ]
    });

    this.registerField('personalDetails.linkedin', {
      fieldType: 'url',
      rules: [
        { type: 'url', message: 'Please enter a valid LinkedIn URL' },
        { type: 'pattern', params: { pattern: /linkedin\.com/i }, message: 'Please enter a LinkedIn URL' }
      ]
    });

    this.registerField('personalDetails.github', {
      fieldType: 'url',
      rules: [
        { type: 'url', message: 'Please enter a valid GitHub URL' },
        { type: 'pattern', params: { pattern: /github\.com/i }, message: 'Please enter a GitHub URL' }
      ]
    });

    // Experience fields
    this.registerField('experience.role', {
      fieldType: 'role',
      rules: [
        { type: 'required', message: 'Job title is required' },
        { type: 'length', params: { min: 2, max: 100 }, message: 'Job title must be between 2 and 100 characters' }
      ]
    });

    this.registerField('experience.company', {
      fieldType: 'company',
      rules: [
        { type: 'required', message: 'Company name is required' },
        { type: 'length', params: { min: 2, max: 100 }, message: 'Company name must be between 2 and 100 characters' }
      ]
    });

    this.registerField('experience.location', {
      fieldType: 'location',
      rules: [
        { type: 'length', params: { max: 100 }, message: 'Location must be less than 100 characters' }
      ]
    });

    this.registerField('experience.startDate', {
      fieldType: 'date',
      rules: [
        { type: 'required', message: 'Start date is required' },
        { type: 'pattern', params: { pattern: /^(0[1-9]|1[0-2])\/\d{4}$|^Present$|^Current$/i }, message: 'Date must be in MM/YYYY format or "Present"' }
      ]
    });

    this.registerField('experience.endDate', {
      fieldType: 'date',
      rules: [
        { type: 'pattern', params: { pattern: /^(0[1-9]|1[0-2])\/\d{4}$|^Present$|^Current$/i }, message: 'Date must be in MM/YYYY format or "Present"' }
      ]
    });

    // Education fields
    this.registerField('education.university', {
      fieldType: 'text',
      rules: [
        { type: 'required', message: 'University/School name is required' },
        { type: 'length', params: { min: 2, max: 150 }, message: 'University name must be between 2 and 150 characters' }
      ]
    });

    this.registerField('education.degree', {
      fieldType: 'text',
      rules: [
        { type: 'required', message: 'Degree is required' },
        { type: 'length', params: { min: 2, max: 100 }, message: 'Degree must be between 2 and 100 characters' }
      ]
    });

    this.registerField('education.gpa', {
      fieldType: 'gpa',
      rules: [
        { type: 'pattern', params: { pattern: /^[0-4](\.\d{1,2})?$/ }, message: 'GPA must be between 0.0 and 4.0' }
      ]
    });

    // Project fields
    this.registerField('projects.name', {
      fieldType: 'text',
      rules: [
        { type: 'required', message: 'Project name is required' },
        { type: 'length', params: { min: 2, max: 100 }, message: 'Project name must be between 2 and 100 characters' }
      ]
    });

    this.registerField('projects.url', {
      fieldType: 'url',
      rules: [
        { type: 'url', message: 'Please enter a valid project URL' }
      ]
    });

    this.registerField('projects.description', {
      fieldType: 'textarea',
      rules: [
        { type: 'length', params: { max: 500 }, message: 'Description must be less than 500 characters' }
      ]
    });

    // Skills
    this.registerField('skills.category', {
      fieldType: 'text',
      rules: [
        { type: 'required', message: 'Skill category is required' },
        { type: 'length', params: { min: 2, max: 50 }, message: 'Category must be between 2 and 50 characters' }
      ]
    });

    // Summary
    this.registerField('summary', {
      fieldType: 'textarea',
      rules: [
        { type: 'length', params: { min: 50, max: 500 }, message: 'Summary should be between 50 and 500 characters', severity: 'warning' }
      ]
    });
  }

  private initializeGlobalValidators(): void {
    // Profanity filter
    this.globalValidators.push({
      name: 'profanity',
      validate: (value: string) => {
        if (typeof value !== 'string') return null;
        const profanityWords = ['damn', 'hell']; // Add more as needed
        const lowerValue = value.toLowerCase();
        for (const word of profanityWords) {
          if (lowerValue.includes(word)) {
            return 'Please use professional language in your resume';
          }
        }
        return null;
      },
      severity: 'warning'
    });

    // Excessive capitalization
    this.globalValidators.push({
      name: 'excessive_caps',
      validate: (value: string) => {
        if (typeof value !== 'string' || value.length < 10) return null;
        const capsRatio = (value.match(/[A-Z]/g) || []).length / value.length;
        if (capsRatio > 0.5) {
          return 'Avoid excessive capitalization for better readability';
        }
        return null;
      },
      severity: 'warning'
    });

    // Repeated characters
    this.globalValidators.push({
      name: 'repeated_chars',
      validate: (value: string) => {
        if (typeof value !== 'string') return null;
        if (/(.)\1{3,}/.test(value)) {
          return 'Avoid repeated characters (e.g., "!!!!" or "----")';
        }
        return null;
      },
      severity: 'warning'
    });
  }

  private initializeSanitizers(): void {
    // Basic text sanitizer
    const basicTextSanitizer: SanitizerFunction = {
      name: 'basic_text',
      sanitize: (value: string) => {
        return value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags and content
          .replace(/<[^>]*>/g, '') // Remove HTML tags
          .replace(/[<>]/g, '') // Remove remaining angle brackets
          .replace(/\s+/g, ' ') // Normalize whitespace
          .trim();
      }
    };

    // Email sanitizer
    const emailSanitizer: SanitizerFunction = {
      name: 'email',
      sanitize: (value: string) => {
        return basicTextSanitizer.sanitize(value).toLowerCase();
      }
    };

    // URL sanitizer
    const urlSanitizer: SanitizerFunction = {
      name: 'url',
      sanitize: (value: string) => {
        let sanitized = basicTextSanitizer.sanitize(value).toLowerCase();
        // Only add https if it looks like a domain (has dots and no spaces)
        if (sanitized && !sanitized.startsWith('http://') && !sanitized.startsWith('https://') && 
            sanitized.includes('.') && !sanitized.includes(' ')) {
          sanitized = `https://${sanitized}`;
        }
        return sanitized;
      }
    };

    // Phone sanitizer
    const phoneSanitizer: SanitizerFunction = {
      name: 'phone',
      sanitize: (value: string) => {
        return value.replace(/[^\d+\-() ]/g, '').trim();
      }
    };

    // Name sanitizer
    const nameSanitizer: SanitizerFunction = {
      name: 'name',
      sanitize: (value: string) => {
        return value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags and content
          .replace(/<[^>]*>/g, '') // Remove remaining HTML tags
          .replace(/[^a-zA-Z\s\-'\.]/g, '') // Keep only valid name characters
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/\b\w/g, l => l.toUpperCase()); // Title case
      }
    };

    // Title case sanitizer for roles and companies
    const titleCaseSanitizer: SanitizerFunction = {
      name: 'title_case',
      sanitize: (value: string) => {
        return basicTextSanitizer.sanitize(value)
          .replace(/\b\w/g, l => l.toUpperCase()); // Title case
      }
    };

    // Set sanitizers for field types
    this.sanitizers.set('text', [basicTextSanitizer]);
    this.sanitizers.set('email', [emailSanitizer]);
    this.sanitizers.set('url', [urlSanitizer]);
    this.sanitizers.set('phone', [phoneSanitizer]);
    this.sanitizers.set('name', [nameSanitizer]);
    this.sanitizers.set('textarea', [basicTextSanitizer]);
    this.sanitizers.set('company', [titleCaseSanitizer]);
    this.sanitizers.set('role', [titleCaseSanitizer]);
    this.sanitizers.set('location', [basicTextSanitizer]);
    this.sanitizers.set('skill', [basicTextSanitizer]);
  }

  private validateRule(value: any, rule: ValidationRule, context?: ValidationContext): string | null {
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
          // Only auto-prepend https if it looks like a domain
          const urlToTest = stringValue.startsWith('http') 
            ? stringValue 
            : stringValue.includes('.') && !stringValue.includes(' ')
            ? `https://${stringValue}`
            : stringValue;
          new URL(urlToTest);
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

  private getDefaultRulesForType(fieldType: FieldType): ValidationRule[] {
    const defaultRules: Record<FieldType, ValidationRule[]> = {
      text: [],
      email: [{ type: 'email', message: 'Please enter a valid email address' }],
      url: [{ type: 'url', message: 'Please enter a valid URL' }],
      phone: [{ type: 'phone', message: 'Please enter a valid phone number' }],
      date: [{ type: 'pattern', params: { pattern: /^(0[1-9]|1[0-2])\/\d{4}$|^Present$|^Current$/i }, message: 'Date must be in MM/YYYY format or "Present"' }],
      number: [{ type: 'pattern', params: { pattern: /^\d+(\.\d+)?$/ }, message: 'Please enter a valid number' }],
      textarea: [],
      select: [],
      multiselect: [],
      gpa: [{ type: 'pattern', params: { pattern: /^[0-4](\.\d{1,2})?$/ }, message: 'GPA must be between 0.0 and 4.0' }],
      year: [{ type: 'pattern', params: { pattern: /^\d{4}$/ }, message: 'Please enter a valid 4-digit year' }],
      name: [{ type: 'pattern', params: { pattern: /^[a-zA-Z\s\-'\.]+$/ }, message: 'Name can only contain letters, spaces, hyphens, apostrophes, and periods' }],
      company: [],
      role: [],
      skill: [],
      location: []
    };

    return defaultRules[fieldType] || [];
  }

  private getDefaultMessage(type: ValidationRule['type'], params?: any): string {
    const messages: Record<ValidationRule['type'], string> = {
      required: 'This field is required',
      email: 'Please enter a valid email address',
      url: 'Please enter a valid URL',
      phone: 'Please enter a valid phone number',
      length: params?.min && params?.max 
        ? `Must be between ${params.min} and ${params.max} characters`
        : params?.min 
        ? `Must be at least ${params.min} characters`
        : params?.max 
        ? `Must be no more than ${params.max} characters`
        : 'Invalid length',
      pattern: 'Invalid format'
    };

    return messages[type] || 'Invalid value';
  }
}

// Export singleton instance
export const validationRulesEngine = new ValidationRulesEngine();