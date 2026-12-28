import multer from 'multer';
import { AppError, isDuplicateKey } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export const notFound = (req, res, next) => next(new AppError(404, 'Route not found'));

export const errorHandler = (error, req, res, next) => {
    if (res.headersSent) return next(error);

    let status = 500;
    let message = 'Something went wrong, please try again';

    if (error instanceof AppError) {
        ({ status, message } = error);
    } else if (error instanceof multer.MulterError) {
        status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        message = error.message;
    } else if (isDuplicateKey(error)) {
        status = 409;
        message = 'That value already exists';
    } else if (error.name === 'ValidationError' || error.name === 'CastError') {
        status = 400;
        message = 'Invalid input';
    } else if (error.status >= 400 && error.status < 500) {
        status = error.status;
        message = 'Invalid request';
    }

    if (status >= 500) logger.error({ err: error }, 'Request failed');

    return res.status(status).json({ success: false, message });
};
