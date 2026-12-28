import { env } from '../config/env.js';

const options = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/api/v1/auth'
};

export const setRefreshCookie = (res, token) =>
    res.cookie('refreshToken', token, { ...options, maxAge: env.COOKIE_EXPIRES_IN_DAYS * 24 * 60 * 60 * 1000 });

export const clearRefreshCookie = (res) => res.clearCookie('refreshToken', options);
