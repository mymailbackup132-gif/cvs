import React from 'react';
import type { ResumeData } from '../../types';
import type { ResumeTemplate } from '../../types/template';

interface ClassicTemplateProps {
  resumeData: ResumeData;
  template: ResumeTemplate;
  className?: string;
}

export const ClassicTemplate: React.FC<ClassicTemplateProps> = ({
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
    marginBottom: `${layout.spacing.sectionSpacing}pt`,
    paddingBottom: `${layout.spacing.itemSpacing}pt`,
    borderBottom: `2pt solid #000000`,
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontFamily: styling.sectionTitle.family,
    fontSize: `${styling.sectionTitle.size}pt`,
    color: styling.sectionTitle.color,
    fontWeight: styling.sectionTitle.weight,
    marginBottom: `${layout.spacing.itemSpacing}pt`,
    paddingBottom: `${layout.spacing.paragraphSpacing}pt`,
    borderBottom: `1pt solid #000000`,
    textTransform: 'uppercase',
    letterSpacing: '1pt',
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
        textTransform: 'uppercase',
        letterSpacing: '2pt',
      }}>
        {personalDetails.name}
      </h1>
      <div style={{ 
        fontSize: `${styling.font.size}pt`, 
        color: styling.font.color,
        textAlign: 'center'
      }}>
        <div style={{ marginBottom: '2pt' }}>
          {personalDetails.location && <span>{personalDetails.location}</span>}
        </div>
        <div style={{ marginBottom: '2pt' }}>
          {personalDetails.email && <span>{personalDetails.email}</span>}
          {personalDetails.phone && personalDetails.email && <span> • </span>}
          {personalDetails.phone && <span>{personalDetails.phone}</span>}
        </div>
        <div>
          {personalDetails.website && <span>{personalDetails.website}</span>}
          {personalDetails.linkedin && personalDetails.website && <span> • </span>}
          {personalDetails.linkedin && <span>{personalDetails.linkedin}</span>}
          {personalDetails.github && (personalDetails.website || personalDetails.linkedin) && <span> • </span>}
          {personalDetails.github && <span>{personalDetails.github}</span>}
        </div>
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

    return renderSection('Professional Experience', (
      <div>
        {experience.map(exp => exp.role && (
          <div key={exp.id} style={{ marginBottom: `${layout.spacing.itemSpacing + 2}pt` }}>
            <div style={{ marginBottom: `${layout.spacing.paragraphSpacing}pt` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
                <h3 style={{
                  fontFamily: styling.subheading.family,
                  fontSize: `${styling.subheading.size}pt`,
                  color: styling.subheading.color,
                  fontWeight: styling.subheading.weight,
                  flexGrow: 1,
                  paddingRight: '8pt',
                  margin: 0,
                  textDecoration: 'underline'
                }}>
                  {exp.role}
                </h3>
                <div style={{ 
                  fontSize: `${styling.font.size}pt`, 
                  color: styling.font.color, 
                  whiteSpace: 'nowrap',
                  fontStyle: 'italic'
                }}>
                  {exp.startDate}{exp.endDate && ` - ${exp.endDate}`}
                </div>
              </div>
              <div style={{ 
                fontSize: `${styling.font.size}pt`,
                color: styling.font.color,
                fontStyle: 'italic',
                marginTop: '2pt'
              }}>
                {exp.company && <span>{exp.company}</span>}
                {exp.location && exp.company && <span>, </span>}
                {exp.location && <span>{exp.location}</span>}
              </div>
            </div>
            {exp.highlights.some(h => h) && (
              <ul style={{ 
                marginTop: `${layout.spacing.paragraphSpacing}pt`, 
                marginLeft: '20pt',
                paddingLeft: 0,
                listStyleType: 'disc'
              }}>
                {exp.highlights.filter(h => h).map((highlight, i) => (
                  <li key={i} style={{ 
                    marginBottom: `${layout.spacing.paragraphSpacing}pt`,
                    textAlign: 'justify'
                  }}>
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
                margin: 0,
                textDecoration: 'underline'
              }}>
                {edu.university}
              </h3>
              <div style={{ 
                fontSize: `${styling.font.size}pt`, 
                color: styling.font.color, 
                whiteSpace: 'nowrap',
                fontStyle: 'italic'
              }}>
                {edu.startDate}{edu.endDate && ` - ${edu.endDate}`}
              </div>
            </div>
            {edu.degree && (
              <div style={{ 
                fontSize: `${styling.font.size}pt`,
                color: styling.font.color,
                fontStyle: 'italic',
                marginTop: '2pt'
              }}>
                {edu.degree}
              </div>
            )}
            {(edu.gpa || (edu.coursework && edu.coursework.some(c => c))) && (
              <ul style={{ 
                marginTop: `${layout.spacing.paragraphSpacing}pt`, 
                marginLeft: '20pt',
                paddingLeft: 0,
                listStyleType: 'disc'
              }}>
                {edu.gpa && (
                  <li style={{ marginBottom: `${layout.spacing.paragraphSpacing / 2}pt` }}>
                    GPA: {edu.gpa}
                  </li>
                )}
                {edu.coursework && edu.coursework.some(c => c) && (
                  <li>
                    Relevant Coursework: {edu.coursework.filter(c => c).join(', ')}
                  </li>
                )}
              </ul>
            )}
          </div>
        ))}
      </div>
    ));
  };

  const renderProjects = () => {
    if (!projects.length || !projects.some(p => p.name)) return null;

    return renderSection('Projects', (
      <div>
        {projects.map(proj => proj.name && (
          <div key={proj.id} style={{ marginBottom: `${layout.spacing.itemSpacing}pt` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap' }}>
              <h3 style={{
                fontFamily: styling.subheading.family,
                fontSize: `${styling.subheading.size}pt`,
                color: styling.subheading.color,
                fontWeight: styling.subheading.weight,
                flexGrow: 1,
                paddingRight: '8pt',
                margin: 0,
                textDecoration: 'underline'
              }}>
                {proj.name}
              </h3>
              {proj.url && (
                <div style={{ 
                  fontSize: `${styling.font.size - 1}pt`, 
                  color: styling.font.color, 
                  whiteSpace: 'nowrap',
                  fontStyle: 'italic'
                }}>
                  {proj.url}
                </div>
              )}
            </div>
            <ul style={{ 
              marginTop: `${layout.spacing.paragraphSpacing}pt`, 
              marginLeft: '20pt',
              paddingLeft: 0,
              listStyleType: 'disc'
            }}>
              {proj.description && (
                <li style={{ marginBottom: `${layout.spacing.paragraphSpacing}pt` }}>
                  {proj.description}
                </li>
              )}
              {proj.tools && proj.tools.some(t => t) && (
                <li>
                  Technologies Used: {proj.tools.filter(t => t).join(', ')}
                </li>
              )}
            </ul>
          </div>
        ))}
      </div>
    ));
  };

  const renderSkills = () => {
    if (!skills.length || !skills.some(s => s.skills.some(skill => skill))) return null;

    return renderSection('Technical Skills', (
      <div>
        {skills.map(skillGroup => skillGroup.skills.some(s => s) && (
          <p key={skillGroup.id} style={{ 
            marginBottom: `${layout.spacing.paragraphSpacing}pt`,
            textAlign: 'justify'
          }}>
            {skillGroup.category && (
              <span style={{ fontWeight: 'bold', textDecoration: 'underline' }}>
                {skillGroup.category}:
              </span>
            )}
            {skillGroup.category && ' '}
            {skillGroup.skills.filter(s => s).join(', ')}
          </p>
        ))}
      </div>
    ));
  };

  const sections: { [key: string]: React.ReactNode } = {
    experience: renderExperience(),
    education: renderEducation(),
    projects: renderProjects(),
    skills: renderSkills(),
  };

  return (
    <div className={`classic-template ${className}`} style={containerStyle}>
      {renderHeader()}
      
      {summary && renderSection('Professional Summary', (
        <p style={{ 
          whiteSpace: 'pre-wrap', 
          margin: 0,
          textAlign: 'justify',
          textIndent: '20pt'
        }}>
          {summary}
        </p>
      ))}

      {sectionOrder.map(key => sections[key] || null)}
    </div>
  );
};