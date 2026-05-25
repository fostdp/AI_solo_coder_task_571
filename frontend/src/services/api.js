import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const taskAPI = {
  getTasks: () => api.get('/tasks'),
  createTask: (data) => api.post('/tasks', data),
  updateTask: (id, data) => api.put(`/tasks/${id}`, data),
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  updateSubtask: (taskId, subtaskId, data) => 
    api.put(`/tasks/${taskId}/subtasks/${subtaskId}`, data),
};

export const assessmentAPI = {
  getQuestions: () => api.get('/assessment/questions'),
  submitAssessment: (data) => api.post('/assessment', data),
  getHistory: () => api.get('/assessment/history'),
  getStrategy: (type) => api.get(`/assessment/strategy/${type}`),
};

export const statsAPI = {
  getCompletionRate: (days = 30) => 
    api.get(`/stats/completion-rate?days=${days}`),
  getAssessmentHistory: () => api.get('/stats/assessment-history'),
  getSummary: () => api.get('/stats/summary'),
};

export default api;
