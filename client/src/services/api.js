import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor
api.interceptors.request.use(
    (config) => {
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        return response.data;
    },
    (error) => {
        const errorMessage = error.response?.data?.error?.message || error.message || 'An error occurred';
        return Promise.reject(new Error(errorMessage));
    }
);

// Quiz API methods
export const quizAPI = {
    create: (quizData) => api.post('/quizzes', quizData),
    getAll: (params = {}) => api.get('/quizzes', { params }),
    getById: (id) => api.get(`/quizzes/${id}`),
    update: (id, quizData) => api.put(`/quizzes/${id}`, quizData),
    delete: (id) => api.delete(`/quizzes/${id}`)
};

// Game API methods
export const gameAPI = {
    create: (quizId, hostSocketId) => api.post('/games/create', { quizId, hostSocketId }),
    getByPin: (pin) => api.get(`/games/${pin}`),
    getResults: (pin) => api.get(`/games/${pin}/results`)
};

export default api;
