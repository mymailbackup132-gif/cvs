import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EnhancedInput from '../../components/ui/EnhancedInput';

describe('EnhancedInput Integration', () => {
  it('should validate name field using validation rules engine', async () => {
    const mockOnChange = vi.fn();
    const mockOnValidationChange = vi.fn();

    render(
      <EnhancedInput
        label="Full Name"
        id="name"
        value=""
        onChange={mockOnChange}
        onValidationChange={mockOnValidationChange}
        fieldName="personalDetails.name"
        fieldType="name"
        showGuidance={true}
        required
      />
    );

    const input = screen.getByLabelText(/Full Name/);
    
    // Test empty field validation - need to make field dirty first
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.change(input, { target: { value: '' } });
    fireEvent.blur(input);
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: false,
          errors: expect.arrayContaining([expect.stringContaining('required')])
        })
      );
    });

    // Test valid input
    fireEvent.change(input, { target: { value: 'John Doe' } });
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: true,
          errors: []
        })
      );
    });
  });

  it('should validate email field with proper format checking', async () => {
    const mockOnChange = vi.fn();
    const mockOnValidationChange = vi.fn();

    render(
      <EnhancedInput
        label="Email"
        id="email"
        type="email"
        value=""
        onChange={mockOnChange}
        onValidationChange={mockOnValidationChange}
        fieldName="personalDetails.email"
        fieldType="email"
        showGuidance={true}
        required
      />
    );

    const input = screen.getByLabelText(/Email/);
    
    // Test invalid email format - make field dirty first
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'invalid-email' } });
    fireEvent.blur(input);
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: false,
          errors: expect.arrayContaining([expect.stringContaining('valid email')])
        })
      );
    });

    // Test valid email
    fireEvent.change(input, { target: { value: 'john@example.com' } });
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: true,
          errors: []
        })
      );
    });
  });

  it('should show field guidance when enabled', () => {
    render(
      <EnhancedInput
        label="Phone Number"
        id="phone"
        type="tel"
        value=""
        onChange={() => {}}
        fieldName="personalDetails.phone"
        fieldType="phone"
        showGuidance={true}
      />
    );

    // Should show guidance text
    expect(screen.getByText(/Enter your phone number with area code/)).toBeInTheDocument();
    expect(screen.getByText(/Examples:/)).toBeInTheDocument();
  });

  it('should sanitize input using validation rules engine', async () => {
    const mockOnChange = vi.fn();

    render(
      <EnhancedInput
        label="Full Name"
        id="name"
        value=""
        onChange={mockOnChange}
        fieldName="personalDetails.name"
        fieldType="name"
      />
    );

    const input = screen.getByLabelText(/Full Name/);
    
    // Test input sanitization
    fireEvent.change(input, { target: { value: '  john   doe  ' } });
    
    await waitFor(() => {
      expect(mockOnChange).toHaveBeenCalledWith('John Doe');
    });
  });

  it('should validate URL fields with proper format checking', async () => {
    const mockOnChange = vi.fn();
    const mockOnValidationChange = vi.fn();

    render(
      <EnhancedInput
        label="Website"
        id="website"
        type="url"
        value=""
        onChange={mockOnChange}
        onValidationChange={mockOnValidationChange}
        fieldName="personalDetails.website"
        fieldType="url"
        showGuidance={true}
      />
    );

    const input = screen.getByLabelText(/Website/);
    
    // Test invalid URL
    fireEvent.change(input, { target: { value: 'not-a-url' } });
    fireEvent.blur(input);
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: false,
          errors: expect.arrayContaining([expect.stringContaining('valid')])
        })
      );
    });

    // Test valid URL
    fireEvent.change(input, { target: { value: 'https://example.com' } });
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: true,
          errors: []
        })
      );
    });
  });

  it('should show validation errors with proper styling', async () => {
    const mockOnChange = vi.fn();

    render(
      <EnhancedInput
        label="Email"
        id="email"
        type="email"
        value="invalid-email"
        onChange={mockOnChange}
        fieldName="personalDetails.email"
        fieldType="email"
        showValidation={true}
      />
    );

    const input = screen.getByLabelText(/Email/);
    
    // Trigger validation by making the field dirty
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'invalid-email' } });
    fireEvent.blur(input);
    
    await waitFor(() => {
      // Should show error message
      expect(screen.getByText(/Please enter a valid email address/)).toBeInTheDocument();
      
      // Input should have error styling
      expect(input).toHaveClass('border-red-300');
    });
  });

  it('should show warnings without making field invalid', async () => {
    const mockOnChange = vi.fn();
    const mockOnValidationChange = vi.fn();

    render(
      <EnhancedInput
        label="Summary"
        id="summary"
        value="Short"
        onChange={mockOnChange}
        onValidationChange={mockOnValidationChange}
        fieldName="summary"
        fieldType="textarea"
        showValidation={true}
      />
    );

    const input = screen.getByLabelText(/Summary/);
    
    // Trigger validation by making field dirty
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: 'Short' } });
    fireEvent.blur(input);
    
    await waitFor(() => {
      expect(mockOnValidationChange).toHaveBeenCalledWith(
        expect.objectContaining({
          isValid: true, // Should still be valid despite warning
          warnings: expect.arrayContaining([expect.stringContaining('50 and 500 characters')])
        })
      );
    });
  });
});