import React, { useState } from 'react';
import type { CustomSection } from '../../types';
import EnhancedInput from '../ui/EnhancedInput';
import Textarea from '../ui/Textarea';
import ConfirmationModal from '../ui/ConfirmationModal';
import { FormSection, FormRow, FormGroup, TouchButton, FormActions, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveSpacing } from '../ui/ResponsiveContainer';

interface Props {
  data: CustomSection[];
  updateData: (data: CustomSection[]) => void;
}

const EnhancedCustomSectionsForm: React.FC<Props> = ({ data, updateData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleChange = (index: number, field: keyof CustomSection, value: string | string[]) => {
    const newData = [...data];
    if (field === 'content') {
      newData[index][field] = Array.isArray(value) ? value : value.split('\n').filter(line => line.trim());
    } else {
      (newData[index] as any)[field] = value;
    }
    updateData(newData);
  };

  const addSection = () => {
    updateData([
      ...data,
      { id: `custom${Date.now()}`, title: '', content: [''] },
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

  // Predefined section suggestions
  const sectionSuggestions = [
    'Awards and Honors',
    'Certifications',
    'Publications',
    'Volunteer Experience',
    'Professional Memberships',
    'Languages',
    'Interests and Hobbies',
    'Patents',
    'Speaking Engagements',
    'Research Experience',
    'Military Service',
    'Leadership Experience',
    'Additional Training',
    'References'
  ];

  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Additional Sections"
          description="Add custom sections to highlight unique aspects of your background such as awards, certifications, publications, or volunteer work."
        >
          <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
            {data.map((section, index) => (
              <div key={section.id} className="p-4 sm:p-6 lg:p-8 border border-neutral-300 rounded-xl space-y-6 relative bg-white shadow-sm hover:shadow-md transition-shadow">
            {/* Delete button */}
            <button 
              onClick={() => requestDelete(index)} 
              className="absolute top-4 right-4 text-neutral-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
              aria-label="Delete custom section"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>

            <FormGroup span={1}>
              <EnhancedInput
                label="Section Title"
                id={`custom-title-${index}`}
                value={section.title}
                onChange={(value) => handleChange(index, 'title', value)}
                fieldName="customSections.title"
                fieldType="text"
                suggestions={sectionSuggestions}
                showGuidance={true}
                placeholder="Awards and Honors"
                required
                debounceMs={300}
              />
              <p className="text-xs text-neutral-500 mt-1">
                Choose a clear, professional title that describes the content of this section.
              </p>
            </FormGroup>

            <FormGroup span={1}>
              <label htmlFor={`custom-content-${index}`} className="block text-sm font-medium text-neutral-700 mb-1">
                Section Content
                <span className="text-neutral-500 ml-1">(one item per line)</span>
              </label>
              <Textarea
                id={`custom-content-${index}`}
                value={section.content.join('\n')}
                onChange={(e) => handleChange(index, 'content', e.target.value)}
                rows={5}
                placeholder="• Dean's List - Fall 2023, Spring 2024&#10;• Outstanding Student Award - Computer Science Department&#10;• Hackathon Winner - Best Innovation Award (2023)"
                className="font-mono text-sm"
              />
              <p className="text-xs text-neutral-500 mt-1">
                Enter each item on a new line. Use bullet points and include dates, organizations, or other relevant details.
              </p>
            </FormGroup>
          </div>
            ))}
          </ResponsiveSpacing>

          <FormActions align="center">
          <TouchButton
            onClick={addSection}
            variant="secondary"
            size="lg"
            fullWidth
            className="border-2 border-dashed border-neutral-300 hover:border-primary-400 hover:bg-primary-50 text-primary-600"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Custom Section
          </TouchButton>
          </FormActions>
        </FormSection>
      </ResponsiveSpacing>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Custom Section"
        message="Are you sure you want to delete this custom section? This action cannot be undone."
      />
    </MobileFormContainer>
  );
};

export default EnhancedCustomSectionsForm;