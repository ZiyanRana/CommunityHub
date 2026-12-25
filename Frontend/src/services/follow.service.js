import api from './api.js';

export const followUser = async (id) => {
    const response = await api.post(`/follow/${id}`);
    return response.data;
};

export const unfollowUser = async (id) => {
    const response = await api.delete(`/follow/${id}`);
    return response.data;
};

export const acceptFollowRequest = async (id) => {
    const response = await api.patch(`/follow/accept/${id}`);
    return response.data;
};

export const declineFollowRequest = async (id) => {
    const response = await api.delete(`/follow/decline/${id}`);
    return response.data;
};

export const getFollowers = async (id, page = 1) => {
    const response = await api.get(`/follow/followers/${id}`, { params: { page } });
    return response.data;
};

export const getFollowing = async (id, page = 1) => {
    const response = await api.get(`/follow/following/${id}`, { params: { page } });
    return response.data;
};

export const getFollowRequests = async (page = 1) => {
    const response = await api.get('/follow/requests', { params: { page } });
    return response.data;
};
