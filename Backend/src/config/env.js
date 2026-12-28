import { config } from 'dotenv';
import { z } from 'zod';

const mode = process.env.NODE_ENV || 'development';
config({ path: `.env.${mode}`, quiet: true });

const positive = z.coerce.number().int().positive();

const schema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: positive.default(3000),
    MONGODB_URI: z.string().min(1),
    JWT_SECRET: z.string().min(mode === 'production' ? 32 : 1, 'must be at least 32 characters in production'),
    ACCESS_TOKEN_EXPIRES_IN: z.string().trim().default('15m'),
    REFRESH_TOKEN_EXPIRES_IN: z.string().trim().default('7d'),
    COOKIE_EXPIRES_IN_DAYS: positive.default(7),
    OTP_EXPIRES_IN_MINUTES: positive.default(10),
    GOOGLE_EMAIL: z.string().min(1),
    GOOGLE_APP_PASSWORD: z.string().min(1),
    IMAGE_KIT_KEY: z.string().min(1),
    CORS_ORIGINS: z.string().default('http://localhost:5173'),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    LOG_LEVEL: z.string().default(mode === 'test' ? 'silent' : 'info')
});

const parsed = schema.safeParse({ ...process.env, NODE_ENV: mode });

if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${problems}`);
}

export const env = {
    ...parsed.data,
    isProduction: parsed.data.NODE_ENV === 'production',
    isTest: parsed.data.NODE_ENV === 'test',
    corsOrigins: parsed.data.CORS_ORIGINS.split(',').map((o) => o.trim())
};
