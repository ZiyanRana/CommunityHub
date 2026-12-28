import bcrypt from 'bcryptjs';
import userModel from '../models/user.model.js';
import { storage } from '../services/imageKit.service.js';
import { sendEmail } from '../services/nodemailer.service.js';
import { issueOtp, matchOtp, useOtp } from '../services/otp.service.js';
import { createSession, rotateSession, revokeSessions } from '../services/session.service.js';
import sessionModel from '../models/session.model.js';
import { setRefreshCookie, clearRefreshCookie } from '../utils/cookies.js';
import { AppError, isDuplicateKey } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

const UNVERIFIED_TTL_MS = 24 * 60 * 60 * 1000;
// Compared against when no user exists, so response time does not reveal accounts
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer', 10);

export const register = async (req, res) => {
    const { username, email, password, bio, isPrivate } = req.valid.body;
    const response = { success: true, message: 'Check your email to continue' };

    if (await userModel.exists({ usernameLower: username.toLowerCase() })) {
        throw new AppError(409, 'Username is already taken');
    }

    const hash = await bcrypt.hash(password, 10);

    if (await userModel.exists({ email })) {
        await sendEmail(
            email,
            'CommunityHub sign-up attempt',
            'Someone tried to sign up with this email, but you already have an account. You can log in or reset your password.'
        );
        return res.status(201).json(response);
    }

    const photo = req.file ? await storage.upload(req.file, 'CommunityHub/profiles') : null;
    let user;

    try {
        user = await userModel.create({
            username,
            email,
            password: hash,
            bio,
            isPrivate,
            profilePhoto: photo?.url,
            profilePhotoId: photo?.fileId,
            unverifiedExpiresAt: new Date(Date.now() + UNVERIFIED_TTL_MS)
        });
        await issueOtp(user, 'verify');
    } catch (error) {
        await Promise.all([user?.deleteOne(), storage.remove(photo?.fileId)]);
        if (isDuplicateKey(error)) throw new AppError(409, 'Username or email is already taken');
        throw error;
    }

    return res.status(201).json(response);
};

export const login = async (req, res) => {
    const { username, email, password } = req.valid.body;
    const user = await userModel.findOne(email ? { email } : { username });

    const matches = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !matches) throw new AppError(401, 'Invalid credentials');
    if (!user.verified) throw new AppError(403, 'Please verify your email before logging in');

    const reactivated = !user.active;
    if (reactivated) await userModel.updateOne({ _id: user._id }, { active: true });

    const { accessToken, refreshToken } = await createSession(user._id, req);
    setRefreshCookie(res, refreshToken);

    return res.status(200).json({
        success: true,
        message: reactivated ? 'Welcome back! Your account is active again' : 'Logged in successfully',
        user: {
            id: user._id,
            username: user.username,
            email: user.email,
            profilePhoto: user.profilePhoto,
            bio: user.bio,
            isPrivate: user.isPrivate
        },
        accessToken,
        token: accessToken
    });
};

export const refreshTokens = async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) throw new AppError(401, 'Unauthorized, please login again');

    const { accessToken, refreshToken } = await rotateSession(token);
    setRefreshCookie(res, refreshToken);

    return res.status(200).json({ success: true, message: 'Tokens refreshed successfully', accessToken });
};

export const logout = async (req, res) => {
    await sessionModel.updateOne({ _id: req.sessionId }, { revoked: true });
    clearRefreshCookie(res);
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const logoutAll = async (req, res) => {
    await revokeSessions(req.user._id);
    clearRefreshCookie(res);
    return res.status(200).json({ success: true, message: 'Logged out from all devices' });
};

export const forgotPassword = async (req, res) => {
    const user = await userModel.findOne({ email: req.valid.body.email });

    // Sent in the background so the response is identical whether or not the account exists
    if (user) issueOtp(user, 'reset').catch((err) => logger.error({ err }, 'Reset email failed'));

    return res.status(200).json({ success: true, message: 'If that account exists, a code has been sent' });
};

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.valid.body;
    const user = await userModel.findOne({ email });
    if (!user) throw new AppError(400, 'Invalid or expired OTP');

    const record = await matchOtp(user._id, 'reset', otp);

    if (await bcrypt.compare(newPassword, user.password)) {
        throw new AppError(400, 'New password cannot be the same as the old one');
    }

    await useOtp(record);
    await userModel.updateOne({ _id: user._id }, { password: await bcrypt.hash(newPassword, 10) });
    await revokeSessions(user._id);
    clearRefreshCookie(res);

    return res.status(200).json({ success: true, message: 'Password reset successfully, please log in' });
};
