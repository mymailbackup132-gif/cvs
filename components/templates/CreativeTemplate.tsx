import React from 'react';
import type { ResumeData } from '../../types';
import type { ResumeTemplate } from '../../types/template';

interface CreativeTemplateProps {
  resumeData: ResumeData;
  template: ResumeTemplate;
  className?: string;
}

export const CreativeTemplate: React.FC<CreativeTemplateProps> = ({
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
    textAlign: 'left',
    marginBottom: `${layout.spacing.sectionSpacing}pt`,
    paddingBottom: `${layout.spacing.itemSpacing}pt`,
    position: 'relative',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: styling.sectionTitle.family,
    fontSize: `${styling.sectionTitle.size}pt`,
    color: template.customization.primaryColor,
    fontWeight: styling.sectionTitle.weight,
    marginBottom: `${layout.spacing.itemSpacing}pt`,
    paddingBottom: `${layout.spacing.paragraphSpacing}pt`,
    position: 'relative',
    paddingLeft: '16pt',
  };

  const renderHeader = () => (
    <div style={headerStyle}>
      <div style={{ 
        position: 'absolute',
        left: 0,
        top: 0,
        width: '4pt',
        height: '100%',
        background: `linear-gradient(to bottom, ${template.customization.primaryColor}, ${template.customization.secondaryColor})`
      }} />
      <div style={{ paddingLeft: '16pt' }}>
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
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200pt, 1fr))',
          gap: '4pt'
        }}>
          <div>
            {personalDetails.location && <div>📍 {personalDetails.location}</div>}
            {personalDetails.email && <div>✉️ {personalDetails.email}</div>}
            {personalDetails.phone && <div>📞 {personalDetails.phone}</div>}
          </div>
          <div>
            {personalDetails.website && <div>🌐 {personalDetails.website}</div>}
            {personalDetails.linkedin && <div>💼 {personalDetails.linkedin}</div>}
            {personalDetails.github && <div>💻 {personalDetails.github}</div>}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSection = (title: string, content: React.ReactNode) => (
    <section style={{ marginBottom: `${layout.spacing.sectionSpacing}pt` }}>
      <h2 style={sectionTitleStyle}>
        <span style={{
          position: 'absolute',
          left: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          width: '8pt',
          height: '8pt',
          backgroundColor: template.customization.primaryColor,
          borderRadius: '50%'
        }} />
        {title}
      </h2>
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
            paddingLeft: '16pt',
            position: 'relative'
          }}>
            <div style={{
              position: 'absolute',
              left: 0,
              top: '6pt',
              width: '2pt',
              height: `${layout.spacing.itemSpacing + 20}pt`,
              backgroundColor: `${template.customization.primaryColor}30`
            }} />
            <div style={{
              position: 'absolute',
              left: '-2pt',
              top: '6pt',
              width: '6pt',
              height: '6pt',
              backgroundColor: template.customization.primaryColor,
              borderRadius: '50%'
            }} />
            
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
                  {exp.company && ` • ${exp.company}`}
                </span>
                <span style={{ color: styling.font.color, fontWeight: 'normal' }}>
                  {exp.location && ` • ${exp.location}`}
                </span>
              </h3>
              <div style={{ 
                fontSize: `${styling.font.size - 1}pt`, 
                color: '#666', 
                whiteSpace: 'nowrap',
                backgroundColor: `${template.customization.primaryColor}15`,
                padding: '2pt 8pt',
                borderRadius: '12pt',
                border: `1pt solid ${template.customization.primaryColor}30`
              }}>
                {exp.startDate}{exp.endDate && ` - ${exp.endDate}`}
              </div>
            </div>
            {exp.highlights.some(h => h) && (
              <ul style={{ 
                marginTop: `${layout.spacing.paragraphSpacing}pt`, 
                marginLeft: '0',
                paddingLeft: 0,
                listStyleType: 'none'
              }}>
                {exp.highlights.filter(h => h).map((highlight, i) => (
                  <li key={i} style={{ 
                    marginBottom: `${layout.spacing.paragraphSpacing}pt`,
                    position: 'relative',
                    paddingLeft: '16pt',
                    paddingTop: '2pt',
                    paddingBottom: '2pt'
                  }}>
                    <span style={{ 
                      position: 'absolute', 
                      left: 0,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      width: '0',
                      height: '0',
                      borderLeft: `6pt solid ${template.customization.primaryColor}`,
                      borderTop: '3pt solid transparent',
                      borderBottom: '3pt solid transparent'
                    }} />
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
          <div key={edu.id} style={{ 
            marginBottom: `${layout.spacing.itemSpacing}pt`,
            padding: '8pt',
            backgroundColor: `${template.customization.primaryColor}08`,
            borderLeft: `4pt solid ${template.customization.primaryColor}`,
            borderRadius: '0 4pt 4pt 0'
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
                {edu.university}
                <span style={{ color: styling.font.color, fontWeight: 'normal' }}>
                  {edu.degree && ` • ${edu.degree}`}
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
              <div style={{ marginTop: `${layout.spacing.paragraphSpacing}pt` }}>
                {edu.gpa && (
                  <div style={{ marginBottom: `${layout.spacing.paragraphSpacing / 2}pt` }}>
                    <span style={{ fontWeight: 'bold', color: template.customization.primaryColor }}>GPA:</span> {edu.gpa}
                  </div>
                )}
                {edu.coursework && edu.coursework.some(c => c) && (
                  <div>
                    <span style={{ fontWeight: 'bold', color: template.customization.primaryColor }}>Coursework:</span> {edu.coursework.filter(c => c).join(', ')}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    ));
  };

  const renderSkills = () => {
    if (!skills.length || !skills.some(s => s.skills.some(skill => skill))) return null;

    return renderSection('Skills', (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200pt, 1fr))', gap: '12pt' }}>
        {skills.map(skillGroup => skillGroup.skills.some(s => s) && (
          <div key={skillGroup.id} style={{
            padding: '8pt',
            backgroundColor: `${template.customization.primaryColor}08`,
            borderRadius: '6pt',
            border: `1pt solid ${template.customization.primaryColor}20`
          }}>
            {skillGroup.category && (
              <h4 style={{ 
                margin: '0 0 4pt 0',
                fontSize: `${styling.font.size}pt`,
                fontWeight: 'bold',
                color: template.customization.primaryColor
              }}>
                {skillGroup.category}
              </h4>
            )}
            <div style={{ fontSize: `${styling.font.size - 1}pt` }}>
              {skillGroup.skills.filter(s => s).join(' • ')}
            </div>
          </div>
        ))}
      </div>
    ));
  };

  const sections: { [key: string]: React.ReactNode } = {
    experience: renderExperience(),
    education: renderEducation(),
    skills: renderSkills(),
    // Add other sections as needed
  };

  return (
    <div className={`creative-template ${className}`} style={containerStyle}>
      {renderHeader()}
      
      {summary && renderSection('About', (
        <div style={{
          padding: '12pt',
          backgroundColor: `${template.customization.primaryColor}08`,
          borderRadius: '8pt',
          border: `1pt solid ${template.customization.primaryColor}20`,
          position: 'relative'
        }}>
          <div style={{
            position: 'absolute',
            top: '-6pt',
            left: '16pt',
            backgroundColor: '#ffffff',
            padding: '0 8pt',
            fontSize: `${styling.font.size - 1}pt`,
            color: template.customization.primaryColor,
            fontWeight: 'bold'
          }}>
            Professional Summary
          </div>
          <p style={{ 
            whiteSpace: 'pre-wrap', 
            margin: 0,
            fontStyle: 'italic'
          }}>
            {summary}
          </p>
        </div>
      ))}

      {sectionOrder.map(key => sections[key] || null)}
    </div>
  );
};