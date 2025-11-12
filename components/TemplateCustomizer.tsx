import React, { useState, useCallback, useMemo } from 'react';
import type { ResumeData } from '../types';

interface ColorOption {
  name: string;
  value: string;
  preview: string;
}

interface FontOption {
  name: string;
  value: string;
  preview: string;
}

interface TemplateCustomizerProps {
  resumeData: ResumeData;
  onUpdate: (styling: ResumeData['styling']) => void;
  onClose: () => void;
}

const TemplateCustomizer: React.FC<TemplateCustomizerProps> = ({
  resumeData,
  onUpdate,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'colors' | 'fonts' | 'spacing'>('colors');
  const [previewMode, setPreviewMode] = useState(false);

  // Color presets
  const colorPresets: ColorOption[] = useMemo(() => [
    { name: 'Classic Black', value: '#000000', preview: 'Professional and timeless' },
    { name: 'Navy Blue', value: '#1e3a8a', preview: 'Corporate and trustworthy' },
    { name: 'Forest Green', value: '#166534', preview: 'Natural and balanced' },
    { name: 'Burgundy', value: '#7c2d12', preview: 'Sophisticated and warm' },
    { name: 'Slate Gray', value: '#374151', preview: 'Modern and neutral' },
    { name: 'Deep Purple', value: '#581c87', preview: 'Creative and distinctive' },
    { name: 'Teal', value: '#0f766e', preview: 'Fresh and contemporary' },
    { name: 'Charcoal', value: '#1f2937', preview: 'Elegant and refined' }
  ], []);

  // Font presets
  const fontPresets: FontOption[] = useMemo(() => [
    { name: 'Arial', value: 'Arial, sans-serif', preview: 'Clean and readable' },
    { name: 'Helvetica', value: 'Helvetica, Arial, sans-serif', preview: 'Professional standard' },
    { name: 'Times New Roman', value: 'Times New Roman, serif', preview: 'Traditional and formal' },
    { name: 'Georgia', value: 'Georgia, serif', preview: 'Elegant and scholarly' },
    { name: 'Calibri', value: 'Calibri, sans-serif', preview: 'Modern Microsoft standard' },
    { name: 'Garamond', value: 'Garamond, serif', preview: 'Classic and sophisticated' },
    { name: 'Verdana', value: 'Verdana, sans-serif', preview: 'Highly legible' },
    { name: 'Trebuchet MS', value: 'Trebuchet MS, sans-serif', preview: 'Friendly and approachable' }
  ], []);

  // Quick style presets
  const quickPresets = useMemo(() => [
    {
      name: 'Professional',
      description: 'Classic black text with traditional fonts',
      styling: {
        ...resumeData.styling,
        font: { ...resumeData.styling.font, family: 'Arial, sans-serif', color: '#000000' },
        heading: { ...resumeData.styling.heading, family: 'Arial, sans-serif', color: '#000000' },
        subheading: { ...resumeData.styling.subheading, family: 'Arial, sans-serif', color: '#000000' },
        sectionTitle: { ...resumeData.styling.sectionTitle, family: 'Arial, sans-serif', color: '#000000' }
      }
    },
    {
      name: 'Modern',
      description: 'Clean design with navy accents',
      styling: {
        ...resumeData.styling,
        font: { ...resumeData.styling.font, family: 'Helvetica, Arial, sans-serif', color: '#374151' },
        heading: { ...resumeData.styling.heading, family: 'Helvetica, Arial, sans-serif', color: '#1e3a8a' },
        subheading: { ...resumeData.styling.subheading, family: 'Helvetica, Arial, sans-serif', color: '#1e3a8a' },
        sectionTitle: { ...resumeData.styling.sectionTitle, family: 'Helvetica, Arial, sans-serif', color: '#1e3a8a' }
      }
    },
    {
      name: 'Creative',
      description: 'Distinctive styling with purple accents',
      styling: {
        ...resumeData.styling,
        font: { ...resumeData.styling.font, family: 'Trebuchet MS, sans-serif', color: '#374151' },
        heading: { ...resumeData.styling.heading, family: 'Georgia, serif', color: '#581c87' },
        subheading: { ...resumeData.styling.subheading, family: 'Trebuchet MS, sans-serif', color: '#581c87' },
        sectionTitle: { ...resumeData.styling.sectionTitle, family: 'Trebuchet MS, sans-serif', color: '#581c87' }
      }
    },
    {
      name: 'Executive',
      description: 'Sophisticated serif fonts with burgundy accents',
      styling: {
        ...resumeData.styling,
        font: { ...resumeData.styling.font, family: 'Georgia, serif', color: '#1f2937' },
        heading: { ...resumeData.styling.heading, family: 'Times New Roman, serif', color: '#7c2d12' },
        subheading: { ...resumeData.styling.subheading, family: 'Georgia, serif', color: '#7c2d12' },
        sectionTitle: { ...resumeData.styling.sectionTitle, family: 'Georgia, serif', color: '#7c2d12' }
      }
    }
  ], [resumeData.styling]);

  const handleColorChange = useCallback((elementType: keyof ResumeData['styling'], color: string) => {
    const newStyling = {
      ...resumeData.styling,
      [elementType]: {
        ...resumeData.styling[elementType],
        color
      }
    };
    onUpdate(newStyling);
  }, [resumeData.styling, onUpdate]);

  const handleFontChange = useCallback((elementType: keyof ResumeData['styling'], fontFamily: string) => {
    const newStyling = {
      ...resumeData.styling,
      [elementType]: {
        ...resumeData.styling[elementType],
        family: fontFamily
      }
    };
    onUpdate(newStyling);
  }, [resumeData.styling, onUpdate]);

  const handleSizeChange = useCallback((elementType: keyof ResumeData['styling'], size: number) => {
    const newStyling = {
      ...resumeData.styling,
      [elementType]: {
        ...resumeData.styling[elementType],
        size
      }
    };
    onUpdate(newStyling);
  }, [resumeData.styling, onUpdate]);

  const handleLineHeightChange = useCallback((lineHeight: number) => {
    const newStyling = {
      ...resumeData.styling,
      lineHeight
    };
    onUpdate(newStyling);
  }, [resumeData.styling, onUpdate]);

  const applyPreset = useCallback((preset: typeof quickPresets[0]) => {
    onUpdate(preset.styling);
  }, [onUpdate]);

  const ColorPicker: React.FC<{ 
    label: string; 
    value: string; 
    onChange: (color: string) => void;
  }> = ({ label, value, onChange }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <div className="flex items-center space-x-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-8 rounded border border-gray-300 cursor-pointer"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 px-3 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="#000000"
        />
      </div>
      <div className="grid grid-cols-4 gap-2">
        {colorPresets.map((preset) => (
          <button
            key={preset.value}
            onClick={() => onChange(preset.value)}
            className={`w-full h-8 rounded border-2 transition-all ${
              value === preset.value ? 'border-blue-500 scale-105' : 'border-gray-300 hover:border-gray-400'
            }`}
            style={{ backgroundColor: preset.value }}
            title={`${preset.name}: ${preset.preview}`}
          />
        ))}
      </div>
    </div>
  );

  const FontSelector: React.FC<{
    label: string;
    value: string;
    onChange: (font: string) => void;
  }> = ({ label, value, onChange }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {fontPresets.map((font) => (
          <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>
            {font.name} - {font.preview}
          </option>
        ))}
      </select>
      <div className="text-sm text-gray-600" style={{ fontFamily: value }}>
        Sample text in {value.split(',')[0]}
      </div>
    </div>
  );

  const SizeSlider: React.FC<{
    label: string;
    value: number;
    onChange: (size: number) => void;
    min?: number;
    max?: number;
  }> = ({ label, value, onChange, min = 8, max = 24 }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        {label} ({value}pt)
      </label>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
      />
      <div className="flex justify-between text-xs text-gray-500">
        <span>{min}pt</span>
        <span>{max}pt</span>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Customize Template</h2>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                previewMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {previewMode ? 'Edit Mode' : 'Preview Mode'}
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex h-[calc(90vh-80px)]">
          {/* Sidebar */}
          {!previewMode && (
            <div className="w-80 border-r border-gray-200 overflow-y-auto">
              {/* Quick Presets */}
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Presets</h3>
                <div className="grid grid-cols-1 gap-3">
                  {quickPresets.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyPreset(preset)}
                      className="text-left p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                    >
                      <div className="font-medium text-gray-900">{preset.name}</div>
                      <div className="text-sm text-gray-600">{preset.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-200">
                {[
                  { key: 'colors', label: 'Colors' },
                  { key: 'fonts', label: 'Fonts' },
                  { key: 'spacing', label: 'Spacing' }
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                      activeTab === tab.key
                        ? 'text-blue-600 border-b-2 border-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="p-6 space-y-6">
                {activeTab === 'colors' && (
                  <>
                    <ColorPicker
                      label="Body Text"
                      value={resumeData.styling.font.color}
                      onChange={(color) => handleColorChange('font', color)}
                    />
                    <ColorPicker
                      label="Headings"
                      value={resumeData.styling.heading.color}
                      onChange={(color) => handleColorChange('heading', color)}
                    />
                    <ColorPicker
                      label="Subheadings"
                      value={resumeData.styling.subheading.color}
                      onChange={(color) => handleColorChange('subheading', color)}
                    />
                    <ColorPicker
                      label="Section Titles"
                      value={resumeData.styling.sectionTitle.color}
                      onChange={(color) => handleColorChange('sectionTitle', color)}
                    />
                  </>
                )}

                {activeTab === 'fonts' && (
                  <>
                    <FontSelector
                      label="Body Text Font"
                      value={resumeData.styling.font.family}
                      onChange={(font) => handleFontChange('font', font)}
                    />
                    <FontSelector
                      label="Heading Font"
                      value={resumeData.styling.heading.family}
                      onChange={(font) => handleFontChange('heading', font)}
                    />
                    <FontSelector
                      label="Subheading Font"
                      value={resumeData.styling.subheading.family}
                      onChange={(font) => handleFontChange('subheading', font)}
                    />
                    <FontSelector
                      label="Section Title Font"
                      value={resumeData.styling.sectionTitle.family}
                      onChange={(font) => handleFontChange('sectionTitle', font)}
                    />
                  </>
                )}

                {activeTab === 'spacing' && (
                  <>
                    <SizeSlider
                      label="Body Text Size"
                      value={resumeData.styling.font.size}
                      onChange={(size) => handleSizeChange('font', size)}
                      min={9}
                      max={14}
                    />
                    <SizeSlider
                      label="Heading Size"
                      value={resumeData.styling.heading.size}
                      onChange={(size) => handleSizeChange('heading', size)}
                      min={14}
                      max={24}
                    />
                    <SizeSlider
                      label="Subheading Size"
                      value={resumeData.styling.subheading.size}
                      onChange={(size) => handleSizeChange('subheading', size)}
                      min={11}
                      max={18}
                    />
                    <SizeSlider
                      label="Section Title Size"
                      value={resumeData.styling.sectionTitle.size}
                      onChange={(size) => handleSizeChange('sectionTitle', size)}
                      min={10}
                      max={16}
                    />
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Line Height ({resumeData.styling.lineHeight})
                      </label>
                      <input
                        type="range"
                        min={1.0}
                        max={2.0}
                        step={0.05}
                        value={resumeData.styling.lineHeight}
                        onChange={(e) => handleLineHeightChange(parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                      />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>1.0</span>
                        <span>2.0</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Preview Area */}
          <div className="flex-1 bg-gray-50 overflow-auto">
            <div className="p-8">
              <div className="bg-white shadow-lg rounded-lg p-8 max-w-2xl mx-auto">
                <div className="space-y-6">
                  {/* Preview Content */}
                  <div style={{ 
                    fontFamily: resumeData.styling.font.family,
                    fontSize: `${resumeData.styling.font.size}pt`,
                    color: resumeData.styling.font.color,
                    lineHeight: resumeData.styling.lineHeight
                  }}>
                    <h1 style={{
                      fontFamily: resumeData.styling.heading.family,
                      fontSize: `${resumeData.styling.heading.size}pt`,
                      color: resumeData.styling.heading.color,
                      fontWeight: resumeData.styling.heading.weight,
                      marginBottom: '8px'
                    }}>
                      John Doe
                    </h1>
                    
                    <div className="mb-6">
                      Software Engineer | john@example.com | (555) 123-4567
                    </div>

                    <h2 style={{
                      fontFamily: resumeData.styling.sectionTitle.family,
                      fontSize: `${resumeData.styling.sectionTitle.size}pt`,
                      color: resumeData.styling.sectionTitle.color,
                      fontWeight: resumeData.styling.sectionTitle.weight,
                      borderBottom: `2px solid ${resumeData.styling.sectionTitle.color}`,
                      paddingBottom: '4px',
                      marginBottom: '12px'
                    }}>
                      Experience
                    </h2>

                    <div className="mb-4">
                      <h3 style={{
                        fontFamily: resumeData.styling.subheading.family,
                        fontSize: `${resumeData.styling.subheading.size}pt`,
                        color: resumeData.styling.subheading.color,
                        fontWeight: resumeData.styling.subheading.weight,
                        marginBottom: '4px'
                      }}>
                        Senior Software Engineer
                      </h3>
                      <div className="mb-2">Tech Company Inc. | 2020 - Present</div>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        <li>Led development of scalable web applications</li>
                        <li>Mentored junior developers and improved team productivity</li>
                        <li>Implemented CI/CD pipelines reducing deployment time by 50%</li>
                      </ul>
                    </div>

                    <h2 style={{
                      fontFamily: resumeData.styling.sectionTitle.family,
                      fontSize: `${resumeData.styling.sectionTitle.size}pt`,
                      color: resumeData.styling.sectionTitle.color,
                      fontWeight: resumeData.styling.sectionTitle.weight,
                      borderBottom: `2px solid ${resumeData.styling.sectionTitle.color}`,
                      paddingBottom: '4px',
                      marginBottom: '12px'
                    }}>
                      Education
                    </h2>

                    <div>
                      <h3 style={{
                        fontFamily: resumeData.styling.subheading.family,
                        fontSize: `${resumeData.styling.subheading.size}pt`,
                        color: resumeData.styling.subheading.color,
                        fontWeight: resumeData.styling.subheading.weight,
                        marginBottom: '4px'
                      }}>
                        Bachelor of Science in Computer Science
                      </h3>
                      <div>University of Technology | 2016 - 2020</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            Changes are applied in real-time
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateCustomizer;