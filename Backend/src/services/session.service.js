import mongoose from 'mongoose';
import sessionModel from '../models/session.model.js';
import userModel from '../models/user.model.js';
import { sha256, signAccessToken, signRefreshToken, verifyToken } from '../utils/security.js';
import { AppError } from '../utils/errors.js';

const expiryOf = (token) => new Date(verifyToken('refresh', token).exp * 1000);

export const createSession = async (userId, req) => {
    const _id = new mongoose.Types.ObjectId();
    const refreshToken = signRefreshToken(userId, _id);

    await sessionModel.create({
        _id,
        user: userId,
        refreshToken: sha256(refreshToken),
        ip: req.ip,
        userAgent: req.get('user-agent')?.slice(0, 512),
        expiresAt: expiryOf(refreshToken)
    });

    return { refreshToken, accessToken: signAccessToken(userId, _id) };
};

export const rotateSession = async (token) => {
    const unauthorized = new AppError(401, 'Unauthorized, please login again');
    let payload;
    try {
        payload = verifyToken('refresh', token);
    } catch {
        throw unauthorized;
    }

    const { userId, sessionId } = payload;
    if (!(await userModel.exists({ _id: userId, active: true, verified: true }))) throw unauthorized;

    const refreshToken = signRefreshToken(userId, sessionId);
    const rotated = await sessionModel.findOneAndUpdate(
        { _id: sessionId, user: userId, revoked: false, refreshToken: sha256(token) },
        { refreshToken: sha256(refreshToken), expiresAt: expiryOf(refreshToken) }
    );

    if (!rotated) {
        // A validly signed but already-rotated token means it may have been stolen
        await sessionModel.updateOne({ _id: sessionId }, { revoked: true });
        throw unauthorized;
    }

    return { refreshToken, accessToken: signAccessToken(userId, sessionId) };
};

export const revokeSessions = (userId, { except, session } = {}) =>
    sessionModel.updateMany(
        { user: userId, revoked: false, ...(except && { _id: { $ne: except } }) },
        { revoked: true },
        { session }
    );
