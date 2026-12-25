import api from './api.js';

export const getComments = async (postId, page = 1) => {
    const response = await api.get(`/comments/${postId}`, { params: { page } });
    return response.data;
};

export const addComment = async (postId, comment) => {
    const response = await api.post(`/comments/${postId}`, { comment });
    return response.data;
};

export const editComment = async (postId, commentId, comment) => {
    const response = await api.patch(`/comments/${postId}/${commentId}`, { comment });
    return response.data;
};

export const deleteComment = async (postId, commentId) => {
    const response = await api.delete(`/comments/${postId}/${commentId}`);
    return response.data;
};
