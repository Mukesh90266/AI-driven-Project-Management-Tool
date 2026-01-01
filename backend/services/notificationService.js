const Notification = require('../models/Notification');

class NotificationService {
  async createNotification(data) {
    try {
      const notification = new Notification(data);
      await notification.save();
      return notification;
    } catch (error) {
      console.error('Create notification error:', error);
      throw new Error('Failed to create notification');
    }
  }

  async notifyTaskAssigned(task, assignedUsers, assignedBy) {
    const notifications = [];
    
    for (const userId of assignedUsers) {
      if (userId.toString() !== assignedBy.toString()) {
        const notification = await this.createNotification({
          recipient: userId,
          sender: assignedBy,
          type: 'task_assigned',
          title: 'New Task Assigned',
          message: `You have been assigned to task: ${task.title}`,
          relatedTask: task._id,
          relatedProject: task.project,
          priority: task.priority,
          actionUrl: `/tasks/${task._id}`
        });
        notifications.push(notification);
      }
    }
    
    return notifications;
  }

  async notifyTaskUpdated(task, updatedBy, changes) {
    const notifications = [];
    const recipients = [...task.assignedTo];
    
    // Add task creator if not already in assignedTo
    if (!recipients.includes(task.createdBy)) {
      recipients.push(task.createdBy);
    }
    
    for (const userId of recipients) {
      if (userId.toString() !== updatedBy.toString()) {
        const changesList = Object.keys(changes).join(', ');
        const notification = await this.createNotification({
          recipient: userId,
          sender: updatedBy,
          type: 'task_updated',
          title: 'Task Updated',
          message: `Task "${task.title}" has been updated. Changes: ${changesList}`,
          relatedTask: task._id,
          relatedProject: task.project,
          priority: 'medium',
          actionUrl: `/tasks/${task._id}`,
          metadata: { changes }
        });
        notifications.push(notification);
      }
    }
    
    return notifications;
  }

  async notifyDeadlineChanged(task, newDeadline, changedBy) {
    const notifications = [];
    const recipients = [...task.assignedTo];
    
    if (!recipients.includes(task.createdBy)) {
      recipients.push(task.createdBy);
    }
    
    for (const userId of recipients) {
      if (userId.toString() !== changedBy.toString()) {
        const notification = await this.createNotification({
          recipient: userId,
          sender: changedBy,
          type: 'deadline_changed',
          title: 'Deadline Changed',
          message: `Deadline for task "${task.title}" has been changed to ${new Date(newDeadline).toLocaleDateString()}`,
          relatedTask: task._id,
          relatedProject: task.project,
          priority: 'high',
          actionUrl: `/tasks/${task._id}`,
          metadata: { newDeadline, oldDeadline: task.deadline }
        });
        notifications.push(notification);
      }
    }
    
    return notifications;
  }

  async notifyAISuggestionApplied(task, suggestionType, appliedBy) {
    const notifications = [];
    const recipients = [...task.assignedTo];
    
    if (!recipients.includes(task.createdBy)) {
      recipients.push(task.createdBy);
    }
    
    for (const userId of recipients) {
      if (userId.toString() !== appliedBy.toString()) {
        const notification = await this.createNotification({
          recipient: userId,
          sender: appliedBy,
          type: 'ai_suggestion_applied',
          title: 'AI Suggestion Applied',
          message: `An AI suggestion for ${suggestionType} has been applied to task "${task.title}"`,
          relatedTask: task._id,
          relatedProject: task.project,
          priority: 'medium',
          actionUrl: `/tasks/${task._id}`,
          metadata: { suggestionType }
        });
        notifications.push(notification);
      }
    }
    
    return notifications;
  }

  async notifyTaskCompleted(task, completedBy) {
    const notifications = [];
    const recipients = [task.createdBy];
    
    // Notify project stakeholders
    if (task.project) {
      // Add project owner and team members
      // This would require populating project data
    }
    
    for (const userId of recipients) {
      if (userId.toString() !== completedBy.toString()) {
        const notification = await this.createNotification({
          recipient: userId,
          sender: completedBy,
          type: 'task_completed',
          title: 'Task Completed',
          message: `Task "${task.title}" has been completed`,
          relatedTask: task._id,
          relatedProject: task.project,
          priority: 'medium',
          actionUrl: `/tasks/${task._id}`
        });
        notifications.push(notification);
      }
    }
    
    return notifications;
  }

  async getUserNotifications(userId, options = {}) {
    const {
      page = 1,
      limit = 20,
      unreadOnly = false,
      type = null
    } = options;
    
    const query = { recipient: userId };
    
    if (unreadOnly) {
      query.isRead = false;
    }
    
    if (type) {
      query.type = type;
    }
    
    const notifications = await Notification.find(query)
      .populate('sender', 'name avatar')
      .populate('relatedTask', 'title status')
      .populate('relatedProject', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Notification.countDocuments(query);
    
    return {
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({
      _id: notificationId,
      recipient: userId
    });
    
    if (!notification) {
      throw new Error('Notification not found');
    }
    
    return await notification.markAsRead();
  }

  async markAllAsRead(userId) {
    return await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  }

  async getUnreadCount(userId) {
    return await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });
  }

  async deleteNotification(notificationId, userId) {
    return await Notification.findOneAndDelete({
      _id: notificationId,
      recipient: userId
    });
  }
}

module.exports = new NotificationService();