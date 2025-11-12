import React from 'react';
import type { PersonalDetails } from '../../types';
import EnhancedInput from '../ui/EnhancedInput';
import { FormSection, FormRow, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveCard, ResponsiveSpacing } from '../ui/ResponsiveContainer';

interface Props {
  data: PersonalDetails;
  updateData: (data: PersonalDetails) => void;
}

const EnhancedPersonalDetailsForm: React.FC<Props> = ({ data, updateData }) => {
  const handleChange = (field: keyof PersonalDetails) => (value: string) => {
    updateData({ ...data, [field]: value });
  };

  // No need for manual validation rules - using validation rules engine

  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Personal Details"
          description="This information will appear at the top of your resume and help employers contact you."
        >
          <ResponsiveCard padding={{ mobile: 'p-4', tablet: 'p-6', desktop: 'p-8' }}>
            <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
              <FormRow columns={2} gap="lg">
                <EnhancedInput
                  label="Full Name"
                  id="name"
                  value={data.name}
                  onChange={handleChange('name')}
                  fieldName="personalDetails.name"
                  fieldType="name"
                  showGuidance={true}
                  placeholder="John Doe"
                  required
                  debounceMs={200}
                />
                
                <EnhancedInput
                  label="Location"
                  id="location"
                  value={data.location}
                  onChange={handleChange('location')}
                  fieldName="personalDetails.location"
                  fieldType="location"
                  autoComplete="location"
                  showGuidance={true}
                  placeholder="San Francisco, CA"
                  debounceMs={300}
                />
              </FormRow>

              <FormRow columns={2} gap="lg">
                <EnhancedInput
                  label="Email Address"
                  id="email"
                  type="email"
                  value={data.email}
                  onChange={handleChange('email')}
                  fieldName="personalDetails.email"
                  fieldType="email"
                  showGuidance={true}
                  placeholder="john.doe@example.com"
                  required
                  debounceMs={200}
                />
                
                <EnhancedInput
                  label="Phone Number"
                  id="phone"
                  type="tel"
                  value={data.phone}
                  onChange={handleChange('phone')}
                  fieldName="personalDetails.phone"
                  fieldType="phone"
                  showGuidance={true}
                  placeholder="+1 (555) 123-4567"
                  debounceMs={300}
                />
              </FormRow>

              <FormRow columns={1} gap="lg">
                <EnhancedInput
                  label="Website"
                  id="website"
                  type="url"
                  value={data.website}
                  onChange={handleChange('website')}
                  fieldName="personalDetails.website"
                  fieldType="url"
                  showGuidance={true}
                  placeholder="yourwebsite.com"
                  debounceMs={400}
                />
              </FormRow>

              <FormRow columns={2} gap="lg">
                <EnhancedInput
                  label="LinkedIn Profile"
                  id="linkedin"
                  type="url"
                  value={data.linkedin}
                  onChange={handleChange('linkedin')}
                  fieldName="personalDetails.linkedin"
                  fieldType="url"
                  showGuidance={true}
                  placeholder="linkedin.com/in/johndoe"
                  debounceMs={400}
                />
                
                <EnhancedInput
                  label="GitHub Profile"
                  id="github"
                  type="url"
                  value={data.github}
                  onChange={handleChange('github')}
                  fieldName="personalDetails.github"
                  fieldType="url"
                  showGuidance={true}
                  placeholder="github.com/johndoe"
                  debounceMs={400}
                />
              </FormRow>
            </ResponsiveSpacing>
          </ResponsiveCard>
        </FormSection>
      </ResponsiveSpacing>
    </MobileFormContainer>
  );
};

export default EnhancedPersonalDetailsForm;