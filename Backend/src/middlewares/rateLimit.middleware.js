import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { env } from '../config/env.js';

// In-memory store: use a shared store (e.g. rate-limit-redis) when running several instances
const limiter = (windowMinutes, limit, options = {}) =>
    rateLimit({
        windowMs: windowMinutes * 60 * 1000,
        limit,
        standardHeaders: 'draft-8',
        legacyHeaders: false,
        skip: () => env.isTest && !process.env.TEST_RATE_LIMIT,
        message: { success: false, message: 'Too many requests, please try again later' },
        ...options
    });

const accountKey = (req) => String(req.body?.email || req.body?.username || ipKeyGenerator(req.ip)).toLowerCase();

export const globalLimiter = limiter(15, 600);
export const refreshLimiter = limiter(15, 60);
// Limit by client and by targeted account, so rotating IPs does not help an attacker
export const authLimiters = [
    limiter(15, 30),
    limiter(15, 10, { keyGenerator: accountKey, skipSuccessfulRequests: true })
];
export const emailLimiters = [limiter(60, 20), limiter(60, 5, { keyGenerator: accountKey })];
