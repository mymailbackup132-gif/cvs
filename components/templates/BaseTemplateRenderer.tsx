import React from 'react';
import type { ResumeData } from '../../types';
import type { ResumeTemplate } from '../../types/template';

interface BaseTemplateRendererProps {
  resumeData: ResumeData;
  template: ResumeTemplate;
  className?: string;
}

export const BaseTemplateRenderer: React.FC<BaseTemplateRendererProps> = ({
  resumeData,
  template,
  className = ''
}) => {
  const { personalDetails, summary, education, experience, projects, customSections, skills, sectionOrder } = resumeData;
  const { styling, layout } = template;

  // Calculate styles based on template configuration
  const containerStyle: React.CSSProperties = {
    fontFamily: styling.font.family,
    fontSize: `${styling.font.size}pt`,
    color: styling.font.color,
    fontWeight: styling.font.weight,
    lineHeight: styling.lineHeight,
    padding: `${layout.margins.top}${layout.margins.unit} ${layout.margins.right}${layout.margins.unit} ${layout.margins.bottom}${layout.margins.unit} ${layout.margins.left}${layout.margins.unit}`,
  };

  const headerStyle: React.CSSProperties = {
    textAlign: layout.headerLayout === 'centered' ? 'center' : layout.headerLayout === 'left' ? 'left' : 'center',
    marginBottom: `${layout.spacing.sectionSpacing}pt`,
    paddingBottom: `${layout.spacing.itemSpacing}pt`,
  };

  const sectionStyle: React.CSSProperties = {
    marginBottom: `${layout.spacing.sectionSpacing}pt`,
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: styling.sectionTitle.family,
    fontSize: `${styling.sectionTitle.size}pt`,
    color: styling.sectionTitle.color,
    fontWeight: styling.sectionTitle.weight,
    marginBottom: `${layout.spacing.itemSpacing}pt`,
    paddingBottom: `${layout.spacing.paragraphSpacing}pt`,
  };

  const subheadingStyle: React.CSSProperties = {
    fontFamily: styling.subheading.family,
    fontSize: `${styling.subheading.size}pt`,
    color: styling.subheading.color,
    fontWeight: styling.subheading.weight,
  };

  const headingStyle: React.CSSProperties = {
    fontFamily: styling.heading.family,
    fontSize: `${styling.heading.size}pt`,
    color: styling.heading.color,
    fontWeight: styling.heading.weight,
    margin: 0,
  };

  // Render sections based on template configuration
  const renderHeader = () => (
    <div style={headerStyle}>
      <h1 style={headingStyle}>{personalDetails.name}</h1>
      <div style={{ marginTop: `${layout.spacing.paragraphSpacing}pt`, fontSize: `${styling.font.size - 1}pt` }}>
        {renderContactInfo()}
      </div>
    </div>
  );

  const renderContactInfo = () => {
    const contacts = [
      personalDetails.location,
      personalDetails.email,
      personalDetails.phone,
      personalDetails.website,
      personalDetails.linkedin,
      personalDetails.github
    ].filter(Boolean);

    if (layout.headerLayout === 'split') {
      const mid = Math.ceil(contacts.length / 2);
      return (
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>{contacts.slice(0, mid).join(' | ')}</div>
          <div>{contacts.slice(mid).join(' | ')}</div>
        </div>
      );
    }

    return <div>{contacts.join(' | ')}</div>;
  };

  const renderSection = (title: string, content: React.ReactNode) => (
    <section style={sectionStyle}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      {content}
    </section>
  );

  const renderExperience = () => {
    if (!experience.length || !experience.some(e => e.role)) return null;

    return renderSection('Experience', (
      <div>
        {experience.map(exp => exp.role && (
          <div key={exp.id} style={{ marginBottom: `${layout.spacing.itemSpacing}pt` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
              <h3 style={{ ...subheadingStyle, flexGrow: 1, paddingRight: '8pt' }}>
                {exp.role}
                <span style={{ color: styling.font.color, fontWeight: 'normal' }}>
                  {exp.company && `, ${exp.company}`}
                  {exp.location && ` -- ${exp.location}`}
                </span>
              </h3>
              <div style={{ fontSize: `${styling.font.size - 1}pt`, color: '#666', whiteSpace: 'nowrap' }}>
                {exp.startDate}{exp.endDate && ` - ${exp.endDate}`}
              </div>
            </div>
            {exp.highlights.some(h => h) && (
              <ul style={{ 
                marginTop: `${layout.spacing.paragraphSpacing}pt`, 
                marginLeft: '16pt',
                paddingLeft: 0,
                listStyleType: template.customization.bulletStyle === 'dash' ? 'none' : 'disc'
              }}>
                {exp.highlights.filter(h => h).map((highlight, i) => (
                  <li key={i} style={{ 
                    marginBottom: `${layout.spacing.paragraphSpacing / 2}pt`,
                    ...(template.customization.bulletStyle === 'dash' && { 
                      position: 'relative',
                      paddingLeft: '12pt'
                    })
                  }}>
                    {template.customization.bulletStyle === 'dash' && (
                      <span style={{ position: 'absolute', left: 0 }}>–</span>
                    )}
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

  return (
    <div className={`template-renderer ${className}`} style={containerStyle}>
      {renderHeader()}
      
      {summary && renderSection('Summary', (
        <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{summary}</p>
      ))}

      {sectionOrder.map(sectionKey => {
        switch (sectionKey) {
          case 'experience':
            return renderExperience();
          // Add other sections as needed
          default:
            return null;
        }
      })}
    </div>
  );
};