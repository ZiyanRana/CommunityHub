import api from './api.js';

export const searchPosts = async (query, page = 1) => {
    const response = await api.get('/search/posts', { params: { query, page } });
    return response.data;
};

export const searchPostsByTag = async (query, page = 1) => {
    const response = await api.get('/search/posts/tags', { params: { query, page } });
    return response.data;
};

export const searchPostsByLocation = async (query, page = 1) => {
    const response = await api.get('/search/posts/location', { params: { query, page } });
    return response.data;
};

export const searchAccounts = async (query, page = 1) => {
    const response = await api.get('/search/accounts', { params: { query, page } });
    return response.data;
};
