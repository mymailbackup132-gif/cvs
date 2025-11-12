import React from 'react';
import type { ResumeData } from '../../types';
import type { ResumeTemplate } from '../../types/template';

interface ModernTemplateProps {
  resumeData: ResumeData;
  template: ResumeTemplate;
  className?: string;
}

export const ModernTemplate: React.FC<ModernTemplateProps> = ({
  resumeData,
  template,
  className = ''
}) => {
  const { personalDetails, summary, education, experience, projects, customSections, skills, sectionOrder } = resumeData;
  const { styling, layout } = template;

  const containerStyle: React.CSSProperties = {
    fontFamily: styling.font.family,
    fontSize: `${styling.font.size}pt`,
    color: styling.font.color,
    fontWeight: styling.font.weight,
    lineHeight: styling.lineHeight,
    padding: `${layout.margins.top}${layout.margins.unit} ${layout.margins.right}${layout.margins.unit} ${layout.margins.bottom}${layout.margins.unit} ${layout.margins.left}${layout.margins.unit}`,
    backgroundColor: '#ffffff',
  };

  const headerStyle: React.CSSProperties = {
    textAlign: 'center',
    marginBottom: `${layout.spacing.sectionSpacing + 4}pt`,
    paddingBottom: `${layout.spacing.itemSpacing}pt`,
    borderBottom: `2pt solid ${template.customization.primaryColor}`,
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: styling.sectionTitle.family,
    fontSize: `${styling.sectionTitle.size}pt`,
    color: template.customization.primaryColor,
    fontWeight: styling.sectionTitle.weight,
    marginBottom: `${layout.spacing.itemSpacing}pt`,
    paddingBottom: `${layout.spacing.paragraphSpacing}pt`,
    borderBottom: `1pt solid ${template.customization.primaryColor}20`,
    textTransform: 'uppercase',
    letterSpacing: '0.5pt',
  };

  const renderHeader = () => (
    <div style={headerStyle}>
      <h1 style={{
        fontFamily: styling.heading.family,
        fontSize: `${styling.heading.size}pt`,
        color: styling.heading.color,
        fontWeight: styling.heading.weight,
        margin: 0,
        marginBottom: `${layout.spacing.paragraphSpacing}pt`,
      }}>
        {personalDetails.name}
      </h1>
      <div style={{ 
        fontSize: `${styling.font.size}pt`, 
        color: styling.font.color,
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'wrap',
        gap: '8pt'
      }}>
        {[
          personalDetails.location,
          personalDetails.email,
          personalDetails.phone,
          personalDetails.website,
          personalDetails.linkedin,
          personalDetails.github
        ].filter(Boolean).map((contact, index, array) => (
          <span key={index}>
            {contact}
            {index < array.length - 1 && <span style={{ margin: '0 4pt', color: template.customization.primaryColor }}>•</span>}
          </span>
        ))}
      </div>
    </div>
  );

  const renderSection = (title: string, content: React.ReactNode) => (
    <section style={{ marginBottom: `${layout.spacing.sectionSpacing}pt` }}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      {content}
    </section>
  );

  const renderExperience = () => {
    if (!experience.length || !experience.some(e => e.role)) return null;

    return renderSection('Experience', (
      <div>
        {experience.map(exp => exp.role && (
          <div key={exp.id} style={{ 
            marginBottom: `${layout.spacing.itemSpacing + 2}pt`,
            paddingLeft: '8pt',
            borderLeft: `3pt solid ${template.customization.primaryColor}20`
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
              <h3 style={{
                fontFamily: styling.subheading.family,
                fontSize: `${styling.subheading.size}pt`,
                color: styling.subheading.color,
                fontWeight: styling.subheading.weight,
                flexGrow: 1,
                paddingRight: '8pt',
                margin: 0
              }}>
                {exp.role}
                <span style={{ 
                  color: template.customization.primaryColor, 
                  fontWeight: 'normal',
                  fontSize: `${styling.font.size}pt`
                }}>
                  {exp.company && ` @ ${exp.company}`}
                </span>
                <span style={{ color: styling.font.color, fontWeight: 'normal' }}>
                  {exp.location && ` • ${exp.location}`}
                </span>
              </h3>
              <div style={{ 
                fontSize: `${styling.font.size - 1}pt`, 
                color: '#666', 
                whiteSpace: 'nowrap',
                backgroundColor: `${template.customization.primaryColor}10`,
                padding: '2pt 6pt',
                borderRadius: '3pt'
              }}>
                {exp.startDate}{exp.endDate && ` - ${exp.endDate}`}
              </div>
            </div>
            {exp.highlights.some(h => h) && (
              <ul style={{ 
                marginTop: `${layout.spacing.paragraphSpacing}pt`, 
                marginLeft: '12pt',
                paddingLeft: 0,
                listStyleType: 'none'
              }}>
                {exp.highlights.filter(h => h).map((highlight, i) => (
                  <li key={i} style={{ 
                    marginBottom: `${layout.spacing.paragraphSpacing}pt`,
                    position: 'relative',
                    paddingLeft: '12pt'
                  }}>
                    <span style={{ 
                      position: 'absolute', 
                      left: 0, 
                      color: template.customization.primaryColor,
                      fontWeight: 'bold'
                    }}>▸</span>
                    {highlight}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    ));
  };

  const renderEducation = () => {
    if (!education.length || !education.some(e => e.university)) return null;

    return renderSection('Education', (
      <div>
        {education.map(edu => edu.university && (
          <div key={edu.id} style={{ marginBottom: `${layout.spacing.itemSpacing}pt` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
              <h3 style={{
                fontFamily: styling.subheading.family,
                fontSize: `${styling.subheading.size}pt`,
                color: styling.subheading.color,
                fontWeight: styling.subheading.weight,
                flexGrow: 1,
                paddingRight: '8pt',
                margin: 0
              }}>
                {edu.university}
                <span style={{ color: styling.font.color, fontWeight: 'normal' }}>
                  {edu.degree && `, ${edu.degree}`}
                </span>
              </h3>
              <div style={{ 
                fontSize: `${styling.font.size - 1}pt`, 
                color: '#666', 
                whiteSpace: 'nowrap'
              }}>
                {edu.startDate}{edu.endDate && ` - ${edu.endDate}`}
              </div>
            </div>
            {(edu.gpa || (edu.coursework && edu.coursework.some(c => c))) && (
              <ul style={{ 
                marginTop: `${layout.spacing.paragraphSpacing}pt`, 
                marginLeft: '12pt',
                paddingLeft: 0,
                listStyleType: 'none'
              }}>
                {edu.gpa && (
                  <li style={{ 
                    marginBottom: `${layout.spacing.paragraphSpacing / 2}pt`,
                    position: 'relative',
                    paddingLeft: '12pt'
                  }}>
                    <span style={{ 
                      position: 'absolute', 
                      left: 0, 
                      color: template.customization.primaryColor 
                    }}>•</span>
                    GPA: {edu.gpa}
                  </li>
                )}
                {edu.coursework && edu.coursework.some(c => c) && (
                  <li style={{ 
                    position: 'relative',
                    paddingLeft: '12pt'
                  }}>
                    <span style={{ 
                      position: 'absolute', 
                      left: 0, 
                      color: template.customization.primaryColor 
                    }}>•</span>
                    Coursework: {edu.coursework.filter(c => c).join(', ')}
                  </li>
                )}
              </ul>
            )}
          </div>
        ))}
      </div>
    ));
  };

  const sections: { [key: string]: React.ReactNode } = {
    experience: renderExperience(),
    education: renderEducation(),
    // Add other sections as needed
  };

  return (
    <div className={`modern-template ${className}`} style={containerStyle}>
      {renderHeader()}
      
      {summary && renderSection('Professional Summary', (
        <p style={{ 
          whiteSpace: 'pre-wrap', 
          margin: 0,
          fontStyle: 'italic',
          paddingLeft: '8pt',
          borderLeft: `3pt solid ${template.customization.primaryColor}20`
        }}>
          {summary}
        </p>
      ))}

      {sectionOrder.map(key => sections[key] || null)}
    </div>
  );
};