const express = require('express');
const aiController = require('../controllers/aiController');
const { auth } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

// AI suggestion routes
router.post('/suggest-assignment', [
  body('taskId').isMongoId().withMessage('Valid task ID is required'),
  handleValidationErrors
], aiController.suggestAssignment);

router.post('/suggest-deadline', [
  body('taskId').isMongoId().withMessage('Valid task ID is required'),
  body('projectId').optional().isMongoId().withMessage('Valid project ID is required'),
  handleValidationErrors
], aiController.suggestDeadline);

router.post('/suggest-priority', [
  body('taskId').isMongoId().withMessage('Valid task ID is required'),
  body('projectId').optional().isMongoId().withMessage('Valid project ID is required'),
  handleValidationErrors
], aiController.suggestPriority);

router.get('/suggestions/:taskId', aiController.getAllSuggestions);

// Apply/reject suggestions
router.post('/apply-suggestion', [
  body('suggestionId').isMongoId().withMessage('Valid suggestion ID is required'),
  body('taskId').isMongoId().withMessage('Valid task ID is required'),
  handleValidationErrors
], aiController.applySuggestion);

router.post('/reject-suggestion', [
  body('suggestionId').isMongoId().withMessage('Valid suggestion ID is required'),
  handleValidationErrors
], aiController.rejectSuggestion);

// Suggestion history and feedback
router.get('/suggestions/:taskId/history', aiController.getSuggestionHistory);
router.post('/feedback', [
  body('suggestionId').isMongoId().withMessage('Valid suggestion ID is required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment must not exceed 500 characters'),
  handleValidationErrors
], aiController.provideFeedback);

// AI statistics
router.get('/stats', aiController.getAIStats);

// Enhanced AI features for task management
router.post('/suggest-task-breakdown', [
  body('taskId').isMongoId().withMessage('Valid task ID is required'),
  handleValidationErrors
], aiController.suggestTaskBreakdown);

router.post('/suggest-optimization', [
  body('projectId').optional().isMongoId().withMessage('Valid project ID is required'),
  handleValidationErrors
], aiController.suggestTaskOptimization);

router.post('/suggest-new-tasks', [
  body('projectContext').isObject().withMessage('Project context is required'),
  body('teamContext').isObject().withMessage('Team context is required'),
  handleValidationErrors
], aiController.suggestNewTasks);

router.post('/analyze-risks', [
  body('taskId').isMongoId().withMessage('Valid task ID is required'),
  body('projectContext').optional().isObject().withMessage('Project context must be an object'),
  handleValidationErrors
], aiController.analyzeTaskRisks);

router.get('/smart-insights', aiController.getSmartInsights);

module.exports = router;