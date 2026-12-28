import userModel from '../models/user.model.js';
import sessionModel from '../models/session.model.js';
import { verifyToken } from '../utils/security.js';
import { AppError } from '../utils/errors.js';

export const authMiddleware = async (req, res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];

    if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Unauthorized, no token provided');

    let payload;
    try {
        payload = verifyToken('access', token);
    } catch {
        throw new AppError(401, 'Unauthorized, invalid token');
    }

    const [session, user] = await Promise.all([
        sessionModel.exists({ _id: payload.sessionId, user: payload.userId, revoked: false }),
        userModel.findById(payload.userId)
    ]);

    if (!session || !user || !user.active || !user.verified)
        throw new AppError(401, 'Unauthorized, please login again');

    req.user = user;
    req.sessionId = payload.sessionId;
    return next();
};
