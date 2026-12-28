import { z } from 'zod';
import { paginationShape } from '../utils/pagination.utils.js';

// Every field is a strict string, so objects such as { "$ne": null } are rejected
const email = z.string().trim().toLowerCase().max(254).pipe(z.email('Invalid email address'));
const username = z
    .string()
    .trim()
    .min(3, 'Username must be 3-20 characters')
    .max(20, 'Username must be 3-20 characters')
    .regex(/^[a-zA-Z0-9._]+$/, 'Username may only contain letters, numbers, dots and underscores');
const newPassword = z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .refine((p) => Buffer.byteLength(p) <= 72, 'Password is too long');
const password = z.string().min(1, 'Password is required').max(200);
const otp = z.string().regex(/^\d{6}$/, 'OTP must be 6 digits');
const bio = z.string().trim().max(150, 'Bio cannot exceed 150 characters');
const boolean = z.union([z.boolean(), z.enum(['true', 'false']).transform((v) => v === 'true')]);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const text = (max) => z.string().trim().max(max);
const tags = z
    .union([z.string(), z.array(z.string())])
    .transform((v) => [
        ...new Set(
            []
                .concat(v)
                .map((t) => t.trim().toLowerCase())
                .filter(Boolean)
        )
    ])
    .pipe(z.array(z.string().max(30)).max(20));
const location = text(100).toLowerCase();

export const register = z.object({
    username,
    email,
    password: newPassword,
    bio: bio.optional(),
    isPrivate: boolean.optional()
});
export const login = z
    .object({ username: z.string().trim().max(20).optional(), email: email.optional(), password })
    .refine((d) => d.username || d.email, 'Username or email is required');
export const emailOnly = z.object({ email });
export const verifyOtp = z.object({ email, otp });
export const resetPassword = z.object({ email, otp, newPassword });
export const otpOnly = z.object({ otp });

export const updateAccount = z.object({
    name: z.union([z.literal(''), username]).optional(),
    mail: z.union([z.literal(''), email]).optional(),
    bio: bio.optional(),
    password: password.optional()
});

export const createPost = z.object({
    title: text(100).optional(),
    caption: text(2200).optional(),
    tags: tags.optional(),
    location: location.optional()
});
export const editPost = createPost;

export const comment = z.object({ comment: text(1000).min(1, 'Comment is required') });

export const idParams = z.object({ id: objectId });
export const commentParams = z.object({ id: objectId, commentId: objectId });
export const pageQuery = z.object(paginationShape);
export const searchQuery = z.object({
    query: z
        .string()
        .trim()
        .min(3, 'Search query must be 3-50 characters')
        .max(50, 'Search query must be 3-50 characters'),
    ...paginationShape
});
