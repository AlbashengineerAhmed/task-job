import axios from 'axios'

const BASE_URL = 'https://jsonplaceholder.typicode.com'

// Create axios instance with default config
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('userData')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Users API
export const usersAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (userData) => api.post('/users', userData),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
}

// Posts API
export const postsAPI = {
  getAll: () => api.get('/posts'),
  getById: (id) => api.get(`/posts/${id}`),
  getByUserId: (userId) => api.get(`/posts?userId=${userId}`),
  create: (postData) => api.post('/posts', postData),
  update: (id, postData) => api.put(`/posts/${id}`, postData),
  delete: (id) => api.delete(`/posts/${id}`),
}

// Comments API
export const commentsAPI = {
  getAll: () => api.get('/comments'),
  getByPostId: (postId) => api.get(`/comments?postId=${postId}`),
  create: (commentData) => api.post('/comments', commentData),
  update: (id, commentData) => api.put(`/comments/${id}`, commentData),
  delete: (id) => api.delete(`/comments/${id}`),
}

// Mock authentication API
export const authAPI = {
  login: async (credentials) => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Mock validation
    if (credentials.email === 'admin@dashboard.com' && credentials.password === 'admin123') {
      return {
        data: {
          user: {
            id: 1,
            name: 'Admin User',
            email: 'admin@dashboard.com',
            role: 'admin',
            avatar: 'https://ui-avatars.com/api/?name=Admin+User&background=3b82f6&color=fff'
          },
          token: 'mock-jwt-token-' + Date.now()
        }
      }
    } else {
      throw new Error('Invalid credentials')
    }
  },
  
  logout: async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    return { data: { message: 'Logged out successfully' } }
  },
  
  getProfile: async () => {
    const userData = localStorage.getItem('userData')
    if (userData) {
      return { data: JSON.parse(userData) }
    }
    throw new Error('No user data found')
  }
}

export default api