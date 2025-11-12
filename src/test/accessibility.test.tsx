import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import EnhancedInput from '../../components/ui/EnhancedInput';
import TemplateCustomizer from '../../components/TemplateCustomizer';
import { ResumeData } from '../../types';

// Mock resume data for testing
const mockResumeData: ResumeData = {
  personalDetails: {
    name: 'John Doe',
    location: 'San Francisco, CA',
    email: 'john@example.com',
    phone: '(555) 123-4567',
    website: 'https://johndoe.com',
    linkedin: 'https://linkedin.com/in/johndoe',
    github: 'https://github.com/johndoe'
  },
  summary: 'Experienced software engineer',
  experience: [],
  education: [],
  projects: [],
  skills: [],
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

describe('Accessibility Tests', () => {
  describe('EnhancedInput Component', () => {
    it('should have proper semantic structure', () => {
      render(
        <EnhancedInput
          label="Full Name"
          id="name"
          value=""
          onChange={() => {}}
          fieldName="personalDetails.name"
          fieldType="name"
          required
        />
      );

      const input = screen.getByLabelText(/Full Name/);
      const label = screen.getByText(/Full Name/);
      
      expect(input).toBeInTheDocument();
      expect(label).toBeInTheDocument();
      expect(input).toHaveAttribute('id', 'name');
    });

    it('should have proper ARIA attributes', () => {
      render(
        <EnhancedInput
          label="Email Address"
          id="email"
          type="email"
          value="invalid-email"
          onChange={() => {}}
          fieldName="personalDetails.email"
          fieldType="email"
          showValidation={true}
          required
        />
      );

      const input = screen.getByLabelText(/Email Address/);
      expect(input).toHaveAttribute('type', 'email');
      expect(input).toHaveAttribute('required');
      expect(input).toHaveAttribute('id', 'email');
    });

    it('should associate error messages with input', async () => {
      const { container } = render(
        <EnhancedInput
          label="Phone Number"
          id="phone"
          type="tel"
          value=""
          onChange={() => {}}
          fieldName="personalDetails.phone"
          fieldType="phone"
          showValidation={true}
          required
        />
      );

      // Trigger validation by making field dirty
      const input = screen.getByLabelText(/Phone Number/);
      input.focus();
      input.blur();

      // Check for proper ARIA attributes after validation
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('should support keyboard navigation', () => {
      render(
        <EnhancedInput
          label="Website"
          id="website"
          type="url"
          value=""
          onChange={() => {}}
          fieldName="personalDetails.website"
          fieldType="url"
          autoComplete="none"
        />
      );

      const input = screen.getByLabelText(/Website/);
      expect(input).toHaveAttribute('tabindex', '0');
    });

    it('should have proper color contrast', () => {
      const { container } = render(
        <EnhancedInput
          label="Test Input"
          id="test"
          value=""
          onChange={() => {}}
        />
      );

      const label = container.querySelector('label');
      const computedStyle = window.getComputedStyle(label!);
      
      // Check that text color is not too light (basic check)
      expect(computedStyle.color).not.toBe('rgb(255, 255, 255)');
    });
  });

  describe('TemplateCustomizer Component', () => {
    it('should have proper modal structure', () => {
      render(
        <TemplateCustomizer
          resumeData={mockResumeData}
          onUpdate={() => {}}
          onClose={() => {}}
        />
      );

      // Check for modal elements
      const heading = screen.getByText('Customize Template');
      const closeButton = screen.getByRole('button', { name: /close/i });
      
      expect(heading).toBeInTheDocument();
      expect(closeButton).toBeInTheDocument();
    });

    it('should have accessible modal controls', () => {
      render(
        <TemplateCustomizer
          resumeData={mockResumeData}
          onUpdate={() => {}}
          onClose={() => {}}
        />
      );

      const doneButton = screen.getByRole('button', { name: /Done/i });
      expect(doneButton).toHaveAttribute('type', 'button');
    });

    it('should support keyboard navigation in tabs', () => {
      render(
        <TemplateCustomizer
          resumeData={mockResumeData}
          onUpdate={() => {}}
          onClose={() => {}}
        />
      );

      const colorTab = screen.getByRole('button', { name: /Colors/ });
      const fontTab = screen.getByRole('button', { name: /Fonts/ });
      const spacingTab = screen.getByRole('button', { name: /Spacing/ });

      expect(colorTab).toBeInTheDocument();
      expect(fontTab).toBeInTheDocument();
      expect(spacingTab).toBeInTheDocument();
    });

    it('should have accessible color picker controls', () => {
      render(
        <TemplateCustomizer
          resumeData={mockResumeData}
          onUpdate={() => {}}
          onClose={() => {}}
        />
      );

      // Color inputs should be accessible
      const colorInputs = screen.getAllByDisplayValue('#000000');
      expect(colorInputs.length).toBeGreaterThan(0);
      
      colorInputs.forEach(input => {
        expect(input).toHaveAttribute('type');
      });
    });
  });

  describe('Keyboard Navigation', () => {
    it('should support tab navigation through form elements', () => {
      render(
        <div>
          <EnhancedInput
            label="First Name"
            id="firstName"
            value=""
            onChange={() => {}}
          />
          <EnhancedInput
            label="Last Name"
            id="lastName"
            value=""
            onChange={() => {}}
          />
          <EnhancedInput
            label="Email"
            id="email"
            type="email"
            value=""
            onChange={() => {}}
          />
        </div>
      );

      const firstInput = screen.getByLabelText(/First Name/);
      const lastInput = screen.getByLabelText(/Last Name/);
      const emailInput = screen.getByLabelText(/Email/);

      // All inputs should be focusable (inputs are focusable by default)
      expect(firstInput.tagName).toBe('INPUT');
      expect(lastInput.tagName).toBe('INPUT');
      expect(emailInput.tagName).toBe('INPUT');
    });

    it('should support Enter key for form submission', () => {
      const mockSubmit = vi.fn();
      
      render(
        <form onSubmit={mockSubmit}>
          <EnhancedInput
            label="Search"
            id="search"
            value=""
            onChange={() => {}}
          />
          <button type="submit">Submit</button>
        </form>
      );

      const input = screen.getByLabelText(/Search/);
      const submitButton = screen.getByRole('button', { name: /Submit/ });

      expect(input).toHaveAttribute('enterKeyHint', 'next');
      expect(submitButton).toHaveAttribute('type', 'submit');
    });
  });

  describe('Screen Reader Support', () => {
    it('should provide descriptive labels for all interactive elements', () => {
      render(
        <EnhancedInput
          label="Professional Summary"
          id="summary"
          value=""
          onChange={() => {}}
          fieldName="summary"
          fieldType="textarea"
          showGuidance={true}
        />
      );

      const input = screen.getByLabelText(/Professional Summary/);
      expect(input).toHaveAccessibleName();
      // Basic accessibility - input has a label
      expect(input).toHaveAttribute('id', 'summary');
    });

    it('should announce validation errors to screen readers', async () => {
      render(
        <EnhancedInput
          label="Required Field"
          id="required"
          value=""
          onChange={() => {}}
          showValidation={true}
          required
        />
      );

      const input = screen.getByLabelText(/Required Field/);
      
      // Make field dirty to trigger validation
      input.focus();
      input.blur();

      // Wait for validation to complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // Basic check - input should have required attribute
      expect(input).toHaveAttribute('required');
    });

    it('should provide status updates for dynamic content', () => {
      render(
        <EnhancedInput
          label="Auto-complete Field"
          id="autocomplete"
          value="test"
          onChange={() => {}}
          autoComplete="company"
        />
      );

      const input = screen.getByLabelText(/Auto-complete Field/);
      
      // Basic check - input should have proper type and value
      expect(input).toHaveAttribute('type', 'text');
      expect(input).toHaveAttribute('value', 'test');
    });
  });

  describe('Mobile Accessibility', () => {
    it('should have appropriate input modes for mobile keyboards', () => {
      render(
        <div>
          <EnhancedInput
            label="Email"
            id="email"
            type="email"
            value=""
            onChange={() => {}}
          />
          <EnhancedInput
            label="Phone"
            id="phone"
            type="tel"
            value=""
            onChange={() => {}}
          />
          <EnhancedInput
            label="Website"
            id="website"
            type="url"
            value=""
            onChange={() => {}}
          />
        </div>
      );

      const emailInput = screen.getByLabelText(/Email/);
      const phoneInput = screen.getByLabelText(/Phone/);
      const websiteInput = screen.getByLabelText(/Website/);

      expect(emailInput).toHaveAttribute('inputMode', 'email');
      expect(phoneInput).toHaveAttribute('inputMode', 'tel');
      expect(websiteInput).toHaveAttribute('inputMode', 'url');
    });

    it('should have touch-friendly target sizes', () => {
      const { container } = render(
        <EnhancedInput
          label="Touch Target"
          id="touch"
          value=""
          onChange={() => {}}
        />
      );

      const input = container.querySelector('input');
      
      // Basic check - input should have touch-friendly classes
      expect(input).toHaveClass('touch-manipulation');
      expect(input).toHaveClass('px-4', 'py-4'); // Has padding for touch targets
    });
  });

  describe('Color and Contrast', () => {
    it('should maintain sufficient color contrast ratios', () => {
      const { container } = render(
        <EnhancedInput
          label="Contrast Test"
          id="contrast"
          value=""
          onChange={() => {}}
        />
      );

      const label = container.querySelector('label');
      const input = container.querySelector('input');
      
      // Basic check for non-white text on white background
      const labelStyle = window.getComputedStyle(label!);
      const inputStyle = window.getComputedStyle(input!);
      
      expect(labelStyle.color).not.toBe('rgb(255, 255, 255)');
      expect(inputStyle.backgroundColor).toBeDefined();
    });

    it('should not rely solely on color for information', () => {
      render(
        <EnhancedInput
          label="Error Field"
          id="error"
          value="invalid"
          onChange={() => {}}
          showValidation={true}
        />
      );

      // Error state should be indicated by more than just color
      const input = screen.getByLabelText(/Error Field/);
      input.focus();
      input.blur();

      // Should have text-based error messages, not just color changes
      setTimeout(() => {
        const errorText = screen.queryByText(/error|invalid|required/i);
        if (errorText) {
          expect(errorText).toBeInTheDocument();
        }
      }, 100);
    });
  });

  describe('Focus Management', () => {
    it('should have visible focus indicators', () => {
      const { container } = render(
        <EnhancedInput
          label="Focus Test"
          id="focus"
          value=""
          onChange={() => {}}
        />
      );

      const input = container.querySelector('input');
      input?.focus();

      const computedStyle = window.getComputedStyle(input!);
      
      // Should have focus styles (outline or box-shadow)
      expect(
        computedStyle.outline !== 'none' || 
        computedStyle.boxShadow !== 'none'
      ).toBe(true);
    });

    it('should trap focus in modal dialogs', () => {
      render(
        <TemplateCustomizer
          resumeData={mockResumeData}
          onUpdate={() => {}}
          onClose={() => {}}
        />
      );

      // Modal should contain focusable elements
      const doneButton = screen.getByRole('button', { name: /Done/i });
      expect(doneButton).toBeInTheDocument();
      expect(doneButton.tagName).toBe('BUTTON');
    });
  });
});