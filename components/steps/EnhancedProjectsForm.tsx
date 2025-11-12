import React, { useState } from 'react';
import type { Project } from '../../types';
import EnhancedInput from '../ui/EnhancedInput';
import Textarea from '../ui/Textarea';
import ConfirmationModal from '../ui/ConfirmationModal';
import { FormSection, FormRow, FormGroup, TouchButton, FormActions, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveSpacing } from '../ui/ResponsiveContainer';

interface Props {
  data: Project[];
  updateData: (data: Project[]) => void;
}

const EnhancedProjectsForm: React.FC<Props> = ({ data, updateData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleChange = (index: number, field: keyof Project, value: string | string[]) => {
    const newData = [...data];
    if (field === 'tools') {
      newData[index][field] = Array.isArray(value) ? value : value.split(',').map(s => s.trim()).filter(s => s);
    } else {
      (newData[index] as any)[field] = value;
    }
    updateData(newData);
  };

  const addProject = () => {
    updateData([
      ...data, 
      { 
        id: `proj${Date.now()}`, 
        name: '', 
        url: '', 
        description: '', 
        tools: [] 
      }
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
  
  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Projects"
          description="Showcase your personal projects, open-source contributions, and side projects to demonstrate your skills and passion for development."
        >
          <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
            {data.map((proj, index) => (
              <div key={proj.id} className="p-4 sm:p-6 lg:p-8 border border-neutral-300 rounded-xl space-y-6 relative bg-white shadow-sm hover:shadow-md transition-shadow">
            {/* Delete button */}
            <button 
              onClick={() => requestDelete(index)} 
              className="absolute top-4 right-4 text-neutral-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
              aria-label="Delete project entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>

            <FormRow columns={2} gap="lg">
              <EnhancedInput
                label="Project Name"
                id={`name-${index}`}
                value={proj.name}
                onChange={(value) => handleChange(index, 'name', value)}
                fieldName="projects.name"
                fieldType="text"
                showGuidance={true}
                placeholder="E-commerce Platform"
                required
                debounceMs={300}
              />
              
              <EnhancedInput
                label="Project URL"
                id={`url-${index}`}
                type="url"
                value={proj.url}
                onChange={(value) => handleChange(index, 'url', value)}
                fieldName="projects.url"
                fieldType="url"
                showGuidance={true}
                placeholder="https://github.com/username/project"
                debounceMs={400}
              />
            </FormRow>

            <FormGroup span={1}>
              <label htmlFor={`description-${index}`} className="block text-sm font-medium text-neutral-700 mb-1">
                Project Description
                <span className="text-neutral-500 ml-1">(describe what you built and the impact)</span>
              </label>
              <Textarea
                id={`description-${index}`}
                value={proj.description}
                onChange={(e) => handleChange(index, 'description', e.target.value)}
                rows={4}
                placeholder="Built a full-stack e-commerce platform using React and Node.js that handles 1000+ daily transactions. Implemented secure payment processing, inventory management, and real-time order tracking."
                className="font-mono text-sm"
              />
              <p className="text-xs text-neutral-500 mt-1">
                Focus on the technical challenges you solved and the impact of your project.
              </p>
            </FormGroup>

            <FormGroup span={1}>
              <EnhancedInput
                label="Technologies & Tools Used"
                id={`tools-${index}`}
                value={proj.tools.join(', ')}
                onChange={(value) => handleChange(index, 'tools', value)}
                fieldName="projects.tools"
                fieldType="skill"
                autoComplete="skill"
                showGuidance={true}
                placeholder="React, Node.js, MongoDB, AWS, Docker"
                debounceMs={400}
              />
              <p className="text-xs text-neutral-500 mt-1">
                Separate multiple technologies with commas. Include frameworks, languages, databases, and tools.
              </p>
            </FormGroup>
          </div>
            ))}
          </ResponsiveSpacing>

          <FormActions align="center">
          <TouchButton
            onClick={addProject}
            variant="secondary"
            size="lg"
            fullWidth
            className="border-2 border-dashed border-neutral-300 hover:border-primary-400 hover:bg-primary-50 text-primary-600"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Project
          </TouchButton>
          </FormActions>
        </FormSection>
      </ResponsiveSpacing>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Project Entry"
        message="Are you sure you want to delete this project entry? This action cannot be undone."
      />
    </MobileFormContainer>
  );
};

export default EnhancedProjectsForm;