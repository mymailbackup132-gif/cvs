import { describe, it, expect, beforeEach } from 'vitest';
import { ValidationService } from '../../utils/validation';
import { ResumeData, PersonalDetails, Experience, Education, Project, Skill } from '../../types';

describe('ValidationService', () => {
  let validationService: ValidationService;
  let mockResumeData: ResumeData;

  beforeEach(() => {
    validationService = new ValidationService();
    
    // Create mock resume data
    mockResumeData = {
      personalDetails: {
        name: 'John Doe',
        location: 'San Francisco, CA',
        email: 'john@example.com',
        phone: '(555) 123-4567',
        website: 'https://johndoe.com',
        linkedin: 'https://linkedin.com/in/johndoe',
        github: 'https://github.com/johndoe'
      } as PersonalDetails,
      summary: 'Experienced software engineer with 5+ years of experience in full-stack development.',
      experience: [
        {
          id: '1',
          role: 'Software Engineer',
          company: 'Google',
          location: 'Mountain View, CA',
          startDate: '01/2020',
          endDate: 'Present',
          highlights: ['Built scalable web applications', 'Led team of 3 developers']
        }
      ] as Experience[],
      education: [
        {
          id: '1',
          university: 'Stanford University',
          degree: 'Bachelor of Science in Computer Science',
          startDate: '09/2016',
          endDate: '06/2020',
          gpa: '3.8',
          coursework: ['Data Structures', 'Algorithms']
        }
      ] as Education[],
      projects: [
        {
          id: '1',
          name: 'Resume Builder',
          url: 'https://github.com/johndoe/resume-builder',
          description: 'A web application for building professional resumes',
          tools: ['React', 'TypeScript', 'Node.js']
        }
      ] as Project[],
      skills: [
        {
          id: '1',
          category: 'Programming Languages',
          skills: ['JavaScript', 'TypeScript', 'Python']
        }
      ] as Skill[],
      customSections: [],
      sectionOrder: ['personalDetails', 'summary', 'experience', 'education', 'projects', 'skills'],
      styling: {
        font: { family: 'Arial', size: 11, color: '#000000', weight: 'normal' },
        heading: { family: 'Arial', size: 16, color: '#000000', weight: 'bold' },
        subheading: { family: 'Arial', size: 13, color: '#000000', weight: 'bold' },
        sectionTitle: { family: 'Arial', size: 12, color: '#000000', weight: 'bold' },
        lineHeight: 1.15
      }
    };
  });

  describe('Field Validation', () => {
    it('should validate field with custom rules', () => {
      const rules = [
        { type: 'required' as const, message: 'This field is required' },
        { type: 'length' as const, params: { min: 5, max: 50 }, message: 'Must be 5-50 characters' }
      ];

      const validResult = validationService.validateField('test.field', 'Valid input', rules);
      expect(validResult.isValid).toBe(true);
      expect(validResult.errors).toHaveLength(0);

      const invalidResult = validationService.validateField('test.field', '', rules);
      expect(invalidResult.isValid).toBe(false);
      expect(invalidResult.errors).toContain('This field is required');

      const shortResult = validationService.validateField('test.field', 'Hi', rules);
      expect(shortResult.isValid).toBe(false);
      expect(shortResult.errors[0]).toContain('Must be 5-50 characters');
    });

    it('should use validation rules engine when no custom rules provided', () => {
      const result = validationService.validateField('personalDetails.email', 'invalid-email');
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('valid email address');
    });
  });

  describe('Resume Data Validation', () => {
    it('should validate complete resume data successfully', () => {
      const result = validationService.validateResumeData(mockResumeData);
      expect(result.isValid).toBe(true);
      expect(result.errors.filter(e => e.severity === 'error')).toHaveLength(0);
    });

    it('should detect missing required personal details', () => {
      const invalidData = {
        ...mockResumeData,
        personalDetails: {
          ...mockResumeData.personalDetails,
          name: '',
          email: ''
        }
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'personalDetails.name')).toBe(true);
      expect(result.errors.some(e => e.field === 'personalDetails.email')).toBe(true);
    });

    it('should detect invalid email format', () => {
      const invalidData = {
        ...mockResumeData,
        personalDetails: {
          ...mockResumeData.personalDetails,
          email: 'invalid-email'
        }
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'personalDetails.email' && e.message.includes('Invalid email'))).toBe(true);
    });

    it('should detect invalid URLs', () => {
      const invalidData = {
        ...mockResumeData,
        personalDetails: {
          ...mockResumeData.personalDetails,
          website: 'not-a-url',
          linkedin: 'https://facebook.com/johndoe', // Wrong platform
          github: 'invalid-github-url'
        }
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'personalDetails.website')).toBe(true);
      expect(result.errors.some(e => e.field === 'personalDetails.linkedin')).toBe(true);
      expect(result.errors.some(e => e.field === 'personalDetails.github')).toBe(true);
    });

    it('should provide warnings for missing optional fields', () => {
      const dataWithMissingOptional = {
        ...mockResumeData,
        personalDetails: {
          ...mockResumeData.personalDetails,
          phone: '',
          location: ''
        }
      };

      const result = validationService.validateResumeData(dataWithMissingOptional);
      expect(result.isValid).toBe(true); // Still valid, just warnings
      expect(result.warnings.some(w => w.field === 'personalDetails.phone')).toBe(true);
      expect(result.warnings.some(w => w.field === 'personalDetails.location')).toBe(true);
    });

    it('should validate experience entries', () => {
      const invalidData = {
        ...mockResumeData,
        experience: [
          {
            id: '1',
            role: '', // Missing required field
            company: 'A', // Too short
            location: 'San Francisco, CA',
            startDate: '2020-01', // Wrong format
            endDate: '01/2019', // Before start date
            highlights: [] // No highlights
          }
        ] as Experience[]
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'experience[0].role')).toBe(true);
      expect(result.errors.some(e => e.field === 'experience[0].company')).toBe(true);
      expect(result.errors.some(e => e.field === 'experience[0].startDate')).toBe(true);
      expect(result.warnings.some(w => w.field === 'experience[0].highlights')).toBe(true);
    });

    it('should validate education entries', () => {
      const invalidData = {
        ...mockResumeData,
        education: [
          {
            id: '1',
            university: '', // Missing required field
            degree: '', // Missing required field
            startDate: '09/2016',
            endDate: '06/2015', // Before start date
            gpa: '5.0', // Invalid GPA
            coursework: []
          }
        ] as Education[]
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'education[0].university')).toBe(true);
      expect(result.errors.some(e => e.field === 'education[0].degree')).toBe(true);
      expect(result.errors.some(e => e.field === 'education[0].endDate')).toBe(true);
    });

    it('should validate project entries', () => {
      const invalidData = {
        ...mockResumeData,
        projects: [
          {
            id: '1',
            name: '', // Missing required field
            url: 'not-a-url', // Invalid URL
            description: '',
            tools: []
          }
        ] as Project[]
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'projects[0].name')).toBe(true);
      expect(result.errors.some(e => e.field === 'projects[0].url')).toBe(true);
    });

    it('should validate skills entries', () => {
      const invalidData = {
        ...mockResumeData,
        skills: [
          {
            id: '1',
            category: '', // Missing required field
            skills: [] // No skills
          }
        ] as Skill[]
      };

      const result = validationService.validateResumeData(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'skills[0].category')).toBe(true);
      expect(result.warnings.some(w => w.field === 'skills[0].skills')).toBe(true);
    });

    it('should detect inconsistent date formats', () => {
      const inconsistentData = {
        ...mockResumeData,
        experience: [
          {
            ...mockResumeData.experience[0],
            startDate: '01/2020', // MM/YYYY format
            endDate: '2021-12-31' // YYYY-MM-DD format
          }
        ] as Experience[]
      };

      const result = validationService.validateResumeData(inconsistentData);
      expect(result.warnings.some(w => w.field === 'dates' && w.message.includes('Inconsistent date formats'))).toBe(true);
    });

    it('should provide suggestions for missing summary', () => {
      const dataWithoutSummary = {
        ...mockResumeData,
        summary: ''
      };

      const result = validationService.validateResumeData(dataWithoutSummary);
      expect(result.warnings.some(w => w.field === 'summary')).toBe(true);
    });

    it('should warn about short summary', () => {
      const dataWithShortSummary = {
        ...mockResumeData,
        summary: 'Short summary'
      };

      const result = validationService.validateResumeData(dataWithShortSummary);
      expect(result.warnings.some(w => w.field === 'summary' && w.message.includes('very short'))).toBe(true);
    });

    it('should require at least one main section', () => {
      const emptyData = {
        ...mockResumeData,
        experience: [],
        education: [],
        projects: []
      };

      const result = validationService.validateResumeData(emptyData);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(e => e.field === 'resume' && e.message.includes('at least experience, education, or projects'))).toBe(true);
    });
  });

  describe('Input Sanitization', () => {
    it('should sanitize basic text input', () => {
      const sanitized = validationService.sanitizeInput('  Hello   World  ', 'text');
      expect(sanitized).toBe('Hello World');
    });

    it('should sanitize email input', () => {
      const sanitized = validationService.sanitizeInput('  JOHN@EXAMPLE.COM  ', 'email');
      expect(sanitized).toBe('john@example.com');
    });

    it('should sanitize URL input', () => {
      const sanitized = validationService.sanitizeInput('  EXAMPLE.COM  ', 'url');
      expect(sanitized).toBe('https://example.com');
    });

    it('should sanitize phone input', () => {
      const sanitized = validationService.sanitizeInput('(555) 123-4567 ext 123', 'tel');
      expect(sanitized).toBe('(555) 123-4567  123');
    });

    it('should remove harmful characters', () => {
      const sanitized = validationService.sanitizeInput('Hello<script>alert("xss")</script>World', 'text');
      expect(sanitized).toBe('HelloWorld');
    });

    it('should use validation rules engine when fieldName provided', () => {
      const sanitized = validationService.sanitizeInput('  john doe  ', 'text', 'personalDetails.name');
      expect(sanitized).toBe('John Doe'); // Should be title-cased
    });
  });

  describe('Data Normalization', () => {
    it('should normalize all text fields in resume data', () => {
      const unnormalizedData = {
        ...mockResumeData,
        personalDetails: {
          ...mockResumeData.personalDetails,
          name: '  john   doe  ',
          email: '  JOHN@EXAMPLE.COM  ',
          phone: '(555) 123-4567 ext 123'
        },
        summary: '  This is a   summary with   extra spaces  ',
        experience: [
          {
            ...mockResumeData.experience[0],
            role: '  software   engineer  ',
            company: '  google   inc  ',
            highlights: ['  Built   applications  ', '  Led   team  ']
          }
        ]
      };

      const normalized = validationService.normalizeData(unnormalizedData);
      
      expect(normalized.personalDetails.name).toBe('John Doe');
      expect(normalized.personalDetails.email).toBe('john@example.com');
      expect(normalized.personalDetails.phone).toBe('(555) 123-4567  123');
      expect(normalized.summary).toBe('This is a summary with extra spaces');
      expect(normalized.experience[0].role).toBe('Software Engineer');
      expect(normalized.experience[0].company).toBe('Google Inc');
      expect(normalized.experience[0].highlights[0]).toBe('Built Applications');
    });

    it('should handle empty or undefined fields gracefully', () => {
      const dataWithEmptyFields = {
        ...mockResumeData,
        personalDetails: {
          ...mockResumeData.personalDetails,
          name: '',
          website: undefined as any
        }
      };

      const normalized = validationService.normalizeData(dataWithEmptyFields);
      expect(normalized.personalDetails.name).toBe('');
      expect(normalized.personalDetails.website).toBe('');
    });
  });

  describe('Date Validation Helpers', () => {
    it('should validate date order correctly', () => {
      // Test with MM/YYYY format
      const validOrderData = {
        ...mockResumeData,
        experience: [
          {
            ...mockResumeData.experience[0],
            startDate: '01/2020',
            endDate: '12/2021'
          }
        ]
      };

      const result = validationService.validateResumeData(validOrderData);
      expect(result.errors.some(e => e.message.includes('End date must be after start date'))).toBe(false);

      // Test with invalid order
      const invalidOrderData = {
        ...mockResumeData,
        experience: [
          {
            ...mockResumeData.experience[0],
            startDate: '12/2021',
            endDate: '01/2020'
          }
        ]
      };

      const invalidResult = validationService.validateResumeData(invalidOrderData);
      expect(invalidResult.errors.some(e => e.message.includes('End date must be after start date'))).toBe(true);
    });

    it('should handle "Present" and "Current" end dates', () => {
      const presentData = {
        ...mockResumeData,
        experience: [
          {
            ...mockResumeData.experience[0],
            startDate: '01/2020',
            endDate: 'Present'
          }
        ]
      };

      const result = validationService.validateResumeData(presentData);
      expect(result.errors.some(e => e.message.includes('End date must be after start date'))).toBe(false);
    });
  });
});