import userModel from '../models/user.model.js';
import { issueOtp, matchOtp, useOtp } from '../services/otp.service.js';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export const getOtp = async (req, res) => {
    const user = await userModel.findOne({ email: req.valid.body.email, verified: false });
    if (user) issueOtp(user, 'verify').catch((err) => logger.error({ err }, 'Verification email failed'));

    return res.status(200).json({ success: true, message: 'If verification is pending, a code has been sent' });
};

export const verifyOtp = async (req, res) => {
    const { email, otp } = req.valid.body;
    const user = await userModel.findOne({ email, verified: false });
    if (!user) throw new AppError(400, 'Invalid or expired OTP');

    await useOtp(await matchOtp(user._id, 'verify', otp));
    await userModel.updateOne({ _id: user._id }, { verified: true, $unset: { unverifiedExpiresAt: 1 } });

    return res.status(200).json({ success: true, message: 'Account verified successfully, you can now log in' });
};
