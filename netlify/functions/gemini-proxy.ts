import { GoogleGenAI, Type } from "@google/genai";
import type { Handler } from "@netlify/functions";

// --- START of copied types from ../../types.ts ---
interface PersonalDetails {
  name: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
  github: string;
}

interface Education {
  id: string;
  university: string;
  degree: string;
  startDate: string;
  endDate: string;
  gpa: string;
  coursework: string[];
}

interface Experience {
  id:string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  highlights: string[];
}

interface Project {
  id: string;
  name: string;
  url: string;
  description: string;
  tools: string[];
}

interface CustomSection {
  id: string;
  title: string;
  content: string[];
}

interface Skill {
  id: string;
  category: string;
  skills: string[];
}

interface FontStyle {
  family: string;
  size: number; // in points (pt)
  color: string; // hex code
  weight: 'normal' | 'bold';
}

interface StylingOptions {
  font: FontStyle; // Default/Body
  heading: FontStyle; // Name
  subheading: FontStyle; // Role, University name
  sectionTitle: FontStyle; // "Experience", "Education"
  lineHeight: number; // e.g., 1.15 for 115%
}

interface ResumeData {
  personalDetails: PersonalDetails;
  summary: string;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  customSections: CustomSection[];
  skills: Skill[];
  sectionOrder: string[];
  styling: StylingOptions;
}

interface AIFeedback {
    score: number;
    suggestions: string[];
    summary: string;
}
// --- END of copied types ---

