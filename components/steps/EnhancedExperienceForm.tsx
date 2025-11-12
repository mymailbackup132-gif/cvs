import React, { useState } from 'react';
import type { Experience } from '../../types';
import EnhancedInput, { ValidationRule } from '../ui/EnhancedInput';
import DatePicker from '../ui/DatePicker';
import Textarea from '../ui/Textarea';
import ConfirmationModal from '../ui/ConfirmationModal';
import { FormSection, FormRow, FormGroup, TouchButton, FormActions, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveSpacing } from '../ui/ResponsiveContainer';

interface Props {
  data: Experience[];
  updateData: (data: Experience[]) => void;
}

const EnhancedExperienceForm: React.FC<Props> = ({ data, updateData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleChange = (index: number, field: keyof Experience, value: string | string[]) => {
    const newData = [...data];
    if (field === 'highlights') {
      newData[index][field] = Array.isArray(value) ? value : value.split('\n').filter(h => h.trim());
    } else {
      (newData[index] as any)[field] = value;
    }
    updateData(newData);
  };

  const addExperience = () => {
    updateData([
      ...data,
      { 
        id: `exp${Date.now()}`, 
        role: '', 
        company: '', 
        location: '', 
        startDate: '', 
        endDate: '', 
        highlights: [''] 
      },
    ]);
  };

  const requestDelete = (index: number) => {
    setItemToDelete(index);
    setIsModalOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete !== null) {
      updateData(data.filter((_, i) => i !== itemToDelete));
    }
    setIsModalOpen(false);
    setItemToDelete(null);
  };

  const cancelDelete = () => {
    setIsModalOpen(false);
    setItemToDelete(null);
  };

  // No need for manual validation rules - using validation rules engine

  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Work Experience"
          description="Detail your professional history. Use action verbs and quantify your achievements to make a strong impact."
        >
          <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
            {data.map((exp, index) => (
          <div key={exp.id} className="p-4 sm:p-6 lg:p-8 border border-neutral-300 rounded-xl space-y-6 relative bg-white shadow-sm hover:shadow-md transition-shadow">
            {/* Delete button */}
            <button 
              onClick={() => requestDelete(index)} 
              className="absolute top-4 right-4 text-neutral-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
              aria-label="Delete experience entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>

            <FormRow columns={2} gap="lg">
              <EnhancedInput
                label="Job Title"
                id={`role-${index}`}
                value={exp.role}
                onChange={(value) => handleChange(index, 'role', value)}
                fieldName="experience.role"
            fieldType="role"
            showGuidance={true}
                autoComplete="role"
                placeholder="Software Engineer"
                required
                debounceMs={300}
              />
              
              <EnhancedInput
                label="Company"
                id={`company-${index}`}
                value={exp.company}
                onChange={(value) => handleChange(index, 'company', value)}
                fieldName="experience.company"
            fieldType="company"
            showGuidance={true}
                autoComplete="company"
                placeholder="Google"
                required
                debounceMs={300}
              />
            </FormRow>

            <FormRow columns={3} gap="lg">
              <EnhancedInput
                label="Location"
                id={`location-${index}`}
                value={exp.location}
                onChange={(value) => handleChange(index, 'location', value)}
                fieldName="experience.location"
                fieldType="location"
                autoComplete="location"
                showGuidance={true}
                placeholder="San Francisco, CA"
                debounceMs={300}
              />
              
              <DatePicker
                label="Start Date"
                id={`startDate-${index}`}
                value={exp.startDate}
                onChange={(value) => handleChange(index, 'startDate', value)}
                format="MM/YYYY"
                placeholder="MM/YYYY"
                required
              />
              
              <DatePicker
                label="End Date"
                id={`endDate-${index}`}
                value={exp.endDate}
                onChange={(value) => handleChange(index, 'endDate', value)}
                format="MM/YYYY"
                placeholder="MM/YYYY or Present"
                allowPresent
              />
            </FormRow>

            <FormGroup span={1}>
              <label htmlFor={`highlights-${index}`} className="block text-sm font-medium text-neutral-700 mb-1">
                Key Achievements & Responsibilities
                <span className="text-neutral-500 ml-1">(one per line)</span>
              </label>
              <Textarea
                id={`highlights-${index}`}
                value={exp.highlights.join('\n')}
                onChange={(e) => handleChange(index, 'highlights', e.target.value)}
                rows={5}
                placeholder="• Developed and maintained web applications serving 100K+ users&#10;• Improved application performance by 40% through code optimization&#10;• Led team of 3 engineers to deliver projects ahead of schedule"
                className="font-mono text-sm"
              />
              <p className="text-xs text-neutral-500 mt-1">
                Use bullet points and quantify your achievements with specific numbers and results.
              </p>
            </FormGroup>
          </div>
            ))}
          </ResponsiveSpacing>

          <FormActions align="center">
          <TouchButton
            onClick={addExperience}
            variant="secondary"
            size="lg"
            fullWidth
            className="border-2 border-dashed border-neutral-300 hover:border-primary-400 hover:bg-primary-50 text-primary-600"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Work Experience
          </TouchButton>
          </FormActions>
        </FormSection>
      </ResponsiveSpacing>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Experience Entry"
        message="Are you sure you want to delete this work experience entry? This action cannot be undone."
      />
    </MobileFormContainer>
  );
};

export default EnhancedExperienceForm;