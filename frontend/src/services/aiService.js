import api from './api';

export const aiService = {
  // AI Suggestions
  suggestAssignment: (taskId) => api.post('/ai/suggest-assignment', { taskId }),
  suggestDeadline: (taskId, projectId) => api.post('/ai/suggest-deadline', { taskId, projectId }),
  suggestPriority: (taskId, projectId) => api.post('/ai/suggest-priority', { taskId, projectId }),
  getAllSuggestions: (taskId) => api.get(`/ai/suggestions/${taskId}`),
  
  // Apply/Reject suggestions
  applySuggestion: (suggestionId, taskId) => api.post('/ai/apply-suggestion', { suggestionId, taskId }),
  rejectSuggestion: (suggestionId) => api.post('/ai/reject-suggestion', { suggestionId }),
  
  // Suggestion history and feedback
  getSuggestionHistory: (taskId, params) => api.get(`/ai/suggestions/${taskId}/history`, { params }),
  provideFeedback: (suggestionId, rating, comment) => api.post('/ai/feedback', { suggestionId, rating, comment }),
  
  // AI statistics
  getAIStats: () => api.get('/ai/stats'),

  // Enhanced AI features for task management
  suggestTaskBreakdown: (taskId) => api.post('/ai/suggest-task-breakdown', { taskId }),
  suggestTaskOptimization: (projectId) => api.post('/ai/suggest-optimization', { projectId }),
  suggestNewTasks: (projectContext, teamContext) => api.post('/ai/suggest-new-tasks', { projectContext, teamContext }),
  analyzeTaskRisks: (taskId, projectContext) => api.post('/ai/analyze-risks', { taskId, projectContext }),
  getSmartInsights: () => api.get('/ai/smart-insights'),
};