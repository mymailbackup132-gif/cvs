import type { ResumeData } from '../types';

declare global {
  interface Window {
    docx: any;
  }
}

interface WordStyleDefinition {
  id: string;
  name: string;
  basedOn?: string;
  next?: string;
  quickFormat?: boolean;
  run?: any;
  paragraph?: any;
}

interface TemplateStyleConfig {
  modern: WordStyleDefinition[];
  classic: WordStyleDefinition[];
  creative: WordStyleDefinition[];
}

interface DocxGenerationOptions {
  template?: 'modern' | 'classic' | 'creative';
  enableHyperlinks?: boolean;
  useNativeStyles?: boolean;
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const loadDocxLibrary = async (retries = 3, delay = 100): Promise<void> => {
    for (let i = 0; i < retries; i++) {
        if (window.docx) {
            return;
        }
        await wait(delay * Math.pow(2, i)); // Exponential backoff
    }

    if (window.docx) {
        return;
    }

    return Promise.reject(new Error(
        'The required library for .docx generation failed to load. Please check your network connection and disable any ad-blockers that might be interfering.'
    ));
};

const hexToRgb = (hex: string): string => hex.replace(/^#/, '');

// Create Word-native style definitions based on template
const createWordStyles = (data: ResumeData, template: 'modern' | 'classic' | 'creative' = 'modern'): WordStyleDefinition[] => {
    const baseStyles: WordStyleDefinition[] = [
        {
            id: 'resumeHeading',
            name: 'Resume Heading',
            basedOn: 'Normal',
            next: 'Normal',
            quickFormat: true,
            run: {
                font: ensureFontCompatibility(data.styling.heading.family),
                size: data.styling.heading.size * 2,
                color: hexToRgb(data.styling.heading.color),
                bold: data.styling.heading.weight === 'bold',
            },
            paragraph: {
                alignment: window.docx.AlignmentType.CENTER,
                spacing: { 
                    before: 0,
                    after: 240,
                    line: 240,
                    lineRule: 'auto'
                },
            },
        },
        {
            id: 'resumeSectionTitle',
            name: 'Resume Section Title',
            basedOn: 'Normal',
            next: 'resumeBody',
            quickFormat: true,
            run: {
                font: ensureFontCompatibility(data.styling.sectionTitle.family),
                size: data.styling.sectionTitle.size * 2,
                color: hexToRgb(data.styling.sectionTitle.color),
                bold: data.styling.sectionTitle.weight === 'bold',
                allCaps: template === 'classic',
            },
            paragraph: {
                spacing: { 
                    before: 320, 
                    after: 180,
                    line: 240,
                    lineRule: 'auto'
                },
                border: template !== 'creative' ? {
                    bottom: {
                        color: hexToRgb(data.styling.sectionTitle.color),
                        space: 1,
                        style: window.docx.BorderStyle.SINGLE,
                        size: template === 'modern' ? 12 : 6,
                    },
                } : undefined,
            },
        },
        {
            id: 'resumeSubheading',
            name: 'Resume Sub-heading',
            basedOn: 'Normal',
            next: 'resumeBody',
            quickFormat: true,
            run: {
                font: ensureFontCompatibility(data.styling.subheading.family),
                size: data.styling.subheading.size * 2,
                color: hexToRgb(data.styling.subheading.color),
                bold: data.styling.subheading.weight === 'bold',
            },
            paragraph: {
                spacing: { 
                    before: 120,
                    after: 80,
                    line: Math.round(240 * data.styling.lineHeight),
                    lineRule: 'auto'
                },
            },
        },
        {
            id: 'resumeBody',
            name: 'Resume Body',
            basedOn: 'Normal',
            next: 'resumeBody',
            quickFormat: true,
            run: {
                font: ensureFontCompatibility(data.styling.font.family),
                size: data.styling.font.size * 2,
                color: hexToRgb(data.styling.font.color),
                bold: data.styling.font.weight === 'bold',
            },
            paragraph: {
                spacing: {
                    before: 0,
                    after: 80,
                    line: Math.round(240 * data.styling.lineHeight),
                    lineRule: 'auto',
                }
            }
        },
        {
            id: 'resumeContact',
            name: 'Resume Contact',
            basedOn: 'resumeBody',
            next: 'resumeBody',
            quickFormat: true,
            run: {
                font: ensureFontCompatibility(data.styling.font.family),
                size: (data.styling.font.size - 1) * 2, // Slightly smaller for contact info
                color: hexToRgb(data.styling.font.color),
            },
            paragraph: {
                alignment: window.docx.AlignmentType.CENTER,
                spacing: { 
                    before: 0,
                    after: 320,
                    line: Math.round(240 * data.styling.lineHeight),
                    lineRule: 'auto'
                },
            },
        },
        {
            id: 'resumeBullet',
            name: 'Resume Bullet Point',
            basedOn: 'resumeBody',
            next: 'resumeBullet',
            quickFormat: true,
            paragraph: {
                spacing: { 
                    before: 0,
                    after: 80,
                    line: Math.round(240 * data.styling.lineHeight),
                    lineRule: 'auto'
                },
                indent: { 
                    left: window.docx.convertInchesToTwip(0.25), 
                    hanging: window.docx.convertInchesToTwip(0.18) 
                },
            },
        }
    ];

    // Template-specific style modifications
    if (template === 'creative') {
        // Creative template uses accent colors and different spacing
        baseStyles.forEach(style => {
            if (style.id === 'resumeSectionTitle') {
                style.run.color = hexToRgb('#2563eb'); // Blue accent
                style.paragraph.spacing.before = 240;
            }
            if (style.id === 'resumeSubheading') {
                style.run.color = hexToRgb('#1f2937'); // Dark gray
            }
        });
    } else if (template === 'classic') {
        // Classic template uses traditional formatting
        baseStyles.forEach(style => {
            if (style.id === 'resumeHeading') {
                style.run.underline = { type: 'single' };
            }
            if (style.id === 'resumeSectionTitle') {
                style.paragraph.spacing.before = 400;
            }
        });
    }

    return baseStyles;
};

// Create Word-native numbering for bullet points
const createBulletNumbering = (template: 'modern' | 'classic' | 'creative' = 'modern') => {
    const bulletChar = template === 'creative' ? '▸' : template === 'classic' ? '•' : '•';
    
    return {
        config: [
            {
                reference: "resume-bullets",
                levels: [
                    {
                        level: 0,
                        format: window.docx.LevelFormat.BULLET,
                        text: bulletChar,
                        alignment: window.docx.AlignmentType.LEFT,
                        style: {
                            paragraph: {
                                indent: { 
                                    left: window.docx.convertInchesToTwip(0.25), 
                                    hanging: window.docx.convertInchesToTwip(0.18) 
                                },
                                spacing: {
                                    after: 80,
                                    line: 240,
                                    lineRule: 'auto'
                                }
                            }
                        }
                    }
                ]
            }
        ]
    };
};

// Helper function to detect and create hyperlinks
const createHyperlinkTextRun = (text: string, enableHyperlinks: boolean = true): any[] => {
    if (!enableHyperlinks) {
        return [new window.docx.TextRun({ text })];
    }

    // URL regex pattern
    const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
    const parts = text.split(urlRegex);
    const textRuns: any[] = [];

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (part.match(urlRegex)) {
            // This is a URL
            const url = part.startsWith('http') ? part : `https://${part}`;
            textRuns.push(
                new window.docx.ExternalHyperlink({
                    children: [
                        new window.docx.TextRun({
                            text: part,
                            style: "Hyperlink",
                            color: "0563C1",
                            underline: {}
                        })
                    ],
                    link: url
                })
            );
        } else if (part) {
            // Regular text
            textRuns.push(new window.docx.TextRun({ text: part }));
        }
    }

    return textRuns.length > 0 ? textRuns : [new window.docx.TextRun({ text })];
};

// Helper function to create contact information with proper hyperlinks
const createContactTextRuns = (contactParts: string[], enableHyperlinks: boolean = true): any[] => {
    const textRuns: any[] = [];
    
    contactParts.forEach((part, index) => {
        if (index > 0) {
            textRuns.push(new window.docx.TextRun({ text: ' | ' }));
        }
        
        // Check if this is an email
        if (part.includes('@') && enableHyperlinks) {
            textRuns.push(
                new window.docx.ExternalHyperlink({
                    children: [
                        new window.docx.TextRun({
                            text: part,
                            style: "Hyperlink",
                            color: "0563C1",
                            underline: {}
                        })
                    ],
                    link: `mailto:${part}`
                })
            );
        } else if ((part.startsWith('http') || part.startsWith('www.')) && enableHyperlinks) {
            // This is a URL
            const url = part.startsWith('http') ? part : `https://${part}`;
            textRuns.push(
                new window.docx.ExternalHyperlink({
                    children: [
                        new window.docx.TextRun({
                            text: part,
                            style: "Hyperlink",
                            color: "0563C1",
                            underline: {}
                        })
                    ],
                    link: url
                })
            );
        } else {
            // Regular text
            textRuns.push(new window.docx.TextRun({ text: part }));
        }
    });
    
    return textRuns;
};

// Helper function to ensure font compatibility across Word versions
const ensureFontCompatibility = (fontFamily: string): string => {
    const safeFonts = {
        'Arial': 'Arial',
        'Helvetica': 'Arial', // Fallback to Arial
        'Times New Roman': 'Times New Roman',
        'Times': 'Times New Roman', // Fallback to Times New Roman
        'Calibri': 'Calibri',
        'Georgia': 'Georgia',
        'Verdana': 'Verdana',
        'Tahoma': 'Tahoma'
    };
    
    return safeFonts[fontFamily] || 'Calibri'; // Default to Calibri if font not found
};

// Helper function to create properly formatted tables for complex layouts
const createResumeTable = (leftContent: string, rightContent: string, enableHyperlinks: boolean = true): any => {
    const leftTextRuns = createHyperlinkTextRun(leftContent, enableHyperlinks);
    const rightTextRuns = createHyperlinkTextRun(rightContent, enableHyperlinks);
    
    return new window.docx.Table({
        rows: [
            new window.docx.TableRow({
                children: [
                    new window.docx.TableCell({
                        children: [new window.docx.Paragraph({
                            children: leftTextRuns,
                            style: 'resumeSubheading'
                        })],
                        borders: {
                            top: { style: window.docx.BorderStyle.NONE },
                            bottom: { style: window.docx.BorderStyle.NONE },
                            left: { style: window.docx.BorderStyle.NONE },
                            right: { style: window.docx.BorderStyle.NONE }
                        },
                        width: { size: 70, type: window.docx.WidthType.PERCENTAGE }
                    }),
                    new window.docx.TableCell({
                        children: [new window.docx.Paragraph({
                            children: rightTextRuns,
                            style: 'resumeBody',
                            alignment: window.docx.AlignmentType.RIGHT
                        })],
                        borders: {
                            top: { style: window.docx.BorderStyle.NONE },
                            bottom: { style: window.docx.BorderStyle.NONE },
                            left: { style: window.docx.BorderStyle.NONE },
                            right: { style: window.docx.BorderStyle.NONE }
                        },
                        width: { size: 30, type: window.docx.WidthType.PERCENTAGE }
                    })
                ]
            })
        ],
        width: { size: 100, type: window.docx.WidthType.PERCENTAGE }
    });
};

// Enhanced DOCX generation with Word-native styles and hyperlinks
export const generateEnhancedDocxBlob = async (data: ResumeData, options: DocxGenerationOptions = {}): Promise<Blob> => {
    await loadDocxLibrary();
    
    const {
        Document, Packer, Paragraph, TextRun, AlignmentType,
        convertInchesToTwip, BorderStyle, TabStopType, TabStopPosition,
        LevelFormat
    } = window.docx;

    const template = options.template || 'modern';
    const enableHyperlinks = options.enableHyperlinks !== false; // Default to true
    const wordStyles = createWordStyles(data, template);
    const bulletNumbering = createBulletNumbering(template);

    const doc = new Document({
        creator: "CVScriptly-AI",
        title: `${data.personalDetails.name}'s Resume`,
        description: `Professional resume generated by CVScriptly-AI using ${template} template`,
        styles: {
            paragraphStyles: wordStyles,
        },
        numbering: bulletNumbering
    });

    const children: InstanceType<typeof Paragraph>[] = [];

    // Personal Details
    children.push(new Paragraph({
        text: data.personalDetails.name,
        style: 'resumeHeading'
    }));
    
    const contactParts = [
        data.personalDetails.location,
        data.personalDetails.email,
        data.personalDetails.phone,
        data.personalDetails.website,
        data.personalDetails.linkedin,
        data.personalDetails.github
    ].filter(Boolean);
    
    if (contactParts.length > 0) {
        children.push(new Paragraph({
            children: createContactTextRuns(contactParts, enableHyperlinks),
            style: 'resumeContact'
        }));
    }

    // Summary
    if(data.summary) {
        children.push(new Paragraph({ text: 'Summary', style: 'resumeSectionTitle' }));
        children.push(new Paragraph({ text: data.summary, style: 'resumeBody' }));
    }

    const generateExperience = () => {
        const sectionChildren: InstanceType<typeof Paragraph>[] = [];
        if (data.experience.length > 0 && data.experience.some(e => e.role)) {
            sectionChildren.push(new Paragraph({ text: 'Experience', style: 'resumeSectionTitle' }));
            data.experience.forEach(exp => {
                if (!exp.role) return;
                
                const dateText = `${exp.startDate}${exp.endDate ? ` - ${exp.endDate}` : ''}`;
                
                sectionChildren.push(new Paragraph({
                    children: [
                        new TextRun({ 
                            text: exp.role,
                            bold: true,
                        }),
                        new TextRun({ 
                            text: exp.company ? `, ${exp.company}` : '',
                        }),
                        new TextRun({ 
                            text: exp.location ? ` -- ${exp.location}` : '',
                        }),
                        new TextRun({ 
                            text: `\t${dateText}`,
                        }),
                    ],
                    style: 'resumeSubheading',
                    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                }));
                
                if (exp.highlights && exp.highlights.filter(h => h).length > 0) {
                    exp.highlights.forEach(h => {
                        if (h) {
                            const textRuns = createHyperlinkTextRun(h, enableHyperlinks);
                            sectionChildren.push(new Paragraph({ 
                                children: textRuns,
                                numbering: { reference: 'resume-bullets', level: 0 }, 
                                style: 'resumeBullet'
                            }));
                        }
                    });
                }
                sectionChildren.push(new Paragraph({ style: 'resumeBody' }));
            });
        }
        return sectionChildren;
    }
    
    const generateEducation = () => {
        const sectionChildren: InstanceType<typeof Paragraph>[] = [];
        if (data.education.length > 0 && data.education.some(e => e.university)) {
            sectionChildren.push(new Paragraph({ text: 'Education', style: 'resumeSectionTitle' }));
            data.education.forEach(edu => {
                if (!edu.university) return;
                
                const dateText = `${edu.startDate}${edu.endDate ? ` - ${edu.endDate}` : ''}`;
                
                sectionChildren.push(new Paragraph({
                    children: [
                        new TextRun({ 
                            text: edu.university,
                            bold: true,
                        }),
                        new TextRun({ 
                            text: edu.degree ? `, ${edu.degree}` : '',
                        }),
                        new TextRun({ 
                            text: `\t${dateText}`,
                        }),
                    ],
                    style: 'resumeSubheading',
                    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                }));
                
                if (edu.gpa) {
                    sectionChildren.push(new Paragraph({ 
                        text: `GPA: ${edu.gpa}`, 
                        numbering: { reference: 'resume-bullets', level: 0 }, 
                        style: 'resumeBullet'
                    }));
                }
                
                if (edu.coursework && edu.coursework.length > 0 && edu.coursework.some(c=>c)) {
                    sectionChildren.push(new Paragraph({ 
                        text: `Coursework: ${edu.coursework.filter(c=>c).join(', ')}`, 
                        numbering: { reference: 'resume-bullets', level: 0 }, 
                        style: 'resumeBullet'
                    }));
                }
                
                sectionChildren.push(new Paragraph({ style: 'resumeBody' }));
            });
        }
        return sectionChildren;
    }

    const generateProjects = () => {
        const sectionChildren: InstanceType<typeof Paragraph>[] = [];
        if (data.projects.length > 0 && data.projects.some(p => p.name)) {
            sectionChildren.push(new Paragraph({ text: 'Projects', style: 'resumeSectionTitle' }));
            data.projects.forEach(proj => {
                if (!proj.name) return;
                
                const childrenArr: any[] = [new TextRun({ text: proj.name, bold: true })];
                if (proj.url && enableHyperlinks) {
                    childrenArr.push(new TextRun({ text: '\t' }));
                    childrenArr.push(
                        new window.docx.ExternalHyperlink({
                            children: [
                                new TextRun({
                                    text: proj.url,
                                    style: "Hyperlink",
                                    color: "0563C1",
                                    underline: {}
                                })
                            ],
                            link: proj.url.startsWith('http') ? proj.url : `https://${proj.url}`
                        })
                    );
                } else if (proj.url) {
                    childrenArr.push(new TextRun({ text: `\t${proj.url}` }));
                }
                
                sectionChildren.push(new Paragraph({
                    children: childrenArr,
                    style: 'resumeSubheading',
                    tabStops: [{ type: TabStopType.RIGHT, position: TabStopPosition.MAX }],
                }));
                
                if(proj.description) {
                    const textRuns = createHyperlinkTextRun(proj.description, enableHyperlinks);
                    sectionChildren.push(new Paragraph({ 
                        children: textRuns,
                        numbering: { reference: 'resume-bullets', level: 0 }, 
                        style: 'resumeBullet'
                    }));
                }
                
                if(proj.tools && proj.tools.length > 0 && proj.tools.some(t=>t)) {
                    sectionChildren.push(new Paragraph({ 
                        text: `Tools Used: ${proj.tools.filter(t=>t).join(', ')}`, 
                        numbering: { reference: 'resume-bullets', level: 0 }, 
                        style: 'resumeBullet'
                    }));
                }
                
                sectionChildren.push(new Paragraph({ style: 'resumeBody' }));
            });
        }
        return sectionChildren;
    }

    const generateCustomSections = () => {
        const sectionChildren: InstanceType<typeof Paragraph>[] = [];
        data.customSections.forEach(section => {
            if (section.title) {
                sectionChildren.push(new Paragraph({ text: section.title, style: 'resumeSectionTitle' }));
                section.content.forEach(item => {
                    if (item) {
                        const textRuns = createHyperlinkTextRun(item, enableHyperlinks);
                        sectionChildren.push(new Paragraph({ 
                            children: textRuns,
                            numbering: { reference: 'resume-bullets', level: 0 }, 
                            style: 'resumeBullet'
                        }));
                    }
                });
                sectionChildren.push(new Paragraph({ style: 'resumeBody' }));
            }
        });
        return sectionChildren;
    }
    
    const generateSkills = () => {
        const sectionChildren: InstanceType<typeof Paragraph>[] = [];
        if (data.skills.length > 0 && data.skills.some(s => s.skills.some(skill => skill))) {
            sectionChildren.push(new Paragraph({ text: 'Skills', style: 'resumeSectionTitle' }));
            data.skills.forEach(skillGroup => {
                if (skillGroup.skills.some(s => s)) {
                    sectionChildren.push(new Paragraph({
                        children: [
                            new TextRun({ text: skillGroup.category ? `${skillGroup.category}: ` : '', bold: true }),
                            new TextRun({ text: skillGroup.skills.filter(s=>s).join(', ') }),
                        ],
                        style: 'resumeBody'
                    }));
                }
            });
        }
        return sectionChildren;
    }

    const sectionGenerators: { [key: string]: () => InstanceType<typeof Paragraph>[] } = {
        experience: generateExperience,
        education: generateEducation,
        projects: generateProjects,
        customSections: generateCustomSections,
        skills: generateSkills,
    };
    
    data.sectionOrder.forEach(key => {
        if (sectionGenerators[key]) {
            children.push(...sectionGenerators[key]());
        }
    });

    doc.addSection({
        properties: {
            page: {
                margin: {
                    top: convertInchesToTwip(0.75),
                    right: convertInchesToTwip(0.75),
                    bottom: convertInchesToTwip(0.75),
                    left: convertInchesToTwip(0.75),
                },
            },
        },
        children
    });

    return Packer.toBlob(doc);
};

// Backward-compatible function that uses the enhanced version with default options
export const generateDocxBlob = async (data: ResumeData): Promise<Blob> => {
    return generateEnhancedDocxBlob(data, {
        template: 'modern',
        enableHyperlinks: true,
        useNativeStyles: true
    });
};
