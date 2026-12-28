import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Independent keys per purpose, derived from one secret
const derive = (purpose) => crypto.createHmac('sha256', env.JWT_SECRET).update(purpose).digest('hex');
const keys = { access: derive('access-token'), refresh: derive('refresh-token'), otp: derive('otp') };

export const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
export const hashOtp = (otp) => crypto.createHmac('sha256', keys.otp).update(otp).digest('hex');
export const generateOtp = () => crypto.randomInt(100000, 1000000).toString();

const sign = (type, payload, expiresIn) =>
    jwt.sign(payload, keys[type], { expiresIn, algorithm: 'HS256', jwtid: crypto.randomUUID() });

export const signAccessToken = (userId, sessionId) =>
    sign('access', { userId: String(userId), sessionId: String(sessionId) }, env.ACCESS_TOKEN_EXPIRES_IN);

export const signRefreshToken = (userId, sessionId) =>
    sign('refresh', { userId: String(userId), sessionId: String(sessionId) }, env.REFRESH_TOKEN_EXPIRES_IN);

export const verifyToken = (type, token) => jwt.verify(token, keys[type], { algorithms: ['HS256'] });
