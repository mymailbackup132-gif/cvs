// Auto-completion Service
export { autoCompletionService } from './autoCompletionService';
export type { 
  AutoCompletionService, 
  LocationSuggestion 
} from './autoCompletionService';

// Gemini Service (existing)
export { default as geminiService } from './geminiService';

// Template Manager Service
export { templateManager } from './templateManager';
export type { 
  ResumeTemplate, 
  TemplateCustomization, 
  TemplateValidationResult,
  LayoutConfiguration,
  MarginSettings,
  SpacingSettings
} from '../types/template';

// Enhanced AI Services
export { 
  enhancedAIService,
  aiContentAssistant,
  aiWritingAssistant,
  unifiedAIService
} from './enhancedAI';
export type {
  AIAnalysisResult,
  AISuggestion,
  KeywordAnalysis,
  SectionAnalysis,
  ATSAnalysis,
  ContentSuggestion,
  OptimizedContent,
  ExperienceContext,
  InconsistencyReport,
  DateInconsistency,
  FormatInconsistency,
  ContentInconsistency,
  WritingSuggestion,
  KeywordRecommendation,
  AchievementSuggestion,
  WritingMetrics,
  RealTimeAnalysis
} from './enhancedAI';

// Error Handling Services
export { errorReportingService } from './errorReportingService';
export type {
  ErrorReport,
  ErrorContext,
  ErrorCategory,
  BrowserInfo,
  PerformanceMetrics
} from './errorReportingService';

export { libraryLoadingService } from './libraryLoadingService';
export type {
  LibraryConfig,
  LoadResult,
  LibraryStatus
} from './libraryLoadingService';

export { networkErrorHandler } from './networkErrorHandler';
export type {
  NetworkStatus,
  RetryConfig,
  NetworkErrorHandlerOptions
} from './networkErrorHandler';