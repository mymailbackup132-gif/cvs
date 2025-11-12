import React, { useState, useEffect } from 'react';
import { unifiedAIService } from '../services/enhancedAI';
import type { AIAnalysisResult, AISuggestion } from '../services/enhancedAI';
import type { ResumeData } from '../types';

interface AIAnalysisDashboardProps {
  resumeData: ResumeData;
  jobDescription?: string;
  onSuggestionApply?: (suggestion: AISuggestion) => void;
  className?: string;
}

interface ScoreCircleProps {
  score: number;
  label: string;
  size?: 'sm' | 'md' | 'lg';
}

const ScoreCircle: React.FC<ScoreCircleProps> = ({ score, label, size = 'md' }) => {
  const getColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSize = () => {
    switch (size) {
      case 'sm': return 'w-16 h-16 text-xs';
      case 'lg': return 'w-24 h-24 text-lg';
      default: return 'w-20 h-20 text-sm';
    }
  };

  return (
    <div className={`${getSize()} rounded-full border-4 ${getColor(score).replace('text-', 'border-')} flex flex-col items-center justify-center bg-white`}>
      <span className={`font-bold ${getColor(score)}`}>{score}</span>
      <span className="text-xs text-gray-600 text-center leading-tight">{label}</span>
    </div>
  );
};

