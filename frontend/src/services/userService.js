import api from './api';

export const userService = {
  // User management
  getAllUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deactivateUser: (id) => api.put(`/users/${id}/deactivate`),
  
  // Dashboard data
  getUserDashboard: () => api.get('/users/dashboard'),
  getTeamDashboard: () => api.get('/users/team-dashboard'),
  
  // Workload and performance
  updateWorkload: (id, workloadData) => api.put(`/users/${id}/workload`, workloadData),
  getUserPerformance: (id) => api.get(`/users/${id}/performance`),
};