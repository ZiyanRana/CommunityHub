import express from 'express';
import {
    register,
    login,
    logout,
    logoutAll,
    refreshTokens,
    forgotPassword,
    resetPassword
} from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { profilePhotoUpload } from '../middlewares/multer.middleware.js';
import { authLimiters, emailLimiters, refreshLimiter } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const authRouter = express.Router();

// Path: /api/v1/auth
authRouter.post('/register', emailLimiters[0], profilePhotoUpload, validate({ body: schema.register }), register);
authRouter.post('/login', authLimiters, validate({ body: schema.login }), login);
authRouter.post('/logout', authMiddleware, logout);
authRouter.post('/logout-all', authMiddleware, logoutAll);
authRouter.post('/forgot-password', emailLimiters, validate({ body: schema.emailOnly }), forgotPassword);
authRouter.post('/reset-password', authLimiters, validate({ body: schema.resetPassword }), resetPassword);
authRouter.get('/refresh-token', refreshLimiter, refreshTokens);

export default authRouter;
