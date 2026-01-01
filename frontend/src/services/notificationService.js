import api from './api';

export const notificationService = {
  // Notification management
  getNotifications: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  
  // Notification types
  getNotificationTypes: () => api.get('/notifications/types'),
  
  // Create notification (admin only)
  createNotification: (notificationData) => api.post('/notifications', notificationData),
};