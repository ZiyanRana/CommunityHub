import express from 'express';
import {
    getAccount,
    updateAccount,
    verifyEmailChange,
    deactivateAccount,
    deleteAccount,
    toggleAccountPrivacy
} from '../controllers/account.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { profilePhotoUpload } from '../middlewares/multer.middleware.js';
import { authLimiters } from '../middlewares/rateLimit.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import * as schema from '../validators/schemas.js';

const accountRouter = express.Router();

// Path: /api/v1/account
accountRouter.use(authMiddleware);

accountRouter.patch('/update', profilePhotoUpload, validate({ body: schema.updateAccount }), updateAccount);
accountRouter.post('/verify-email', authLimiters, validate({ body: schema.otpOnly }), verifyEmailChange);
accountRouter.post('/deactivate', deactivateAccount);
accountRouter.delete('/delete', deleteAccount);
accountRouter.patch('/privacy', toggleAccountPrivacy);
accountRouter.get('/:id', validate({ params: schema.idParams }), getAccount);

export default accountRouter;
