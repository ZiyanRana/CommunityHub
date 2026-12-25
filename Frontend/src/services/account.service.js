import api from './api.js';

export const getAccount = async (id) => {
    const response = await api.get(`/account/${id}`);
    return response.data;
};

export const updateAccount = async (formData) => {
    const response = await api.patch('/account/update', formData);
    return response.data;
};

export const deactivateAccount = async () => {
    const response = await api.post('/account/deactivate');
    return response.data;
};

export const deleteAccount = async () => {
    const response = await api.delete('/account/delete');
    return response.data;
};

export const toggleAccountPrivacy = async () => {
    const response = await api.patch('/account/privacy');
    return response.data;
};
