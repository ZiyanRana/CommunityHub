import express from 'express';
import { getOtp, verifyOtp } from '../controllers/otp.controller.js';
import { authLimiters, emailLimiters } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const otpRouter = express.Router();

// Path: /api/v1/otp
otpRouter.post('/send', emailLimiters, validate({ body: schema.emailOnly }), getOtp);
otpRouter.post('/verify', authLimiters, validate({ body: schema.verifyOtp }), verifyOtp);

export default otpRouter;
