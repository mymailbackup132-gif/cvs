import { describe, it, expect, beforeEach } from 'vitest';
import { ValidationRulesEngine, FieldType, ValidationContext } from '../../services/validationRulesEngine';

describe('ValidationRulesEngine', () => {
  let engine: ValidationRulesEngine;

  beforeEach(() => {
    engine = new ValidationRulesEngine();
  });

  describe('Field Validation', () => {
    describe('Personal Details', () => {
      it('should validate required name field', () => {
        const result = engine.validateField('personalDetails.name', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Full name is required');
      });

      it('should validate name with valid characters', () => {
        const result = engine.validateField('personalDetails.name', 'John Doe');
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });

      it('should reject name with invalid characters', () => {
        const result = engine.validateField('personalDetails.name', 'John123');
        expect(result.isValid).toBe(false);
        expect(result.errors[0]).toContain('can only contain letters');
      });

      it('should validate name length constraints', () => {
        const shortResult = engine.validateField('personalDetails.name', 'J');
        expect(shortResult.isValid).toBe(false);
        expect(shortResult.errors[0]).toContain('between 2 and 100 characters');

        const longResult = engine.validateField('personalDetails.name', 'A'.repeat(101));
        expect(longResult.isValid).toBe(false);
        expect(longResult.errors[0]).toContain('between 2 and 100 characters');
      });

      it('should validate email format', () => {
        const validResult = engine.validateField('personalDetails.email', 'john@example.com');
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('personalDetails.email', 'invalid-email');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('valid email address');
      });

      it('should require email field', () => {
        const result = engine.validateField('personalDetails.email', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Email address is required');
      });

      it('should validate phone number format', () => {
        const validResult = engine.validateField('personalDetails.phone', '(555) 123-4567');
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('personalDetails.phone', '123');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('valid phone number');
      });

      it('should validate URL format', () => {
        const validResult = engine.validateField('personalDetails.website', 'https://example.com');
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('personalDetails.website', 'not-a-url');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('valid website URL');
      });

      it('should validate LinkedIn URL specifically', () => {
        const validResult = engine.validateField('personalDetails.linkedin', 'https://linkedin.com/in/johndoe');
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('personalDetails.linkedin', 'https://facebook.com/johndoe');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('LinkedIn URL');
      });

      it('should validate GitHub URL specifically', () => {
        const validResult = engine.validateField('personalDetails.github', 'https://github.com/johndoe');
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('personalDetails.github', 'https://gitlab.com/johndoe');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('GitHub URL');
      });
    });

    describe('Experience Fields', () => {
      it('should validate required role field', () => {
        const result = engine.validateField('experience.role', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Job title is required');
      });

      it('should validate role length constraints', () => {
        const validResult = engine.validateField('experience.role', 'Software Engineer');
        expect(validResult.isValid).toBe(true);

        const shortResult = engine.validateField('experience.role', 'A');
        expect(shortResult.isValid).toBe(false);
        expect(shortResult.errors[0]).toContain('between 2 and 100 characters');
      });

      it('should validate required company field', () => {
        const result = engine.validateField('experience.company', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Company name is required');
      });

      it('should validate date format', () => {
        const validResults = [
          engine.validateField('experience.startDate', '01/2023'),
          engine.validateField('experience.startDate', '12/2022'),
          engine.validateField('experience.endDate', 'Present'),
          engine.validateField('experience.endDate', 'Current')
        ];

        validResults.forEach(result => {
          expect(result.isValid).toBe(true);
        });

        const invalidResult = engine.validateField('experience.startDate', '2023-01');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('MM/YYYY format');
      });

      it('should require start date', () => {
        const result = engine.validateField('experience.startDate', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Start date is required');
      });
    });

    describe('Education Fields', () => {
      it('should validate required university field', () => {
        const result = engine.validateField('education.university', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('University/School name is required');
      });

      it('should validate required degree field', () => {
        const result = engine.validateField('education.degree', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Degree is required');
      });

      it('should validate GPA format', () => {
        const validResults = [
          engine.validateField('education.gpa', '3.8'),
          engine.validateField('education.gpa', '4.0'),
          engine.validateField('education.gpa', '2.75'),
          engine.validateField('education.gpa', '')  // Optional field
        ];

        validResults.forEach(result => {
          expect(result.isValid).toBe(true);
        });

        const invalidResults = [
          engine.validateField('education.gpa', '5.0'),
          engine.validateField('education.gpa', 'A+'),
          engine.validateField('education.gpa', '3.999')
        ];

        invalidResults.forEach(result => {
          expect(result.isValid).toBe(false);
          expect(result.errors[0]).toContain('between 0.0 and 4.0');
        });
      });
    });

    describe('Project Fields', () => {
      it('should validate required project name', () => {
        const result = engine.validateField('projects.name', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Project name is required');
      });

      it('should validate project URL format', () => {
        const validResult = engine.validateField('projects.url', 'https://github.com/user/project');
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('projects.url', 'not-a-url');
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('valid project URL');
      });

      it('should validate description length', () => {
        const validResult = engine.validateField('projects.description', 'A'.repeat(400));
        expect(validResult.isValid).toBe(true);

        const invalidResult = engine.validateField('projects.description', 'A'.repeat(501));
        expect(invalidResult.isValid).toBe(false);
        expect(invalidResult.errors[0]).toContain('less than 500 characters');
      });
    });

    describe('Skills Fields', () => {
      it('should validate required skill category', () => {
        const result = engine.validateField('skills.category', '');
        expect(result.isValid).toBe(false);
        expect(result.errors).toContain('Skill category is required');
      });

      it('should validate category length constraints', () => {
        const validResult = engine.validateField('skills.category', 'Programming Languages');
        expect(validResult.isValid).toBe(true);

        const shortResult = engine.validateField('skills.category', 'A');
        expect(shortResult.isValid).toBe(false);
        expect(shortResult.errors[0]).toContain('between 2 and 50 characters');

        const longResult = engine.validateField('skills.category', 'A'.repeat(51));
        expect(longResult.isValid).toBe(false);
        expect(longResult.errors[0]).toContain('between 2 and 50 characters');
      });
    });

    describe('Summary Field', () => {
      it('should provide warning for short summary', () => {
        const result = engine.validateField('summary', 'Short summary');
        expect(result.isValid).toBe(true); // Warnings don't make field invalid
        expect(result.warnings).toBeDefined();
        expect(result.warnings!.length).toBeGreaterThan(0);
        expect(result.warnings![0]).toContain('between 50 and 500 characters');
      });

      it('should validate long summary', () => {
        const longSummary = 'A'.repeat(501);
        const result = engine.validateField('summary', longSummary);
        expect(result.isValid).toBe(true); // It's a warning, not an error
        expect(result.warnings![0]).toContain('between 50 and 500 characters');
      });

      it('should accept valid summary length', () => {
        const validSummary = 'This is a professional summary that meets the minimum length requirements and provides good information about the candidate.';
        const result = engine.validateField('summary', validSummary);
        expect(result.isValid).toBe(true);
        expect(result.warnings).toHaveLength(0);
      });
    });
  });

  describe('Global Validators', () => {
    it('should detect excessive capitalization', () => {
      const result = engine.validateField('experience.role', 'SOFTWARE ENGINEER POSITION');
      expect(result.warnings).toBeDefined();
      expect(result.warnings!.some(w => w.includes('excessive capitalization'))).toBe(true);
    });

    it('should detect repeated characters', () => {
      const result = engine.validateField('projects.description', 'Great project!!!!');
      expect(result.warnings).toBeDefined();
      expect(result.warnings!.some(w => w.includes('repeated characters'))).toBe(true);
    });

    it('should allow normal text without warnings', () => {
      const result = engine.validateField('experience.role', 'Software Engineer');
      expect(result.isValid).toBe(true);
      expect(result.warnings).toHaveLength(0);
    });
  });

  describe('Input Sanitization', () => {
    it('should sanitize basic text input', () => {
      const sanitized = engine.sanitizeValue('personalDetails.name', '  John   Doe  ');
      expect(sanitized).toBe('John Doe');
    });

    it('should sanitize and format name properly', () => {
      const sanitized = engine.sanitizeValue('personalDetails.name', 'john doe');
      expect(sanitized).toBe('John Doe');
    });

    it('should sanitize email input', () => {
      const sanitized = engine.sanitizeValue('personalDetails.email', '  JOHN@EXAMPLE.COM  ');
      expect(sanitized).toBe('john@example.com');
    });

    it('should sanitize URL input', () => {
      const sanitized = engine.sanitizeValue('personalDetails.website', '  EXAMPLE.COM  ');
      expect(sanitized).toBe('https://example.com');
    });

    it('should sanitize phone input', () => {
      const sanitized = engine.sanitizeValue('personalDetails.phone', '(555) 123-4567 ext 123');
      expect(sanitized).toBe('(555) 123-4567  123');
    });

    it('should remove harmful characters', () => {
      const sanitized = engine.sanitizeValue('personalDetails.name', 'John <script>alert("xss")</script> Doe');
      expect(sanitized).toBe('John Doe');
    });
  });

  describe('Field Guidance', () => {
    it('should provide guidance for name field', () => {
      const guidance = engine.getFieldGuidance('personalDetails.name', 'name');
      expect(guidance.placeholder).toBe('John Doe');
      expect(guidance.helpText).toContain('full name');
      expect(guidance.examples).toContain('John Smith');
    });

    it('should provide guidance for email field', () => {
      const guidance = engine.getFieldGuidance('personalDetails.email', 'email');
      expect(guidance.placeholder).toBe('john.doe@email.com');
      expect(guidance.helpText).toContain('valid email address');
      expect(guidance.examples.length).toBeGreaterThan(0);
    });

    it('should provide guidance for phone field', () => {
      const guidance = engine.getFieldGuidance('personalDetails.phone', 'phone');
      expect(guidance.placeholder).toBe('(555) 123-4567');
      expect(guidance.helpText).toContain('phone number');
      expect(guidance.examples).toContain('(555) 123-4567');
    });

    it('should provide guidance for URL fields', () => {
      const guidance = engine.getFieldGuidance('personalDetails.website', 'url');
      expect(guidance.placeholder).toBe('https://example.com');
      expect(guidance.helpText).toContain('complete URL');
      expect(guidance.examples.length).toBeGreaterThan(0);
    });

    it('should provide guidance for date fields', () => {
      const guidance = engine.getFieldGuidance('experience.startDate', 'date');
      expect(guidance.placeholder).toBe('MM/YYYY');
      expect(guidance.helpText).toContain('MM/YYYY format');
      expect(guidance.examples).toContain('Present');
    });

    it('should provide guidance for GPA field', () => {
      const guidance = engine.getFieldGuidance('education.gpa', 'gpa');
      expect(guidance.placeholder).toBe('3.8');
      expect(guidance.helpText).toContain('3.5 or higher');
      expect(guidance.examples).toContain('4.0');
    });
  });

  describe('Validation Context', () => {
    it('should use validation context for enhanced validation', () => {
      const context: ValidationContext = {
        fieldName: 'experience.role',
        fieldType: 'role',
        formData: { company: 'Google' }
      };

      const result = engine.validateField('experience.role', 'Software Engineer', context);
      expect(result.isValid).toBe(true);
    });

    it('should handle missing context gracefully', () => {
      const result = engine.validateField('experience.role', 'Software Engineer');
      expect(result.isValid).toBe(true);
    });
  });

  describe('Custom Field Registration', () => {
    it('should allow registering custom field configurations', () => {
      engine.registerField('custom.field', {
        fieldType: 'text',
        rules: [
          { type: 'required', message: 'Custom field is required' },
          { type: 'length', params: { min: 5, max: 20 }, message: 'Must be 5-20 characters' }
        ]
      });

      const result = engine.validateField('custom.field', 'test');
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('Must be 5-20 characters');
    });
  });
});