import React, { useState } from 'react';
import type { ResumeData } from '../../types';
import AIEnhancedInput from '../AIEnhancedInput';
import { FormSection, FormGroup, TouchButton, MobileFormContainer } from '../ui/ResponsiveFormLayout';
import { ResponsiveSpacing, ResponsiveCard } from '../ui/ResponsiveContainer';
import { generateSummary } from '../../services/geminiService';

interface Props {
  data: ResumeData;
  updateData: (summary: string) => void;
}

const EnhancedSummaryForm: React.FC<Props> = ({ data, updateData }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerateSummary = async () => {
    setIsLoading(true);
    try {
      const summary = await generateSummary(data);
      updateData(summary);
    } catch (error) {
      console.error('Failed to generate summary:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MobileFormContainer>
      <ResponsiveSpacing spacing={{ mobile: 'space-y-6', tablet: 'space-y-8', desktop: 'space-y-10' }}>
        <FormSection
          title="Professional Summary"
          description="Write a compelling 2-3 sentence summary that highlights your key qualifications, experience, and career objectives. This appears at the top of your resume."
        >
          <ResponsiveSpacing spacing={{ mobile: 'space-y-5', tablet: 'space-y-6', desktop: 'space-y-8' }}>
          {/* AI Generate Button */}
          <div className="flex justify-center">
            <TouchButton
              onClick={handleGenerateSummary}
              disabled={isLoading}
              variant="secondary"
              size="md"
              className="border-2 border-primary-300 text-primary-700 hover:bg-primary-50"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Generating with AI...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  Generate with AI
                </>
              )}
            </TouchButton>
          </div>

          {/* Enhanced Summary Input */}
          <FormGroup span={1}>
            <AIEnhancedInput
              value={data.summary}
              onChange={updateData}
              placeholder="Results-driven Software Engineer with 5+ years of experience developing scalable web applications. Proven track record of leading cross-functional teams and delivering high-quality solutions that improve user experience and drive business growth."
              context="summary"
              fieldId="professional-summary"
              targetRole={data.personalDetails?.name ? `${data.personalDetails.name}'s target role` : undefined}
              multiline={true}
              className="min-h-[120px]"
              showAIFeedback={true}
            />
            <div className="mt-2 text-xs text-neutral-500 space-y-1">
              <p>• Keep it concise: 2-3 sentences or 50-100 words</p>
              <p>• Include your years of experience and key skills</p>
              <p>• Mention your most relevant achievements</p>
              <p>• Tailor it to your target role and industry</p>
            </div>
          </FormGroup>

          {/* Summary Tips */}
          <ResponsiveCard padding={{ mobile: 'p-4', tablet: 'p-5', desktop: 'p-6' }} className="bg-blue-50 border-blue-200">
            <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Summary Writing Tips</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Start with your job title and years of experience</li>
              <li>• Highlight 2-3 key skills or areas of expertise</li>
              <li>• Include a notable achievement or impact</li>
              <li>• End with your career goal or what you bring to employers</li>
            </ul>
          </ResponsiveCard>

          {/* Example Summaries */}
          <ResponsiveCard padding={{ mobile: 'p-4', tablet: 'p-5', desktop: 'p-6' }} className="bg-gray-50 border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-2">📝 Example Summaries</h4>
            <div className="space-y-3 text-sm text-gray-700">
              <div>
                <p className="font-medium text-gray-800">Software Engineer:</p>
                <p className="italic">"Full-stack developer with 4+ years building scalable web applications using React and Node.js. Led development of e-commerce platform serving 100K+ users, increasing conversion rates by 25%. Passionate about clean code and user-centered design."</p>
              </div>
              <div>
                <p className="font-medium text-gray-800">Marketing Manager:</p>
                <p className="italic">"Digital marketing professional with 6+ years driving growth for B2B SaaS companies. Increased lead generation by 150% through data-driven campaigns and marketing automation. Expert in content strategy, SEO, and performance analytics."</p>
              </div>
            </div>
          </ResponsiveCard>
          </ResponsiveSpacing>
        </FormSection>
      </ResponsiveSpacing>
    </MobileFormContainer>
  );
};

export default EnhancedSummaryForm;