import React, { useState, useEffect, useCallback } from 'react';
import { unifiedAIService } from '../services/enhancedAI';
import type { WritingSuggestion, RealTimeAnalysis } from '../services/enhancedAI';

interface AIEnhancedInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  context: 'summary' | 'bullet_point' | 'description';
  fieldId: string;
  targetRole?: string;
  multiline?: boolean;
  className?: string;
  showAIFeedback?: boolean;
}

interface SuggestionTooltipProps {
  suggestion: WritingSuggestion;
  onAccept: () => void;
  onDismiss: () => void;
}

const SuggestionTooltip: React.FC<SuggestionTooltipProps> = ({ 
  suggestion, 
  onAccept, 
  onDismiss 
}) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'border-red-500 bg-red-50';
      case 'warning': return 'border-yellow-500 bg-yellow-50';
      default: return 'border-blue-500 bg-blue-50';
    }
  };

  return (
    <div className={`absolute z-10 p-3 border rounded-lg shadow-lg max-w-sm ${getSeverityColor(suggestion.severity)}`}>
      <div className="flex items-start justify-between mb-2">
        <span className="text-sm font-medium text-gray-800">
          {suggestion.message}
        </span>
        <button
          onClick={onDismiss}
          className="ml-2 text-gray-400 hover:text-gray-600"
        >
          ×
        </button>
      </div>
      
      <p className="text-xs text-gray-600 mb-2">
        {suggestion.suggestion}
      </p>
      
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500">
          Confidence: {Math.round(suggestion.confidence * 100)}%
        </span>
        
        {suggestion.autoFix && (
          <button
            onClick={onAccept}
            className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Apply Fix
          </button>
        )}
      </div>
    </div>
  );
};

const AIEnhancedInput: React.FC<AIEnhancedInputProps> = ({
  value,
  onChange,
  placeholder,
  context,
  fieldId,
  targetRole,
  multiline = false,
  className = '',
  showAIFeedback = true
}) => {
  const [analysis, setAnalysis] = useState<RealTimeAnalysis | null>(null);
  const [activeSuggestion, setActiveSuggestion] = useState<WritingSuggestion | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showMetrics, setShowMetrics] = useState(false);

  // Debounced AI analysis
  const analyzeText = useCallback(async (text: string) => {
    if (!text.trim() || !showAIFeedback) return;
    
    setIsAnalyzing(true);
    try {
      const result = await unifiedAIService.provideRealTimeFeedback(
        text,
        context,
        fieldId,
        targetRole
      );
      setAnalysis(result);
    } catch (error) {
      console.error('AI analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [context, fieldId, targetRole, showAIFeedback]);

  useEffect(() => {
    analyzeText(value);
  }, [value, analyzeText]);

  const handleSuggestionAccept = (suggestion: WritingSuggestion) => {
    if (suggestion.autoFix) {
      // Apply the suggestion automatically
      const newValue = value.substring(0, suggestion.position.start) +
                      suggestion.suggestion +
                      value.substring(suggestion.position.end);
      onChange(newValue);
    }
    setActiveSuggestion(null);
  };

  const handleSuggestionDismiss = () => {
    setActiveSuggestion(null);
  };

  const getInputClassName = () => {
    let baseClass = `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`;
    
    if (analysis?.suggestions.length) {
      const hasErrors = analysis.suggestions.some(s => s.severity === 'error');
      const hasWarnings = analysis.suggestions.some(s => s.severity === 'warning');
      
      if (hasErrors) {
        baseClass += ' border-red-300 focus:ring-red-500';
      } else if (hasWarnings) {
        baseClass += ' border-yellow-300 focus:ring-yellow-500';
      } else {
        baseClass += ' border-green-300 focus:ring-green-500';
      }
    } else {
      baseClass += ' border-gray-300';
    }
    
    return baseClass;
  };

  const renderMetrics = () => {
    if (!analysis?.metrics || !showMetrics) return null;

    const { metrics } = analysis;
    
    return (
      <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
        <div className="flex justify-between items-center mb-1">
          <span className="font-medium">AI Analysis</span>
          <button
            onClick={() => setShowMetrics(false)}
            className="text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-gray-600">Readability:</span>
            <span className={`ml-1 font-medium ${
              metrics.readabilityScore >= 80 ? 'text-green-600' :
              metrics.readabilityScore >= 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {metrics.readabilityScore}/100
            </span>
          </div>
          
          <div>
            <span className="text-gray-600">Impact:</span>
            <span className={`ml-1 font-medium ${
              metrics.impactScore >= 80 ? 'text-green-600' :
              metrics.impactScore >= 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {metrics.impactScore}/100
            </span>
          </div>
          
          <div>
            <span className="text-gray-600">ATS Score:</span>
            <span className={`ml-1 font-medium ${
              metrics.atsScore >= 80 ? 'text-green-600' :
              metrics.atsScore >= 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {metrics.atsScore}/100
            </span>
          </div>
          
          <div>
            <span className="text-gray-600">Action Verbs:</span>
            <span className="ml-1 font-medium text-blue-600">
              {metrics.actionVerbCount}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderSuggestions = () => {
    if (!analysis?.suggestions.length) return null;

    return (
      <div className="mt-2">
        {analysis.suggestions.slice(0, 3).map((suggestion, index) => (
          <div
            key={suggestion.id}
            className={`flex items-center justify-between p-2 mb-1 rounded text-xs cursor-pointer hover:bg-gray-50 ${
              suggestion.severity === 'error' ? 'border-l-2 border-red-500' :
              suggestion.severity === 'warning' ? 'border-l-2 border-yellow-500' :
              'border-l-2 border-blue-500'
            }`}
            onClick={() => setActiveSuggestion(suggestion)}
          >
            <div className="flex-1">
              <span className="font-medium">{suggestion.message}</span>
              <p className="text-gray-600 mt-1">{suggestion.reasoning}</p>
            </div>
            
            <div className="ml-2 flex items-center">
              <span className="text-gray-500 mr-2">
                {Math.round(suggestion.confidence * 100)}%
              </span>
              <button className="text-blue-600 hover:text-blue-800">
                →
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="relative">
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={getInputClassName()}
          rows={3}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={getInputClassName()}
        />
      )}

      {/* AI Status Indicator */}
      {showAIFeedback && (
        <div className="absolute right-2 top-2 flex items-center space-x-1">
          {isAnalyzing && (
            <div className="w-3 h-3 border border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          )}
          
          {analysis?.metrics && !showMetrics && (
            <button
              onClick={() => setShowMetrics(true)}
              className="w-5 h-5 bg-blue-100 text-blue-600 rounded-full text-xs font-bold hover:bg-blue-200"
              title="Show AI Analysis"
            >
              AI
            </button>
          )}
          
          {analysis?.suggestions.length ? (
            <div className={`w-2 h-2 rounded-full ${
              analysis.suggestions.some(s => s.severity === 'error') ? 'bg-red-500' :
              analysis.suggestions.some(s => s.severity === 'warning') ? 'bg-yellow-500' :
              'bg-blue-500'
            }`} />
          ) : null}
        </div>
      )}

      {/* Metrics Display */}
      {renderMetrics()}

      {/* Suggestions List */}
      {showAIFeedback && renderSuggestions()}

      {/* Active Suggestion Tooltip */}
      {activeSuggestion && (
        <SuggestionTooltip
          suggestion={activeSuggestion}
          onAccept={() => handleSuggestionAccept(activeSuggestion)}
          onDismiss={handleSuggestionDismiss}
        />
      )}
    </div>
  );
};

export default AIEnhancedInput;