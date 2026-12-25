import axios from 'axios';
import { API_URL } from '../config/env.js';

const api = axios.create({
    baseURL: API_URL,
    withCredentials: true
});

// Add the access token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// If the access token has expired, get a new one using the refresh token cookie and retry the request
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isAuthRoute = originalRequest.url.includes('/auth/');

        if (error.response?.status === 401 && !originalRequest._retry && !isAuthRoute) {
            originalRequest._retry = true;

            try {
                const response = await axios.get(`${API_URL}/auth/refresh-token`, { withCredentials: true });
                const newToken = response.data.accessToken;

                localStorage.setItem('token', newToken);
                originalRequest.headers.Authorization = `Bearer ${newToken}`;

                return api(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