const SuggestionCard: React.FC<{
  suggestion: AISuggestion;
  onApply?: (suggestion: AISuggestion) => void;
}> = ({ suggestion, onApply }) => {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-500 bg-red-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-blue-500 bg-blue-50';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high': return '🚀';
      case 'medium': return '📈';
      default: return '💡';
    }
  };

  return (
    <div className={`p-4 border rounded-lg ${getPriorityColor(suggestion.priority)}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center">
          <span className="mr-2">{getImpactIcon(suggestion.impact)}</span>
          <h4 className="font-medium text-gray-800">{suggestion.title}</h4>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 text-xs rounded ${
            suggestion.priority === 'high' ? 'bg-red-100 text-red-800' :
            suggestion.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-blue-100 text-blue-800'
          }`}>
            {suggestion.priority}
          </span>
          <span className="text-xs text-gray-500">
            {Math.round(suggestion.confidence * 100)}%
          </span>
        </div>
      </div>
      
      <p className="text-sm text-gray-700 mb-2">{suggestion.description}</p>
      <p className="text-xs text-gray-600 mb-3">{suggestion.reasoning}</p>
      
      {suggestion.suggestedContent && (
        <div className="mb-3 p-2 bg-white rounded border">
          <p className="text-xs text-gray-600 mb-1">Suggested improvement:</p>
          <p className="text-sm font-medium">{suggestion.suggestedContent}</p>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          Section: {suggestion.section}
        </span>
        
        {onApply && (
          <button
            onClick={() => onApply(suggestion)}
            className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Apply Suggestion
          </button>
        )}
      </div>
    </div>
  );
};

const AIAnalysisDashboard: React.FC<AIAnalysisDashboardProps> = ({
  resumeData,
  jobDescription,
  onSuggestionApply,
  className = ''
}) => {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'suggestions' | 'keywords' | 'sections'>('overview');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    analyzeResume();
  }, [resumeData, jobDescription]);

  const analyzeResume = async () => {
    setIsAnalyzing(true);
    setError(null);
    
    try {
      const result = await unifiedAIService.analyzeResume(resumeData, jobDescription);
      setAnalysis(result);
    } catch (err) {
      setError('Failed to analyze resume. Please try again.');
      console.error('Resume analysis failed:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const renderOverview = () => {
    if (!analysis) return null;

    return (
      <div className="space-y-6">
        {/* Score Overview */}
        <div className="flex justify-center space-x-8">
          <ScoreCircle score={analysis.overallScore} label="Overall" size="lg" />
          <ScoreCircle score={analysis.atsScore} label="ATS" />
          <ScoreCircle score={analysis.readabilityScore} label="Readability" />
          <ScoreCircle score={analysis.completenessScore} label="Complete" />
          <ScoreCircle score={analysis.impactScore} label="Impact" />
        </div>

        {/* Strengths and Improvements */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-medium text-green-800 mb-3 flex items-center">
              ✅ Strengths
            </h3>
            <ul className="space-y-2">
              {analysis.strengths.slice(0, 5).map((strength, index) => (
                <li key={index} className="text-sm text-green-700">
                  • {strength}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-orange-50 p-4 rounded-lg">
            <h3 className="font-medium text-orange-800 mb-3 flex items-center">
              🎯 Areas for Improvement
            </h3>
            <ul className="space-y-2">
              {analysis.improvements.slice(0, 5).map((improvement, index) => (
                <li key={index} className="text-sm text-orange-700">
                  • {improvement}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-medium text-gray-800 mb-3">Quick Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {analysis.suggestions.length}
              </div>
              <div className="text-xs text-gray-600">Suggestions</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {analysis.keywordAnalysis.presentKeywords.length}
              </div>
              <div className="text-xs text-gray-600">Keywords</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {analysis.keywordAnalysis.actionWords.length}
              </div>
              <div className="text-xs text-gray-600">Action Words</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {analysis.suggestions.filter(s => s.priority === 'high').length}
              </div>
              <div className="text-xs text-gray-600">High Priority</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSuggestions = () => {
    if (!analysis) return null;

    const highPriority = analysis.suggestions.filter(s => s.priority === 'high');
    const mediumPriority = analysis.suggestions.filter(s => s.priority === 'medium');
    const lowPriority = analysis.suggestions.filter(s => s.priority === 'low');

    return (
      <div className="space-y-6">
        {highPriority.length > 0 && (
          <div>
            <h3 className="font-medium text-red-800 mb-3">🔥 High Priority ({highPriority.length})</h3>
            <div className="space-y-3">
              {highPriority.map(suggestion => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onApply={onSuggestionApply}
                />
              ))}
            </div>
          </div>
        )}

        {mediumPriority.length > 0 && (
          <div>
            <h3 className="font-medium text-yellow-800 mb-3">⚡ Medium Priority ({mediumPriority.length})</h3>
            <div className="space-y-3">
              {mediumPriority.slice(0, 5).map(suggestion => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onApply={onSuggestionApply}
                />
              ))}
            </div>
          </div>
        )}

        {lowPriority.length > 0 && (
          <div>
            <h3 className="font-medium text-blue-800 mb-3">💡 Low Priority ({lowPriority.length})</h3>
            <div className="space-y-3">
              {lowPriority.slice(0, 3).map(suggestion => (
                <SuggestionCard
                  key={suggestion.id}
                  suggestion={suggestion}
                  onApply={onSuggestionApply}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderKeywords = () => {
    if (!analysis) return null;

    const { keywordAnalysis } = analysis;

    return (
      <div className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-medium text-green-800 mb-3">
              ✅ Present Keywords ({keywordAnalysis.presentKeywords.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {keywordAnalysis.presentKeywords.slice(0, 20).map((keyword, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-medium text-blue-800 mb-3">
              🎯 Action Words ({keywordAnalysis.actionWords.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {keywordAnalysis.actionWords.slice(0, 15).map((word, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                >
                  {word}
                </span>
              ))}
            </div>
          </div>
        </div>

        {keywordAnalysis.recommendations.length > 0 && (
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h3 className="font-medium text-yellow-800 mb-3">💡 Keyword Recommendations</h3>
            <ul className="space-y-2">
              {keywordAnalysis.recommendations.map((rec, index) => (
                <li key={index} className="text-sm text-yellow-700">
                  • {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const renderSections = () => {
    if (!analysis) return null;

    const { sectionAnalysis } = analysis;
    const sections = Object.entries(sectionAnalysis);

    return (
      <div className="space-y-4">
        {sections.map(([sectionName, sectionData]) => {
          // Type guard to ensure sectionData has the expected structure
          if (!sectionData || typeof sectionData !== 'object') return null;
          
          const section = sectionData as {
            score: number;
            completeness: number;
            quality: number;
            atsOptimization: number;
            suggestions: string[];
          };

          return (
            <div key={sectionName} className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-800 capitalize">
                  {sectionName.replace(/([A-Z])/g, ' $1').trim()}
                </h3>
                <ScoreCircle score={section.score} label="Score" size="sm" />
              </div>

              <div className="grid grid-cols-3 gap-4 mb-3 text-center">
                <div>
                  <div className="text-lg font-semibold text-blue-600">
                    {section.completeness}
                  </div>
                  <div className="text-xs text-gray-600">Completeness</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-green-600">
                    {section.quality}
                  </div>
                  <div className="text-xs text-gray-600">Quality</div>
                </div>
                <div>
                  <div className="text-lg font-semibold text-purple-600">
                    {section.atsOptimization}
                  </div>
                  <div className="text-xs text-gray-600">ATS</div>
                </div>
              </div>

              {section.suggestions && section.suggestions.length > 0 && (
                <div className="mt-3">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Suggestions:</h4>
                  <ul className="space-y-1">
                    {section.suggestions.slice(0, 3).map((suggestion, index) => (
                      <li key={index} className="text-xs text-gray-600">
                        • {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  if (error) {
    return (
      <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-red-500 mr-2">⚠️</span>
            <span className="text-red-800">{error}</span>
          </div>
          <button
            onClick={analyzeResume}
            className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white border rounded-lg ${className}`}>
      {/* Header */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-800">
            🤖 AI Resume Analysis
          </h2>
          <button
            onClick={analyzeResume}
            disabled={isAnalyzing}
            className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {isAnalyzing ? 'Analyzing...' : 'Refresh Analysis'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b">
        <nav className="flex space-x-8 px-4">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'suggestions', label: 'Suggestions', icon: '💡' },
            { id: 'keywords', label: 'Keywords', icon: '🔍' },
            { id: 'sections', label: 'Sections', icon: '📋' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="mr-1">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-4">
        {isAnalyzing ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Analyzing your resume with AI...</p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'suggestions' && renderSuggestions()}
            {activeTab === 'keywords' && renderKeywords()}
            {activeTab === 'sections' && renderSections()}
          </>
        )}
      </div>
    </div>
  );
};

export default AIAnalysisDashboard;