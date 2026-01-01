const express = require('express');
const notificationController = require('../controllers/notificationController');
const { auth, adminAuth } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Notification management
router.get('/', notificationController.getNotifications);
router.get('/unread-count', notificationController.getUnreadCount);
router.get('/types', notificationController.getNotificationTypes);
router.put('/:id/read', notificationController.markAsRead);
router.put('/mark-all-read', notificationController.markAllAsRead);
router.delete('/:id', notificationController.deleteNotification);

// Admin only - create system notifications
router.post('/', adminAuth, [
  body('recipients').isArray().withMessage('Recipients must be an array'),
  body('recipients.*').isMongoId().withMessage('Each recipient must be a valid user ID'),
  body('type').isIn([
    'task_assigned',
    'task_updated', 
    'deadline_changed',
    'ai_suggestion_applied',
    'task_completed',
    'project_updated',
    'mention'
  ]).withMessage('Invalid notification type'),
  body('title').isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
  body('message').isLength({ min: 1, max: 500 }).withMessage('Message must be between 1 and 500 characters'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  handleValidationErrors
], notificationController.createNotification);

module.exports = router;