import React, { useState } from 'react';
import type { Skill } from '../../types';
import EnhancedInput from '../ui/EnhancedInput';
import ConfirmationModal from '../ui/ConfirmationModal';
import { FormSection, FormRow, FormGroup, TouchButton, FormActions, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveSpacing } from '../ui/ResponsiveContainer';

interface Props {
  data: Skill[];
  updateData: (data: Skill[]) => void;
}

const EnhancedSkillsForm: React.FC<Props> = ({ data, updateData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleChange = (index: number, field: keyof Skill, value: string | string[]) => {
    const newData = [...data];
    if (field === 'skills') {
      newData[index][field] = Array.isArray(value) ? value : value.split(',').map(s => s.trim()).filter(s => s);
    } else {
      (newData[index] as any)[field] = value;
    }
    updateData(newData);
  };

  const addSkillSection = () => {
    updateData([
      ...data,
      { id: `skill${Date.now()}`, category: '', skills: [] },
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

  // Predefined skill categories for suggestions
  const skillCategories = [
    'Programming Languages',
    'Web Technologies',
    'Frameworks & Libraries',
    'Databases',
    'Cloud Platforms',
    'DevOps & Tools',
    'Mobile Development',
    'Data Science & Analytics',
    'Design & UI/UX',
    'Project Management',
    'Soft Skills',
    'Languages'
  ];

  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Skills & Technologies"
          description="Organize your skills into relevant categories. Focus on skills that are most relevant to your target role and include your proficiency level where appropriate."
        >
          <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
            {data.map((skillGroup, index) => (
              <div key={skillGroup.id} className="p-4 sm:p-6 lg:p-8 border border-neutral-300 rounded-xl space-y-6 relative bg-white shadow-sm hover:shadow-md transition-shadow">
            {/* Delete button */}
            <button 
              onClick={() => requestDelete(index)} 
              className="absolute top-4 right-4 text-neutral-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
              aria-label="Delete skill section"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>

            <FormGroup span={1}>
              <EnhancedInput
                label="Category Title"
                id={`category-${index}`}
                value={skillGroup.category}
                onChange={(value) => handleChange(index, 'category', value)}
                fieldName="skills.category"
                fieldType="text"
                suggestions={skillCategories}
                showGuidance={true}
                placeholder="Programming Languages"
                debounceMs={300}
              />
              <p className="text-xs text-neutral-500 mt-1">
                Optional: Group related skills together (e.g., "Programming Languages", "Cloud Platforms")
              </p>
            </FormGroup>

            <FormGroup span={1}>
              <EnhancedInput
                label="Skills"
                id={`skills-${index}`}
                value={skillGroup.skills.join(', ')}
                onChange={(value) => handleChange(index, 'skills', value)}
                fieldName="skills.skills"
                fieldType="skill"
                autoComplete="skill"
                autoCompleteContext={{ category: skillGroup.category }}
                showGuidance={true}
                placeholder="JavaScript, TypeScript, React, Node.js"
                debounceMs={400}
              />
              <p className="text-xs text-neutral-500 mt-1">
                Separate multiple skills with commas. List skills in order of proficiency or relevance.
              </p>
            </FormGroup>
          </div>
            ))}
          </ResponsiveSpacing>

          <FormActions align="center">
          <TouchButton
            onClick={addSkillSection}
            variant="secondary"
            size="lg"
            fullWidth
            className="border-2 border-dashed border-neutral-300 hover:border-primary-400 hover:bg-primary-50 text-primary-600"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Skill Section
          </TouchButton>
          </FormActions>
        </FormSection>
      </ResponsiveSpacing>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Skill Section"
        message="Are you sure you want to delete this skill section? This action cannot be undone."
      />
    </MobileFormContainer>
  );
};

export default EnhancedSkillsForm;