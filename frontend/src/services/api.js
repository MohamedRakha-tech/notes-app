import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create a configured Axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Crucial for automatic cookie parsing (JWT stored in cookie)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor to handle errors globally (e.g., auto-logout on 401)
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong';
    const status = error.response?.status;
    
    // Custom error structure for frontend components
    const apiError = {
      message,
      status,
      success: false,
    };
    
    return Promise.reject(apiError);
  }
);

// Auth Services
export const authService = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
  getMe: () => apiClient.get('/auth/me'),
  uploadAvatar: (formData) => apiClient.post('/auth/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
};

// Notes Services
export const notesService = {
  getNotes: (params) => {
    // Clean up empty params
    const cleanParams = {};
    Object.entries(params || {}).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        cleanParams[key] = val;
      }
    });
    return apiClient.get('/notes', { params: cleanParams });
  },
  getNote: (id) => apiClient.get(`/notes/${id}`),
  getNoteStats: () => apiClient.get('/notes/stats'),
  createNote: (data) => apiClient.post('/notes', data),
  updateNote: (id, data) => apiClient.patch(`/notes/${id}`, data),
  deleteNote: (id) => apiClient.delete(`/notes/${id}`),
};

export default apiClient;
