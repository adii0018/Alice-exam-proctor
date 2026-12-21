import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Quiz APIs
export const quizAPI = {
  getAll: () => api.get('/quizzes/'),
  getById: (id) => api.get(`/quizzes/${id}/`),
  getByCode: (code) => api.get(`/quizzes/by-code/${code}/`),
  create: (data) => api.post('/quizzes/', data),
  update: (id, data) => api.put(`/quizzes/${id}/update/`, data),
  delete: (id) => api.delete(`/quizzes/${id}/delete/`),
  toggleActive: (id) => api.post(`/quizzes/${id}/toggle-active/`),
  submit: (id, data) => api.post(`/quizzes/${id}/submit/`, data)
}

// Flag APIs
export const flagAPI = {
  getAll: () => api.get('/flags/'),
  create: (data) => api.post('/flags/create/', data),
  update: (id, data) => api.put(`/flags/${id}/update/`, data),
  getByQuizStudents: (quizId) => api.get(`/flags/quiz/${quizId}/students/`),
}

// Violation APIs
export const violationAPI = {
  getAll: (params) => api.get('/violations/', { params }),
  getByQuizStudents: (quizId) => api.get(`/violations/quiz/${quizId}/students/`),
}

// Student scoped dashboard
export const studentAPI = {
  dashboard: () => api.get('/student/dashboard/'),
}

// User/Profile APIs
export const userAPI = {
  getCurrentUser: () => api.get('/auth/me/'),
  updateProfile: (data) => api.put('/auth/profile/', data)
}

// Teacher stats APIs
export const teacherAPI = {
  dashboardStats: () => api.get('/teacher/dashboard-stats/'),
  quizResults: (quizId) => api.get(`/teacher/quizzes/${quizId}/results/`),
  allResults: () => api.get('/teacher/all-results/'),
}

// Super Admin APIs
export const adminAPI = {
  dashboardStats: () => api.get('/admin/dashboard-stats/'),
  getUsers: () => api.get('/admin/users/'),
  updateUser: (userId, data) => api.put(`/admin/users/${userId}/update/`, data),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}/delete/`),
  userAction: (userId, action) => api.post(`/admin/users/${userId}/${action}/`),
  getExams: () => api.get('/admin/exams/'),
  examAction: (examId, action) => api.post(`/admin/exams/${examId}/${action}/`),
  getViolations: () => api.get('/admin/violations/'),
  violationAction: (violationId, action) => api.post(`/admin/violations/${violationId}/${action}/`),
  getBlogs: () => api.get('/admin/blogs/'),
  createBlog: (data) => api.post('/admin/blogs/create/', data),
  updateBlog: (blogId, data) => api.put(`/admin/blogs/${blogId}/update/`, data),
  deleteBlog: (blogId) => api.delete(`/admin/blogs/${blogId}/delete/`),
}

// Public Blog APIs
export const blogAPI = {
  getAll: () => api.get('/blogs/'),
  getById: (blogId) => api.get(`/blogs/${blogId}/`),
}

export default api
