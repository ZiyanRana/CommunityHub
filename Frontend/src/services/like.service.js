import api from './api.js';

export const likePost = async (postId) => {
    const response = await api.post(`/likes/${postId}`);
    return response.data;
};

export const unlikePost = async (postId) => {
    const response = await api.delete(`/likes/${postId}`);
    return response.data;
};
