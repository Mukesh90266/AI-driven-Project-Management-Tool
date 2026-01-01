const notificationService = require('../services/notificationService');

const notificationController = {
  async getNotifications(req, res) {
    try {
      const userId = req.user.id;
      const { page = 1, limit = 20, unreadOnly = false, type } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        unreadOnly: unreadOnly === 'true',
        type
      };

      const result = await notificationService.getUserNotifications(userId, options);

      res.json(result);
    } catch (error) {
      console.error('Get notifications error:', error);
      res.status(500).json({ message: 'Server error while fetching notifications' });
    }
  },

  async markAsRead(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const notification = await notificationService.markAsRead(id, userId);

      res.json({
        message: 'Notification marked as read',
        notification
      });
    } catch (error) {
      console.error('Mark notification as read error:', error);
      if (error.message === 'Notification not found') {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: 'Server error while marking notification as read' });
    }
  },

  async markAllAsRead(req, res) {
    try {
      const userId = req.user.id;

      const result = await notificationService.markAllAsRead(userId);

      res.json({
        message: 'All notifications marked as read',
        modifiedCount: result.modifiedCount
      });
    } catch (error) {
      console.error('Mark all notifications as read error:', error);
      res.status(500).json({ message: 'Server error while marking all notifications as read' });
    }
  },

  async getUnreadCount(req, res) {
    try {
      const userId = req.user.id;

      const count = await notificationService.getUnreadCount(userId);

      res.json({ unreadCount: count });
    } catch (error) {
      console.error('Get unread count error:', error);
      res.status(500).json({ message: 'Server error while fetching unread count' });
    }
  },

  async deleteNotification(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const notification = await notificationService.deleteNotification(id, userId);

      if (!notification) {
        return res.status(404).json({ message: 'Notification not found' });
      }

      res.json({ message: 'Notification deleted successfully' });
    } catch (error) {
      console.error('Delete notification error:', error);
      res.status(500).json({ message: 'Server error while deleting notification' });
    }
  },

  async createNotification(req, res) {
    try {
      // This endpoint is typically used by admins to send system notifications
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const {
        recipients, // Array of user IDs
        type,
        title,
        message,
        priority = 'medium',
        relatedTask,
        relatedProject,
        actionUrl
      } = req.body;

      const notifications = [];

      for (const recipientId of recipients) {
        const notification = await notificationService.createNotification({
          recipient: recipientId,
          sender: req.user.id,
          type,
          title,
          message,
          priority,
          relatedTask,
          relatedProject,
          actionUrl
        });
        notifications.push(notification);
      }

      res.status(201).json({
        message: 'Notifications created successfully',
        notifications
      });
    } catch (error) {
      console.error('Create notification error:', error);
      res.status(500).json({ message: 'Server error while creating notification' });
    }
  },

  async getNotificationTypes(req, res) {
    try {
      const types = [
        { value: 'task_assigned', label: 'Task Assigned' },
        { value: 'task_updated', label: 'Task Updated' },
        { value: 'deadline_changed', label: 'Deadline Changed' },
        { value: 'ai_suggestion_applied', label: 'AI Suggestion Applied' },
        { value: 'task_completed', label: 'Task Completed' },
        { value: 'project_updated', label: 'Project Updated' },
        { value: 'mention', label: 'Mention' }
      ];

      res.json({ types });
    } catch (error) {
      console.error('Get notification types error:', error);
      res.status(500).json({ message: 'Server error while fetching notification types' });
    }
  }
};

module.exports = notificationController;