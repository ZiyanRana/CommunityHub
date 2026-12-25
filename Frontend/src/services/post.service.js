import api from './api.js';

export const getPosts = async (page = 1) => {
    const response = await api.get('/posts', { params: { page } });
    return response.data;
};

export const getPost = async (id) => {
    const response = await api.get(`/posts/${id}`);
    return response.data;
};

export const getUserPosts = async (userId, page = 1) => {
    const response = await api.get(`/posts/user/${userId}`, { params: { page } });
    return response.data;
};

export const createPost = async (formData) => {
    const response = await api.post('/posts', formData);
    return response.data;
};

export const editPost = async (id, body) => {
    const response = await api.patch(`/posts/${id}`, body);
    return response.data;
};

export const deletePost = async (id) => {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
};
