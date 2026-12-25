import api from './api.js';

export const registerUser = async (formData) => {
    const response = await api.post('/auth/register', formData);
    return response.data;
};

export const loginUser = async (body) => {
    const response = await api.post('/auth/login', body);
    return response.data;
};

export const logoutUser = async () => {
    const response = await api.post('/auth/logout');
    return response.data;
};

export const logoutAllUsers = async () => {
    const response = await api.post('/auth/logout-all');
    return response.data;
};

export const forgotPassword = async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
};

export const resetPassword = async (email, otp, newPassword) => {
    const response = await api.post('/auth/reset-password', { email, otp, newPassword });
    return response.data;
};
