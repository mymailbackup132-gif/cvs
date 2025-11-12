import React, { useState } from 'react';
import type { Education } from '../../types';
import EnhancedInput from '../ui/EnhancedInput';
import DatePicker from '../ui/DatePicker';
import ConfirmationModal from '../ui/ConfirmationModal';
import { FormSection, FormRow, FormGroup, TouchButton, FormActions, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveSpacing } from '../ui/ResponsiveContainer';

interface Props {
  data: Education[];
  updateData: (data: Education[]) => void;
}

const EnhancedEducationForm: React.FC<Props> = ({ data, updateData }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<number | null>(null);

  const handleChange = (index: number, field: keyof Education, value: string | string[]) => {
    const newData = [...data];
    if (field === 'coursework') {
      newData[index][field] = Array.isArray(value) ? value : value.split(',').map(s => s.trim()).filter(s => s);
    } else {
      (newData[index] as any)[field] = value;
    }
    updateData(newData);
  };

  const addEducation = () => {
    updateData([
      ...data,
      { 
        id: `edu${Date.now()}`, 
        university: '', 
        degree: '', 
        startDate: '', 
        endDate: '', 
        gpa: '', 
        coursework: [] 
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

  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Education"
          description="List your academic achievements and relevant coursework. Include your degree, institution, and any notable accomplishments."
        >
          <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
            {data.map((edu, index) => (
          <div key={edu.id} className="p-4 sm:p-6 lg:p-8 border border-neutral-300 rounded-xl space-y-6 relative bg-white shadow-sm hover:shadow-md transition-shadow">
            {/* Delete button */}
            <button 
              onClick={() => requestDelete(index)} 
              className="absolute top-4 right-4 text-neutral-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-red-50"
              aria-label="Delete education entry"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </button>

            <FormRow columns={2} gap="lg">
              <EnhancedInput
                label="University / School"
                id={`university-${index}`}
                value={edu.university}
                onChange={(value) => handleChange(index, 'university', value)}
                fieldName="education.university"
                fieldType="company"
                showGuidance={true}
                autoComplete="company"
                placeholder="Harvard University"
                required
                debounceMs={300}
              />
              
              <EnhancedInput
                label="Degree"
                id={`degree-${index}`}
                value={edu.degree}
                onChange={(value) => handleChange(index, 'degree', value)}
                fieldName="education.degree"
                fieldType="text"
                showGuidance={true}
                placeholder="Bachelor of Science in Computer Science"
                required
                debounceMs={300}
              />
            </FormRow>

            <FormRow columns={3} gap="lg">
              <DatePicker
                label="Start Date"
                id={`startDate-${index}`}
                value={edu.startDate}
                onChange={(value) => handleChange(index, 'startDate', value)}
                format="MM/YYYY"
                placeholder="MM/YYYY"
                required
              />
              
              <DatePicker
                label="End Date"
                id={`endDate-${index}`}
                value={edu.endDate}
                onChange={(value) => handleChange(index, 'endDate', value)}
                format="MM/YYYY"
                placeholder="MM/YYYY or Present"
                allowPresent
              />

              <EnhancedInput
                label="GPA"
                id={`gpa-${index}`}
                value={edu.gpa}
                onChange={(value) => handleChange(index, 'gpa', value)}
                fieldName="education.gpa"
                fieldType="gpa"
                showGuidance={true}
                placeholder="3.8"
                debounceMs={300}
              />
            </FormRow>

            <FormGroup span={1}>
              <EnhancedInput
                label="Relevant Coursework"
                id={`coursework-${index}`}
                value={edu.coursework.join(', ')}
                onChange={(value) => handleChange(index, 'coursework', value)}
                fieldName="education.coursework"
                fieldType="text"
                showGuidance={true}
                placeholder="Data Structures, Algorithms, Machine Learning, Database Systems"
                debounceMs={400}
              />
              <p className="text-xs text-neutral-500 mt-1">
                Separate multiple courses with commas. Include only courses relevant to your target role.
              </p>
            </FormGroup>
          </div>
            ))}
          </ResponsiveSpacing>

          <FormActions align="center">
          <TouchButton
            onClick={addEducation}
            variant="secondary"
            size="lg"
            fullWidth
            className="border-2 border-dashed border-neutral-300 hover:border-primary-400 hover:bg-primary-50 text-primary-600"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Education
          </TouchButton>
          </FormActions>
        </FormSection>
      </ResponsiveSpacing>

      <ConfirmationModal
        isOpen={isModalOpen}
        onClose={cancelDelete}
        onConfirm={confirmDelete}
        title="Delete Education Entry"
        message="Are you sure you want to delete this education entry? This action cannot be undone."
      />
    </MobileFormContainer>
  );
};

export default EnhancedEducationForm;