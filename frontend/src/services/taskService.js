import api from './api';

export const taskService = {
  // Task CRUD
  getTasks: (params) => api.get('/tasks', { params }),
  getTaskById: (id) => api.get(`/tasks/${id}`),
  createTask: (taskData) => api.post('/tasks', taskData),
  updateTask: (id, taskData) => api.put(`/tasks/${id}`, taskData),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  
  // My tasks
  getMyTasks: (params) => api.get('/tasks/my-tasks', { params }),
  
  // Task assignment
  assignTask: (taskId, userIds) => api.put(`/tasks/${taskId}/assign`, { userIds }),
  
  // Task statistics
  getTaskStats: () => api.get('/tasks/stats'),
};