const handler: Handler = async (event) => {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    const { GEMINI_API_KEY } = process.env;
    if (!GEMINI_API_KEY) {
        return { statusCode: 500, body: JSON.stringify({ error: 'Gemini API key is not configured on the server.' }) };
    }
    
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

    try {
        const { action, resumeData, jobDescription } = JSON.parse(event.body || '{}');

        if (!action || !resumeData) {
            return { statusCode: 400, body: JSON.stringify({ error: 'Missing action or resumeData in request body.' }) };
        }

        switch (action) {
            case 'generateSummary': {
                const prompt = `Based on the following resume data, write a compelling and professional summary of 2-3 sentences for the resume header. Highlight key skills and experiences.
    
                Experience: ${resumeData.experience.map((e: Experience) => `${e.role} at ${e.company}: ${e.highlights.join(', ')}`).join('; ')}
                Projects: ${resumeData.projects.map((p: Project) => `${p.name}: ${p.description}`).join('; ')}
                Skills: ${resumeData.skills.map((s: Skill) => `${s.category ? s.category + ': ' : ''}${s.skills.join(', ')}`).join('; ')}
                `;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });
                return {
                    statusCode: 200,
                    body: JSON.stringify({ summary: response.text.trim() }),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'enhancedAnalyzeResume': {
                const prompt = `Perform a comprehensive analysis of this resume data. Provide detailed scoring and actionable suggestions.

                Resume Data:
                ${JSON.stringify(resumeData, null, 2)}

                Job Description (if provided):
                ${jobDescription || 'N/A'}

                Analyze the resume across these dimensions:
                1. Overall effectiveness and professional presentation
                2. ATS (Applicant Tracking System) optimization
                3. Content readability and clarity
                4. Completeness of information
                5. Impact and achievement quantification

                For each section (summary, experience, skills, education, projects), provide:
                - Specific strengths and areas for improvement
                - Actionable suggestions with reasoning
                - Priority level (high/medium/low) for each suggestion

                Focus on:
                - Use of action verbs and quantified achievements
                - Industry-relevant keywords and terminology
                - Professional formatting and structure
                - ATS compatibility factors
                - Content gaps or opportunities for enhancement

                Provide specific, actionable recommendations that will improve the resume's effectiveness.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-pro',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                overallScore: { type: Type.NUMBER, description: 'Overall resume effectiveness score 0-100' },
                                atsScore: { type: Type.NUMBER, description: 'ATS optimization score 0-100' },
                                readabilityScore: { type: Type.NUMBER, description: 'Content readability score 0-100' },
                                completenessScore: { type: Type.NUMBER, description: 'Information completeness score 0-100' },
                                impactScore: { type: Type.NUMBER, description: 'Achievement impact score 0-100' },
                                suggestions: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            id: { type: Type.STRING },
                                            type: { type: Type.STRING, enum: ['bullet_point', 'skill', 'achievement', 'summary', 'keyword', 'format', 'content'] },
                                            section: { type: Type.STRING },
                                            priority: { type: Type.STRING, enum: ['high', 'medium', 'low'] },
                                            title: { type: Type.STRING },
                                            description: { type: Type.STRING },
                                            reasoning: { type: Type.STRING },
                                            confidence: { type: Type.NUMBER },
                                            impact: { type: Type.STRING, enum: ['high', 'medium', 'low'] }
                                        },
                                        required: ['id', 'type', 'section', 'priority', 'title', 'description', 'reasoning', 'confidence', 'impact']
                                    }
                                },
                                strengths: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                    description: 'Key strengths identified in the resume'
                                },
                                improvements: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                    description: 'Priority areas for improvement'
                                }
                            },
                            required: ['overallScore', 'atsScore', 'readabilityScore', 'completenessScore', 'impactScore', 'suggestions', 'strengths', 'improvements']
                        }
                    }
                });

                const jsonText = response.text.trim();
                return {
                    statusCode: 200,
                    body: jsonText,
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'analyzeResume': {
                const prompt = `Analyze the following resume data for ATS compatibility and overall effectiveness. If a job description is provided, tailor the analysis for that specific role.
    
                Resume Data:
                ${JSON.stringify(resumeData, null, 2)}

                Job Description (optional):
                ${jobDescription || 'N/A'}

                Provide the following in your response:
                1.  An "ATS Optimization Score" out of 100.
                2.  A list of "Suggestions" for improvement (e.g., action verbs, keywords, formatting).
                3.  A "Summary" of the analysis.
                `;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-pro',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                score: { type: Type.NUMBER, description: 'ATS optimization score from 0 to 100.' },
                                suggestions: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING },
                                    description: 'A list of specific suggestions for improvement.'
                                },
                                summary: { type: Type.STRING, description: 'A brief summary of the resume\'s strengths and weaknesses.' }
                            },
                            required: ['score', 'suggestions', 'summary']
                        }
                    }
                });

                const jsonText = response.text.trim();
                return {
                    statusCode: 200,
                    body: jsonText,
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'generateBulletPoints': {
                const { role, company, context, achievements } = JSON.parse(event.body || '{}');
                
                const prompt = `Generate 3-5 professional bullet points for a ${role} position at ${company}.
                
                Context: ${context || 'N/A'}
                Current achievements: ${achievements?.join(', ') || 'N/A'}
                
                Requirements:
                - Start with strong action verbs
                - Include quantifiable metrics where possible
                - Focus on impact and results
                - Use industry-appropriate terminology
                - Make them ATS-friendly
                
                Format as an array of strings.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                bulletPoints: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                }
                            },
                            required: ['bulletPoints']
                        }
                    }
                });

                return {
                    statusCode: 200,
                    body: response.text.trim(),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'improveBulletPoint': {
                const { text, context } = JSON.parse(event.body || '{}');
                
                const prompt = `Improve this bullet point to be more impactful and professional:
                
                Original: "${text}"
                Context: ${JSON.stringify(context)}
                
                Make it:
                - More action-oriented with strong verbs
                - Include quantifiable results if possible
                - More concise and impactful
                - ATS-optimized with relevant keywords
                
                Return the improved version with explanation of changes.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                improved: { type: Type.STRING },
                                changes: { type: Type.STRING },
                                reasoning: { type: Type.STRING }
                            },
                            required: ['improved', 'changes', 'reasoning']
                        }
                    }
                });

                return {
                    statusCode: 200,
                    body: response.text.trim(),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'generateProjectDescription': {
                const { projectName, technologies, context } = JSON.parse(event.body || '{}');
                
                const prompt = `Generate a professional project description for: ${projectName}
                
                Technologies used: ${technologies?.join(', ') || 'N/A'}
                Additional context: ${context || 'N/A'}
                
                Create a 2-3 sentence description that:
                - Explains what the project does
                - Highlights technical achievements
                - Shows impact or results
                - Uses professional language
                - Includes relevant keywords`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                });

                return {
                    statusCode: 200,
                    body: JSON.stringify({ description: response.text.trim() }),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'optimizeContent': {
                const { content, targetRole, style } = JSON.parse(event.body || '{}');
                
                const prompt = `Optimize this resume content for better impact:
                
                Content: "${content}"
                Target Role: ${targetRole || 'General'}
                Style: ${style || 'professional'}
                
                Improve for:
                - Stronger action verbs
                - Better quantification
                - Industry-relevant keywords
                - Clearer impact statements
                - ATS optimization
                
                Provide the optimized version with metrics on improvements.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                optimized: { type: Type.STRING },
                                improvements: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                },
                                metrics: {
                                    type: Type.OBJECT,
                                    properties: {
                                        impactScore: { type: Type.NUMBER },
                                        clarityScore: { type: Type.NUMBER },
                                        conciseness: { type: Type.NUMBER }
                                    }
                                }
                            },
                            required: ['optimized', 'improvements', 'metrics']
                        }
                    }
                });

                return {
                    statusCode: 200,
                    body: response.text.trim(),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'detectInconsistencies': {
                const prompt = `Analyze this resume data for inconsistencies and issues:
                
                ${JSON.stringify(resumeData, null, 2)}
                
                Look for:
                - Date format inconsistencies
                - Formatting inconsistencies
                - Content gaps or contradictions
                - Missing information
                - Style inconsistencies
                
                Provide specific issues found and suggestions for fixes.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                dateInconsistencies: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                },
                                formatInconsistencies: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                },
                                contentInconsistencies: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                },
                                suggestions: {
                                    type: Type.ARRAY,
                                    items: { type: Type.STRING }
                                }
                            },
                            required: ['dateInconsistencies', 'formatInconsistencies', 'contentInconsistencies', 'suggestions']
                        }
                    }
                });

                return {
                    statusCode: 200,
                    body: response.text.trim(),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            case 'analyzeWriting': {
                const { text, context, targetRole } = JSON.parse(event.body || '{}');
                
                const prompt = `Analyze this text for writing quality and provide real-time suggestions:
                
                Text: "${text}"
                Context: ${context} (summary, bullet_point, or description)
                Target Role: ${targetRole || 'General'}
                
                Provide analysis for:
                1. Grammar and style issues
                2. Impact and clarity improvements
                3. Industry-specific keyword opportunities
                4. Achievement quantification suggestions
                5. Action verb improvements
                
                Focus on actionable, specific suggestions that improve professional impact.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: prompt,
                    config: {
                        responseMimeType: 'application/json',
                        responseSchema: {
                            type: Type.OBJECT,
                            properties: {
                                suggestions: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            id: { type: Type.STRING },
                                            type: { type: Type.STRING },
                                            severity: { type: Type.STRING },
                                            message: { type: Type.STRING },
                                            suggestion: { type: Type.STRING },
                                            reasoning: { type: Type.STRING },
                                            confidence: { type: Type.NUMBER }
                                        }
                                    }
                                },
                                metrics: {
                                    type: Type.OBJECT,
                                    properties: {
                                        readabilityScore: { type: Type.NUMBER },
                                        impactScore: { type: Type.NUMBER }
                                    }
                                },
                                keywordRecommendations: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            keyword: { type: Type.STRING },
                                            relevance: { type: Type.NUMBER },
                                            suggestion: { type: Type.STRING }
                                        }
                                    }
                                },
                                achievementSuggestions: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            type: { type: Type.STRING },
                                            suggested: { type: Type.STRING },
                                            reasoning: { type: Type.STRING },
                                            impact: { type: Type.STRING }
                                        }
                                    }
                                }
                            }
                        }
                    }
                });

                return {
                    statusCode: 200,
                    body: response.text.trim(),
                    headers: { 'Content-Type': 'application/json' }
                };
            }

            default:
                return { statusCode: 400, body: JSON.stringify({ error: 'Invalid action specified.' }) };
        }

    } catch (error: any) {
        console.error("Error in Netlify function:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message || 'An internal server error occurred.' })
        };
    }
};

export { handler };